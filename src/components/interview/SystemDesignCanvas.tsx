"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import {
    ReactFlow,
    Background,
    Controls,
    MiniMap,
    addEdge,
    useNodesState,
    useEdgesState,
    type Node,
    type Edge,
    type Connection,
    type OnConnect,
    type OnSelectionChangeFunc,
    MarkerType,
    BackgroundVariant,
    Panel,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import SystemDesignNode from "./SystemDesignNode";
import SystemDesignSidebar from "./SystemDesignSidebar";

// ── All custom nodes use the same component ─────────────────────────
const nodeTypes = {
    systemDesign: SystemDesignNode,
};

// ── Default edge style ──────────────────────────────────────────────
const defaultEdgeOptions = {
    type: "smoothstep",
    animated: true,
    style: { stroke: "#475569", strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: "#475569", width: 18, height: 18 },
};

interface SystemDesignCanvasProps {
    onDiagramChange?: (nodes: Node[], edges: Edge[]) => void;
}

let nodeIdCounter = 0;
const getNodeId = () => `sd-node-${++nodeIdCounter}`;

export default function SystemDesignCanvas({ onDiagramChange }: SystemDesignCanvasProps) {
    const reactFlowWrapper = useRef<HTMLDivElement>(null);
    const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
    const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [hasSelection, setHasSelection] = useState(false);

    // ── Track selection ────────────────────────────────────────────
    const onSelectionChange: OnSelectionChangeFunc = useCallback(({ nodes: selectedNodes, edges: selectedEdges }) => {
        setHasSelection(selectedNodes.length > 0 || selectedEdges.length > 0);
    }, []);

    // ── Sync diagram to parent ─────────────────────────────────────
    useEffect(() => {
        if (onDiagramChange) {
            onDiagramChange(nodes, edges);
        }
    }, [nodes, edges, onDiagramChange]);

    // ── Connect nodes ──────────────────────────────────────────────
    const onConnect: OnConnect = useCallback(
        (params: Connection) => {
            setEdges((eds) => addEdge(params, eds));
        },
        [setEdges]
    );

    // ── Drag & drop from sidebar ───────────────────────────────────
    const onDragOver = useCallback((event: React.DragEvent) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
    }, []);

    const onDrop = useCallback(
        (event: React.DragEvent) => {
            event.preventDefault();

            const nodeType = event.dataTransfer.getData("application/reactflow-type");
            const label = event.dataTransfer.getData("application/reactflow-label");
            const techsStr = event.dataTransfer.getData("application/reactflow-techs");
            if (!nodeType || !reactFlowInstance) return;

            let technologies: string[] = [];
            try { technologies = JSON.parse(techsStr); } catch { /* empty */ }

            const position = reactFlowInstance.screenToFlowPosition({
                x: event.clientX,
                y: event.clientY,
            });

            const newNode: Node = {
                id: getNodeId(),
                type: "systemDesign",
                position,
                data: {
                    label: label || nodeType,
                    nodeType: nodeType,
                    detail: "",
                    technologies: technologies,
                },
            };

            setNodes((nds) => [...nds, newNode]);
        },
        [reactFlowInstance, setNodes]
    );

    // ── Delete selected ────────────────────────────────────────────
    const deleteSelected = useCallback(() => {
        setNodes((nds) => nds.filter((n) => !n.selected));
        setEdges((eds) => eds.filter((e) => !e.selected));
        setHasSelection(false);
    }, [setNodes, setEdges]);

    // ── Keyboard shortcuts ─────────────────────────────────────────
    const onKeyDown = useCallback(
        (event: React.KeyboardEvent) => {
            if (event.key === "Delete" || event.key === "Backspace") {
                deleteSelected();
            }
        },
        [deleteSelected]
    );

    // ── MiniMap node color ─────────────────────────────────────────
    const miniMapNodeColor = useCallback((node: Node) => {
        const colors: Record<string, string> = {
            client: "#64748b", mobile: "#64748b", browser: "#64748b", iot: "#94a3b8", users: "#94a3b8",
            server: "#3b82f6", microservice: "#14b8a6", container: "#60a5fa", kubernetes: "#60a5fa",
            serverless: "#f59e0b", worker: "#71717a",
            database: "#10b981", nosql: "#22c55e", cache: "#f59e0b", storage: "#ec4899",
            search: "#eab308", datalake: "#84cc16",
            queue: "#f97316", eventbus: "#fb923c", pubsub: "#f43f5e", stream: "#d946ef", websocket: "#a78bfa",
            loadbalancer: "#8b5cf6", gateway: "#6366f1", dns: "#0ea5e9", cdn: "#06b6d4",
            firewall: "#ef4444", proxy: "#a855f7",
            auth: "#ca8a04", oauth: "#eab308", encryption: "#eab308",
            monitoring: "#84cc16", logging: "#a3e635", alerting: "#f87171", metrics: "#84cc16",
            mlmodel: "#a855f7",
            decision: "#facc15", loop: "#38bdf8", parallel: "#2dd4bf", start_end: "#34d399",
            sync: "#22d3ee", timer: "#fb923c",
            note: "#475569", zone: "#334155", label: "#475569",
        };
        return colors[(node.data?.nodeType as string) || "server"] || "#64748b";
    }, []);

    return (
        <div
            ref={reactFlowWrapper}
            className="w-full h-full"
            onKeyDown={onKeyDown}
            tabIndex={0}
        >
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onInit={setReactFlowInstance}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onSelectionChange={onSelectionChange}
                nodeTypes={nodeTypes}
                defaultEdgeOptions={defaultEdgeOptions}
                fitView
                snapToGrid
                snapGrid={[16, 16]}
                className="bg-[#0a0e17]"
                proOptions={{ hideAttribution: true }}
                deleteKeyCode={["Delete", "Backspace"]}
                selectionOnDrag
                panOnDrag={[1, 2]}
                multiSelectionKeyCode="Shift"
            >
                <Background
                    variant={BackgroundVariant.Dots}
                    gap={20}
                    size={1}
                    color="#1e293b"
                />
                <Controls
                    className="!bg-slate-900 !border-slate-700 !rounded-lg !shadow-xl [&>button]:!bg-slate-800 [&>button]:!border-slate-700 [&>button]:!text-slate-400 [&>button:hover]:!bg-slate-700"
                    position="bottom-right"
                />
                <MiniMap
                    nodeColor={miniMapNodeColor}
                    style={{
                        background: "#0f172a",
                        border: "1px solid #334155",
                        borderRadius: "8px",
                    }}
                    maskColor="rgba(0, 0, 0, 0.6)"
                    position="bottom-right"
                    className="!mb-14"
                />

                {/* Stats panel */}
                <Panel position="top-right" className="!m-4">
                    <div className="bg-slate-900/90 backdrop-blur border border-slate-700 rounded-lg px-3 py-1.5 shadow-lg flex items-center gap-3">
                        <span className="text-[10px] text-slate-500">
                            {nodes.length} components · {edges.length} connections
                        </span>
                        {hasSelection && (
                            <button
                                onClick={deleteSelected}
                                className="flex items-center gap-1 text-[10px] text-rose-400 hover:text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded px-2 py-0.5 transition-colors"
                                title="Delete selected (Del)"
                            >
                                🗑️ Delete
                            </button>
                        )}
                    </div>
                </Panel>
            </ReactFlow>

            {/* Sidebar overlay */}
            <SystemDesignSidebar
                isCollapsed={sidebarCollapsed}
                onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
                onDeleteSelected={deleteSelected}
                hasSelection={hasSelection}
            />
        </div>
    );
}
