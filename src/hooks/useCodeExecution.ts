import { useState } from "react";
import { LogEntry } from "@/components/interview/TerminalWindow";
import { executeJavaScript } from "@/lib/execution/jsRunner";
import { executePython } from "@/lib/execution/pyodideRunner";
import { executeJudge0 } from "@/lib/execution/judge0Runner";

export type SupportedLanguage = "javascript" | "python" | "java" | "cpp" | "rust" | "go";

/**
 * Pre-process code for the sandbox runner:
 * - Strips import/export statements (ES modules not supported in `new Function()`)
 * - Replaces JSX return values with console.log representations
 * - Wraps React component default exports in a console output call
 */
function preprocessForSandbox(code: string, fileName?: string): { code: string; warnings: string[] } {
    const warnings: string[] = [];
    const ext = fileName?.split(".").pop()?.toLowerCase() || "";

    // ── Non-executable file types: show info message ──
    if (["css", "json", "md", "html", "sql", "svg", "yml", "yaml"].includes(ext)) {
        return {
            code: `console.log("[INFO] ${fileName} is a ${ext.toUpperCase()} file — not directly executable in the sandbox.");`,
            warnings: [],
        };
    }

    // ── JSX/TSX files: validate syntax + extract rendered text ──
    if (ext === "tsx" || ext === "jsx") {
        const exportMatch = code.match(/export\s+(?:default\s+)?(?:function|const|class)\s+(\w+)/);
        const componentName = exportMatch ? exportMatch[1] : "Component";
        const lines = code.split("\n");
        const errors: string[] = [];

        // 1. Check balanced brackets/parens
        let parenDepth = 0, braceDepth = 0;
        for (let i = 0; i < lines.length; i++) {
            for (const ch of lines[i]) {
                if (ch === "(") parenDepth++;
                if (ch === ")") parenDepth--;
                if (ch === "{") braceDepth++;
                if (ch === "}") braceDepth--;
                if (parenDepth < 0) errors.push(`Line ${i + 1}: Unexpected ')' — extra closing parenthesis`);
                if (braceDepth < 0) errors.push(`Line ${i + 1}: Unexpected '}' — extra closing brace`);
            }
        }
        if (parenDepth > 0) errors.push(`SyntaxError: ${parenDepth} unclosed parenthesis '('`);
        if (braceDepth > 0) errors.push(`SyntaxError: ${braceDepth} unclosed brace '{'`);

        // 2. Validate HTML/JSX tag matching
        const openTags: { tag: string; line: number }[] = [];
        const tagRegex = /<\/?([a-zA-Z][a-zA-Z0-9]*)[^>]*\/?>/g;
        let match;
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            tagRegex.lastIndex = 0;
            while ((match = tagRegex.exec(line)) !== null) {
                const fullMatch = match[0];
                const tagName = match[1];
                if (fullMatch.endsWith("/>")) continue; // Self-closing
                if (fullMatch.startsWith("</")) {
                    // Closing tag — pop from stack
                    if (openTags.length === 0) {
                        errors.push(`Line ${i + 1}: Unexpected closing tag </${tagName}> — no matching opening tag`);
                    } else {
                        const last = openTags[openTags.length - 1];
                        if (last.tag !== tagName) {
                            errors.push(`Line ${i + 1}: Mismatched tag — expected </${last.tag}> but found </${tagName}> (opened at line ${last.line})`);
                        }
                        openTags.pop();
                    }
                } else {
                    // Opening tag
                    openTags.push({ tag: tagName, line: i + 1 });
                }
            }
        }
        for (const unclosed of openTags) {
            errors.push(`SyntaxError: Unclosed tag <${unclosed.tag}> opened at line ${unclosed.line}`);
        }

        // 3. Extract text content from JSX for display
        const jsxBlock = code.match(/return\s*\(\s*([\s\S]*?)\s*\);/);
        const textParts: string[] = [];
        if (jsxBlock) {
            const textMatches = jsxBlock[1].match(/>([^<]+)</g);
            if (textMatches) {
                textMatches.forEach(m => {
                    const text = m.slice(1, -1).trim();
                    if (text) textParts.push(text);
                });
            }
        }

        // Build output
        const outputLines: string[] = [];
        outputLines.push(`console.log("📦 ${componentName} (${fileName})");`);
        outputLines.push(`console.log("───────────────────────────────");`);

        if (errors.length > 0) {
            outputLines.push(`console.error("❌ Syntax validation FAILED:");`);
            errors.forEach(err => {
                outputLines.push(`console.error("  • ${err.replace(/"/g, '\\"')}");`);
            });
        } else {
            outputLines.push(`console.log("✅ Syntax validation passed");`);
            if (textParts.length > 0) {
                outputLines.push(`console.log("");`);
                outputLines.push(`console.log("── Rendered Output ──");`);
                textParts.forEach(text => {
                    outputLines.push(`console.log("${text.replace(/"/g, '\\"')}");`);
                });
            } else {
                outputLines.push(`console.log("(No static text output — component renders dynamic content)");`);
            }
        }

        return { code: outputLines.join("\n"), warnings: [`JSX/TSX component — validated syntax and extracted render output.`] };
    }

    // ── Pure .ts/.js files: strip TS syntax and execute ──
    let processed = code;

    // Strip import statements
    const importRegex = /^\s*import\s+.*?(?:from\s+['"].*?['"]|['"].*?['"]);?\s*$/gm;
    const importMatches = processed.match(importRegex);
    if (importMatches && importMatches.length > 0) {
        warnings.push(`Stripped ${importMatches.length} import statement(s) for sandbox execution.`);
        processed = processed.replace(importRegex, "// [import stripped]");
    }

    // Strip export keywords (keep the declaration)
    processed = processed.replace(/^\s*export\s+default\s+/gm, "");
    processed = processed.replace(/^\s*export\s+(const|function|class|let|var)\s+/gm, "$1 ");
    processed = processed.replace(/^\s*export\s+type\s+/gm, "// type ");
    processed = processed.replace(/^\s*export\s+interface\s+/gm, "// interface ");
    processed = processed.replace(/^\s*export\s+\{[^}]*\};?\s*$/gm, "// [exports stripped]");

    // Strip TypeScript-specific syntax
    // 1. Remove full interface/type blocks
    processed = processed.replace(/^\s*(?:\/\/\s*)?interface\s+\w+\s*\{[^}]*\}/gm, "");
    processed = processed.replace(/^\s*(?:\/\/\s*)?type\s+\w+\s*=\s*[^;]+;/gm, "");

    // 2. Remove return type annotations from functions: ): string { → ) {
    processed = processed.replace(/\)\s*:\s*[A-Za-z<>\[\]\s,|&]+\s*\{/g, ") {");
    processed = processed.replace(/\)\s*:\s*[A-Za-z<>\[\]\s,|&]+\s*=>/g, ") =>");

    // 3. Remove parameter type annotations: (param: Type) → (param)
    // Handles: x: string, x: Date, x: string[], x: Record<string, any>, x?: string
    processed = processed.replace(/(\w)\??\s*:\s*[A-Za-z_][\w]*(?:<[^>]*>)?(?:\[\])?/g, "$1");

    // 4. Remove 'as Type' assertions
    processed = processed.replace(/\s+as\s+[A-Za-z_][\w]*(?:<[^>]*>)?/g, "");

    // 5. Remove generic type parameters on function definitions: function foo<T>( → function foo(
    processed = processed.replace(/(function\s+\w+)\s*<[^>]+>/g, "$1");

    // Auto-invoke standalone functions that aren't called anywhere
    const funcMatch = /(?:^|\n)\s*function\s+(\w+)\s*\(/m.exec(processed);
    const strippedForCheck = processed.replace(/^\s*function\s+\w+/gm, "").replace(/^\s*\/\/.*/gm, "");
    const hasTopLevelCall = /^\s*\w+\s*\(/m.test(strippedForCheck);

    if (funcMatch && !hasTopLevelCall) {
        const fnName = funcMatch[1];
        processed += `\n\n// Auto-invocation\ntry {\n  const __r = ${fnName}();\n  if (__r !== undefined) console.log("Return:", __r);\n} catch(__e) {\n  console.log("Function '${fnName}' defined. Call it with arguments to test.");\n}`;
    }

    return { code: processed, warnings };
}

export function useCodeExecution() {
    const [isRunning, setIsRunning] = useState(false);
    const [logs, setLogs] = useState<LogEntry[]>([]);

    const addLog = (type: LogEntry["type"], message: string) => {
        setLogs((prev) => [...prev, { type, message, timestamp: new Date().toISOString() }]);
    };

    const clearLogs = () => setLogs([]);

    const runCode = async (code: string, language: SupportedLanguage, fileName?: string) => {
        if (isRunning) return;
        setIsRunning(true);
        addLog("system", `Executing ${fileName || language} code...`);

        try {
            if (language === "javascript") {
                // Pre-process: strip imports, exports, JSX, TS types for sandbox
                const { code: processedCode, warnings } = preprocessForSandbox(code, fileName);
                warnings.forEach(w => addLog("system", `⚠️ ${w}`));
                await executeJavaScript(processedCode, addLog);
            } else if (language === "python") {
                await executePython(code, addLog);
            } else {
                await executeJudge0(code, language, addLog);
            }
        } catch (e: any) {
            addLog("stderr", e.toString());
        } finally {
            setIsRunning(false);
        }
    };

    return {
        isRunning,
        logs,
        setLogs,
        addLog,
        clearLogs,
        runCode
    };
}
