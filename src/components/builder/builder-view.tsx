'use client';

import { useCallback, useEffect, useRef } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  type OnConnect,
  useReactFlow,
  applyNodeChanges,
  applyEdgeChanges,
  type NodeChange,
  type EdgeChange,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { CloudServiceNode } from '@/components/nodes/cloud-service-node';
import { ArchitectureEdge } from '@/components/nodes/architecture-edge';
import { ServiceLibrary } from '@/components/builder/service-library';
import { PropertiesPanel } from '@/components/builder/properties-panel';
import { BuilderToolbar } from '@/components/builder/builder-toolbar';
import { ValidationPanel } from '@/components/builder/validation-panel';
import { ScorePanel } from '@/components/builder/score-panel';
import { CostPanel } from '@/components/builder/cost-panel';

import { useUIStore } from '@/store/ui-store';
import { useArchitectureStore } from '@/store/architecture-store';
import { useHistoryStore } from '@/store/history-store';
import { toast } from 'sonner';
import type { ArchitectureNode, ArchitectureEdge } from '@/types';

const nodeTypes = { cloudService: CloudServiceNode };
const edgeTypes = { architecture: ArchitectureEdge };

let debounceTimer: ReturnType<typeof setTimeout> | null = null;

function BuilderCanvas() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const rfInstance = useReactFlow();

  const nodes = useArchitectureStore((s) => s.nodes);
  const edges = useArchitectureStore((s) => s.edges);
  const setNodes = useArchitectureStore((s) => s.setNodes);
  const setEdges = useArchitectureStore((s) => s.setEdges);
  const addNode = useArchitectureStore((s) => s.addNode);
  const addEdge = useArchitectureStore((s) => s.addEdge);
  const isConnectionValid = useArchitectureStore((s) => s.isConnectionValid);

  const setSelectedNodeId = useUIStore((s) => s.setSelectedNodeId);
  const setReactFlowInstance = useUIStore((s) => s.setReactFlowInstance);
  const gridEnabled = useUIStore((s) => s.gridEnabled);
  const snapEnabled = useUIStore((s) => s.snapEnabled);
  const minimapEnabled = useUIStore((s) => s.minimapEnabled);

  const pushState = useHistoryStore((s) => s.pushState);

  const onInit = useCallback((instance: any) => {
    setReactFlowInstance(instance);
    setTimeout(() => instance.fitView({ padding: 0.2 }), 100);
  }, [setReactFlowInstance]);

  const handleNodesChange = useCallback(
    (changes: NodeChange[]) => {
      const updated = applyNodeChanges(changes, nodes) as unknown as ArchitectureNode[];
      setNodes(updated);

      // Debounced history push for position changes
      const hasPosition = changes.some((c) => c.type === 'position' && (c as any).dragging === false);
      if (hasPosition || changes.some((c) => c.type === 'remove')) {
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          const { nodes: currentNodes, edges: currentEdges } =
            useArchitectureStore.getState();
          pushState(currentNodes, currentEdges);
        }, 500);
      }
    },
    [nodes, setNodes, pushState]
  );

  const handleEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      const updated = applyEdgeChanges(changes, edges) as unknown as ArchitectureEdge[];
      setEdges(updated);
    },
    [edges, setEdges]
  );

  const onConnect: OnConnect = useCallback(
    (connection) => {
      if (!connection.source || !connection.target) return;

      const { nodes: currentNodes } = useArchitectureStore.getState();
      const sourceNode = currentNodes.find((n) => n.id === connection.source);
      const targetNode = currentNodes.find((n) => n.id === connection.target);

      if (!sourceNode || !targetNode) return;

      if (!isConnectionValid(sourceNode.data.serviceId, targetNode.data.serviceId)) {
        toast.warning(
          `Connection from ${sourceNode.data.shortName} to ${targetNode.data.shortName} is not allowed.`
        );
        return;
      }

      const { nodes: historyNodes, edges: historyEdges } =
        useArchitectureStore.getState();
      pushState(historyNodes, historyEdges);
      addEdge(connection.source, connection.target);
    },
    [addEdge, isConnectionValid, pushState]
  );

  const onNodeClick = useCallback(
    (_event: React.MouseEvent, node: any) => {
      setSelectedNodeId(node.id);
    },
    [setSelectedNodeId]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, [setSelectedNodeId]);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      if (!rfInstance) return;

      const rawData = event.dataTransfer.getData('application/reactflow');
      if (!rawData) return;

      try {
        const { serviceId } = JSON.parse(rawData);
        if (!serviceId) return;

        const position = rfInstance.screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });

        const { nodes: currentNodes, edges: currentEdges } =
          useArchitectureStore.getState();
        pushState(currentNodes, currentEdges);
        addNode(serviceId, position);
      } catch {
        // Invalid JSON
      }
    },
    [rfInstance, addNode, pushState]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  return (
    <div className="flex flex-1 min-h-0 relative">
      {/* Service Library - left sidebar */}
      <ServiceLibrary />

      {/* React Flow Canvas */}
      <div ref={reactFlowWrapper} className="flex-1 h-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={handleNodesChange}
          onEdgesChange={handleEdgesChange}
          onConnect={onConnect}
          onInit={onInit}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          onDrop={onDrop}
          onDragOver={onDragOver}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          defaultEdgeOptions={{
            animated: true,
            type: 'architecture',
          }}
          snapToGrid={snapEnabled}
          snapGrid={[15, 15]}
          fitView
          className="bg-background"
          proOptions={{ hideAttribution: true }}
        >
          <Background
            variant={gridEnabled ? BackgroundVariant.Dots : BackgroundVariant.Cross}
            gap={20}
            size={1}
            className="!bg-muted/30"
          />
          <Controls
            showInteractive={false}
            className="!bg-card !border-border !shadow-md [&>button]:!bg-card [&>button]:!border-border [&>button]:!text-foreground [&>button:hover]:!bg-accent"
          />
          {minimapEnabled && (
            <MiniMap
              nodeStrokeWidth={2}
              nodeColor={() => 'hsl(var(--primary))'}
              className="!bg-card !border-border"
              maskColor="rgba(0,0,0,0.1)"
            />
          )}
        </ReactFlow>
      </div>

      {/* Properties Panel - right sidebar */}
      <PropertiesPanel />
    </div>
  );
}

export function BuilderView() {
  return (
    <ReactFlowProvider>
      <div className="flex flex-col h-[calc(100vh-3.5rem)]">
        {/* Toolbar */}
        <div className="shrink-0 z-30 relative">
          <BuilderToolbar />
        </div>

        {/* Main content area */}
        <BuilderCanvas />

        {/* Overlay Panels */}
        <ValidationPanel />
        <ScorePanel />
        <CostPanel />
      </div>
    </ReactFlowProvider>
  );
}
