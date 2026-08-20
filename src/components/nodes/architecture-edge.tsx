'use client';

import { memo } from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  Position,
  type EdgeProps,
  useStore,
} from '@xyflow/react';

const PROVIDER_COLORS: Record<string, string> = {
  aws: '#FF9900',
  azure: '#0078D4',
  gcp: '#4285F4',
};

const FALLBACK = 'hsl(var(--muted-foreground))';

const pickColor = (nodeId: string) => (s: any) => {
  const node = s.nodeLookup?.get(nodeId);
  return (
    (node as any)?.data?.color ??
    PROVIDER_COLORS[(node as any)?.data?.provider] ??
    FALLBACK
  );
};

const markerId = (id: string) => `ae-marker-${id}`;
const gradId = (id: string) => `ae-grad-${id}`;
const safeId = (id: string) => id.replace(/[^a-zA-Z0-9]/g, '_');

function ArchitectureEdgeInner({
  id,
  source,
  target,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition = Position.Bottom,
  targetPosition = Position.Top,
  label,
  selected = false,
  animated = true,
}: EdgeProps) {
  const srcColor = useStore(pickColor(source));
  const tgtColor = useStore(pickColor(target));

  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 16,
  });

  const sw = selected ? 2.5 : 1.5;
  const opacity = selected ? 1 : 0.55;

  return (
    <>
      <defs>
        <linearGradient
          id={gradId(id)}
          gradientUnits="userSpaceOnUse"
          x1={sourceX}
          y1={sourceY}
          x2={targetX}
          y2={targetY}
        >
          <stop offset="0%" stopColor={srcColor} />
          <stop offset="100%" stopColor={tgtColor} />
        </linearGradient>

        <marker
          id={markerId(id)}
          markerWidth="8"
          markerHeight="6"
          refX="8"
          refY="3"
          orient="auto"
        >
          <polygon points="0 0, 8 3, 0 6" fill={tgtColor} />
        </marker>

        {animated && (
          <style>
            {`@keyframes ae-dash-${safeId(id)}{to{stroke-dashoffset:-20}}.ae-anim-${
              safeId(id)
            }{animation:ae-dash-${safeId(id)} .8s linear infinite;animation-play-state:running}`}
          </style>
        )}
      </defs>

      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={`url(#${markerId(id)})`}
        className={animated ? `ae-anim-${safeId(id)}` : undefined}
        style={{
          stroke: `url(#${gradId(id)})`,
          strokeWidth: sw,
          opacity,
          strokeDasharray: animated ? '6 4' : undefined,
          transition: 'stroke-width .2s ease, opacity .2s ease',
        }}
      />

      {label && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%,-50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: 'all',
            }}
            className="nodrag nopan"
          >
            <span
              className='inline-block px-2 py-px text-[10px] leading-4 font-medium whitespace-nowrap rounded-full shadow-sm bg-card text-muted-foreground border border-border'
            >
              {label}
            </span>
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

export const ArchitectureEdge = memo(ArchitectureEdgeInner);
export default ArchitectureEdge;
