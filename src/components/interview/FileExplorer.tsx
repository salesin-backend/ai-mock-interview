"use client";

import React, { useMemo, useState } from "react";
import { ChevronRight, ChevronDown, Lock, FolderOpen, Folder } from "lucide-react";
import { getFileIcon } from "@/lib/utils/language-detect";

interface FileExplorerProps {
    files: Record<string, string>;
    activeFile: string;
    onFileSelect: (path: string) => void;
    readonlyFiles?: string[];
}

interface TreeNode {
    name: string;
    path: string;
    isDir: boolean;
    children: TreeNode[];
}

/**
 * Build a nested tree structure from flat file paths.
 * e.g. { "src/App.tsx": "...", "src/utils/api.ts": "..." }
 * → { name: "src", children: [{ name: "App.tsx" }, { name: "utils", children: [...] }] }
 */
function buildTree(files: Record<string, string>): TreeNode[] {
    const root: TreeNode[] = [];

    Object.keys(files).sort().forEach(filePath => {
        const parts = filePath.split("/");
        let currentLevel = root;

        parts.forEach((part, index) => {
            const isFile = index === parts.length - 1;
            const existingNode = currentLevel.find(n => n.name === part);

            if (existingNode) {
                currentLevel = existingNode.children;
            } else {
                const newNode: TreeNode = {
                    name: part,
                    path: isFile ? filePath : parts.slice(0, index + 1).join("/"),
                    isDir: !isFile,
                    children: [],
                };
                currentLevel.push(newNode);
                currentLevel = newNode.children;
            }
        });
    });

    // Sort: directories first, then files, both alphabetically
    const sortNodes = (nodes: TreeNode[]) => {
        nodes.sort((a, b) => {
            if (a.isDir && !b.isDir) return -1;
            if (!a.isDir && b.isDir) return 1;
            return a.name.localeCompare(b.name);
        });
        nodes.forEach(n => sortNodes(n.children));
    };
    sortNodes(root);

    return root;
}

function TreeItem({
    node,
    activeFile,
    onFileSelect,
    readonlyFiles,
    depth = 0,
}: {
    node: TreeNode;
    activeFile: string;
    onFileSelect: (path: string) => void;
    readonlyFiles: string[];
    depth?: number;
}) {
    const [isOpen, setIsOpen] = useState(true);
    const isActive = !node.isDir && node.path === activeFile;
    const isReadonly = readonlyFiles.includes(node.path);

    if (node.isDir) {
        return (
            <div>
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex items-center w-full px-2 py-1 text-xs text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-colors rounded"
                    style={{ paddingLeft: `${depth * 12 + 4}px` }}
                >
                    {isOpen
                        ? <ChevronDown size={12} className="mr-1 shrink-0 text-slate-500" />
                        : <ChevronRight size={12} className="mr-1 shrink-0 text-slate-500" />
                    }
                    {isOpen
                        ? <FolderOpen size={14} className="mr-1.5 shrink-0 text-blue-400" />
                        : <Folder size={14} className="mr-1.5 shrink-0 text-blue-400" />
                    }
                    <span className="truncate font-medium">{node.name}</span>
                </button>
                {isOpen && (
                    <div>
                        {node.children.map(child => (
                            <TreeItem
                                key={child.path}
                                node={child}
                                activeFile={activeFile}
                                onFileSelect={onFileSelect}
                                readonlyFiles={readonlyFiles}
                                depth={depth + 1}
                            />
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <button
            onClick={() => onFileSelect(node.path)}
            className={`
                flex items-center w-full px-2 py-1 text-xs transition-all rounded
                ${isActive
                    ? "bg-blue-600/20 text-blue-300 border-l-2 border-blue-500"
                    : "text-slate-400 hover:text-slate-200 hover:bg-white/5 border-l-2 border-transparent"
                }
            `}
            style={{ paddingLeft: `${depth * 12 + 4}px` }}
            title={node.path}
        >
            <span className="mr-1.5 shrink-0 text-[10px]">{getFileIcon(node.path)}</span>
            <span className="truncate">{node.name}</span>
            {isReadonly && <Lock size={10} className="ml-auto shrink-0 text-slate-600" />}
        </button>
    );
}

export default function FileExplorer({ files, activeFile, onFileSelect, readonlyFiles = [] }: FileExplorerProps) {
    const tree = useMemo(() => buildTree(files), [files]);

    return (
        <div className="flex flex-col h-full bg-[#1e1e2e] select-none">
            <div className="px-3 py-2 border-b border-slate-800">
                <h3 className="text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
                    Workspace Files
                </h3>
            </div>
            <div className="flex-1 overflow-y-auto py-1 px-1">
                {tree.map(node => (
                    <TreeItem
                        key={node.path}
                        node={node}
                        activeFile={activeFile}
                        onFileSelect={onFileSelect}
                        readonlyFiles={readonlyFiles}
                    />
                ))}
            </div>
            <div className="px-3 py-1.5 border-t border-slate-800 text-[10px] text-slate-600">
                {Object.keys(files).length} files
            </div>
        </div>
    );
}
