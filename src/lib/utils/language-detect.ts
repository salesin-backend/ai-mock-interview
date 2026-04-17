import type { SupportedLanguage } from "@/hooks/useCodeExecution";

/**
 * Derive CodeMirror language extension from a file path.
 * Maps file extension → SupportedLanguage for the editor.
 */
export function getLanguageFromPath(filePath: string): SupportedLanguage {
    const ext = filePath.split(".").pop()?.toLowerCase();
    const map: Record<string, SupportedLanguage> = {
        js: "javascript",
        jsx: "javascript",
        ts: "javascript",
        tsx: "javascript",
        mjs: "javascript",
        cjs: "javascript",
        py: "python",
        java: "java",
        cpp: "cpp",
        cc: "cpp",
        c: "cpp",
        h: "cpp",
        rs: "rust",
        go: "go",
    };
    return map[ext || ""] || "javascript";
}

/**
 * Get a display-friendly file icon emoji based on extension.
 */
export function getFileIcon(filePath: string): string {
    const ext = filePath.split(".").pop()?.toLowerCase();
    const icons: Record<string, string> = {
        tsx: "⚛️",
        jsx: "⚛️",
        ts: "📘",
        js: "📒",
        py: "🐍",
        java: "☕",
        cpp: "⚙️",
        c: "⚙️",
        rs: "🦀",
        go: "🐹",
        css: "🎨",
        html: "🌐",
        json: "📋",
        md: "📝",
        sql: "🗃️",
        test: "🧪",
    };
    // Check for test files
    if (filePath.includes(".test.") || filePath.includes(".spec.")) return "🧪";
    return icons[ext || ""] || "📄";
}
