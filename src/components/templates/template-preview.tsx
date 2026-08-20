'use client';

import React, { useMemo } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  type Node,
  type Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { CloudServiceNode } from '@/components/nodes/cloud-service-node';
import { ArchitectureEdge } from '@/components/nodes/architecture-edge';
import type { ArchitectureTemplate } from '@/types';

const nodeTypes = { cloudService: CloudServiceNode };
const edgeTypes = { architecture: ArchitectureEdge };

interface TemplatePreviewProps {
  template: ArchitectureTemplate;
}

function TemplatePreviewFlow({ template }: TemplatePreviewProps) {
  const nodes: Node[] = useMemo(
    () =>
      template.nodes.map((n) => ({
        ...n,
        draggable: false,
        selectable: false,
        connectable: false,
      })),
    [template.nodes],
  );

  const edges: Edge[] = useMemo(
    () =>
      template.edges.map((e) => ({
        ...e,
        type: e.type ?? 'architecture',
        animated: e.animated ?? true,
        selectable: false,
      })),
    [template.edges],
  );

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      nodesDraggable={false}
      nodesConnectable={false}
      elementsSelectable={false}
      panOnDrag={false}
      zoomOnScroll={false}
      zoomOnPinch={false}
      zoomOnDoubleClick={false}
      preventScrolling={false}
      fitView
      fitViewOptions={{ padding: 0.25, maxZoom: 1.5 }}
      proOptions={{ hideAttribution: true }}
      style={{ width: '100%', height: '100%' }}
    >
      <Background
        variant={BackgroundVariant.Dots}
        gap={16}
        size={1}
        color="hsl(var(--muted-foreground) / 0.15)"
      />
    </ReactFlow>
  );
}

/**
 * Mini React Flow preview rendered inside template cards.
 *
 * Uses a CSS scale transform to produce a zoomed-out miniature diagram.
 */
export const TemplatePreview = React.memo(function TemplatePreview({
  template,
}: TemplatePreviewProps) {
  return (
    <div
      className="overflow-hidden rounded-lg border border-border bg-muted/40"
      style={{ height: '200px' }}
    >
      <div
        style={{
          width: '100%',
          height: '360px',
          transform: 'scale(0.55)',
          transformOrigin: 'top left',
        }}
      >
        <ReactFlowProvider>
          <TemplatePreviewFlow template={template} />
        </ReactFlowProvider>
      </div>
    </div>
  );
});
