import dagre from 'dagre';
import type { ArchitectureNode, ArchitectureEdge } from '@/types';

const NODE_WIDTH = 220;
const NODE_HEIGHT = 100;

export function autoLayout(
  nodes: ArchitectureNode[],
  edges: ArchitectureEdge[],
  direction: 'TB' | 'LR' = 'TB'
): { nodes: ArchitectureNode[]; edges: ArchitectureEdge[] } {
  if (nodes.length === 0) return { nodes, edges };

  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: direction, nodesep: 60, ranksep: 80 });

  for (const node of nodes) {
    g.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }

  for (const edge of edges) {
    g.setEdge(edge.source, edge.target);
  }

  dagre.layout(g);

  const layoutNodes = nodes.map((node) => {
    const nodeWithPosition = g.node(node.id);
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - NODE_WIDTH / 2,
        y: nodeWithPosition.y - NODE_HEIGHT / 2,
      },
    };
  });

  return { nodes: layoutNodes, edges };
}
