"use client";

import React, { useMemo, useRef, useEffect } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { java } from "@codemirror/lang-java";
import { cpp } from "@codemirror/lang-cpp";
import { rust } from "@codemirror/lang-rust";
import { go } from "@codemirror/lang-go";
import { vscodeDark } from "@uiw/codemirror-theme-vscode";
import { EditorView } from "@codemirror/view";
import { FileCode, Lock } from "lucide-react";
import type { SupportedLanguage } from "@/hooks/useCodeExecution";

interface CodeEditorProps {
    code: string;
    language: SupportedLanguage;
    onChange: (value: string) => void;
    readonly?: boolean;
    activeFileName?: string;
}

function getExtension(lang: SupportedLanguage) {
    switch (lang) {
        case "javascript": return javascript({ jsx: true, typescript: true });
        case "python": return python();
        case "java": return java();
        case "cpp": return cpp();
        case "rust": return rust();
        case "go": return go();
        default: return javascript({ jsx: true, typescript: true });
    }
}

export default function CodeEditor({ code, language, onChange, readonly = false, activeFileName }: CodeEditorProps) {
    const extension = useMemo(() => getExtension(language), [language]);

    return (
        <div className="flex flex-col h-full w-full bg-[#1e1e1e]">
            {/* File Tab Header */}
            {activeFileName && (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-[#252526] border-b border-[#3c3c3c] shrink-0">
                    <FileCode size={12} className="text-slate-500" />
                    <span className="text-xs text-slate-400 font-mono">{activeFileName}</span>
                    {readonly && (
                        <span className="flex items-center gap-1 text-[10px] text-slate-600 bg-slate-800 px-1.5 py-0.5 rounded">
                            <Lock size={8} />
                            Read Only
                        </span>
                    )}
                </div>
            )}

            {/* CodeMirror Editor */}
            <div className="flex-1 overflow-hidden">
                <CodeMirror
                    value={code}
                    height="100%"
                    theme={vscodeDark}
                    extensions={[
                        extension,
                        EditorView.lineWrapping,
                    ]}
                    onChange={readonly ? undefined : onChange}
                    readOnly={readonly}
                    editable={!readonly}
                    basicSetup={{
                        lineNumbers: true,
                        highlightActiveLineGutter: true,
                        highlightActiveLine: true,
                        foldGutter: true,
                        bracketMatching: true,
                        autocompletion: true,
                    }}
                    className="h-full"
                />
            </div>
        </div>
    );
}
