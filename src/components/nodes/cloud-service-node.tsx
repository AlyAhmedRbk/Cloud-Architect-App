'use client';

import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { ArchitectureNode, ServiceCategory, CloudProvider } from '@/types';
import { cn } from '@/lib/utils';
import { DynamicIcon } from '@/components/common/dynamic-icon';

/* ------------------------------------------------------------------ */
/*  Color Maps                                                         */
/* ------------------------------------------------------------------ */

const CATEGORY_COLORS: Record<ServiceCategory, string> = {
  compute: '#F97316',
  storage: '#22C55E',
  database: '#A855F7',
  networking: '#3B82F6',
  security: '#EF4444',
  containers: '#06B6D4',
  serverless: '#F59E0B',
  messaging: '#EC4899',
  monitoring: '#10B981',
  analytics: '#8B5CF6',
  'ai-ml': '#6366F1',
  devops: '#64748B',
};

const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  compute: 'Compute',
  storage: 'Storage',
  database: 'Database',
  networking: 'Networking',
  security: 'Security',
  containers: 'Containers',
  serverless: 'Serverless',
  messaging: 'Messaging',
  monitoring: 'Monitoring',
  analytics: 'Analytics',
  'ai-ml': 'AI / ML',
  devops: 'DevOps',
};

const PROVIDER_COLORS: Record<CloudProvider, string> = {
  aws: '#FF9900',
  azure: '#0078D4',
  gcp: '#4285F4',
};

/* ------------------------------------------------------------------ */
/*  Shared handle class                                                */
/* ------------------------------------------------------------------ */

const HANDLE_BASE = [
  '!w-2.5 !h-2.5 !rounded-full',
  '!bg-muted !border !border-muted-foreground/30',
  'transition-all duration-150',
  'hover:!w-3.5 hover:!h-3.5 hover:!bg-[var(--cat-color)] hover:!border-[var(--cat-color)]',
].join(' ');

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

function CloudServiceNodeComponent({ data, selected }: NodeProps) {
  const nodeData = data as ArchitectureNode['data'];
  const { provider, category, shortName, icon, color, config, description } =
    nodeData;

  const categoryColor = CATEGORY_COLORS[category];
  const providerColor = PROVIDER_COLORS[provider];

  /* Gradient background for the icon square */
  const iconGradient = `linear-gradient(135deg, ${color}20 0%, ${categoryColor}35 100%)`;

  /* Config footer: region + first relevant config key */
  const configEntries = Object.entries(config).filter(
    ([key, val]) => val !== undefined && key !== 'region',
  );
  const configLine =
    configEntries.length > 0
      ? configEntries
          .slice(0, 2)
          .map(([k, v]) => `${k}: ${v}`)
          .join(' · ')
      : undefined;

  return (
    <div
      className={cn(
        /* sizing */
        'min-w-[220px] max-w-[260px]',
        /* card shell */
        'relative rounded-xl bg-card text-card-foreground border',
        'shadow-sm',
        /* transitions */
        'transition-all duration-200 ease-out',
        /* hover lift */
        'hover:shadow-lg hover:-translate-y-0.5',
        /* selected vs default border */
        selected
          ? 'border-primary ring-2 ring-primary/25 shadow-lg'
          : 'border-border hover:border-border/80',
      )}
      style={{ '--cat-color': categoryColor } as React.CSSProperties}
    >
      {/* ── Category accent bar (left, 4 px) ─────────────────────── */}
      <div
        className="pointer-events-none absolute left-0 top-0 bottom-0 w-1 rounded-l-xl"
        style={{ backgroundColor: categoryColor }}
      />

      {/* ── Handles ───────────────────────────────────────────────── */}
      {/* Top — target */}
      <Handle
        type="target"
        position={Position.Top}
        className={HANDLE_BASE}
      />
      {/* Bottom — source */}
      <Handle
        type="source"
        position={Position.Bottom}
        className={HANDLE_BASE}
      />
      {/* Left — target */}
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className={HANDLE_BASE}
      />
      {/* Right — source */}
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className={HANDLE_BASE}
      />

      {/* ── Card body ─────────────────────────────────────────────── */}
      <div className="pl-3 pr-3 pt-3 pb-2.5 flex flex-col gap-2">
        {/* Icon + title row */}
        <div className="flex items-start gap-2.5">
          {/* Icon in rounded square with gradient */}
          <div
            className="flex items-center justify-center shrink-0 w-10 h-10 rounded-[10px]"
            style={{
              background: iconGradient,
              color: categoryColor,
            }}
          >
            <DynamicIcon name={icon} className="w-5 h-5" />
          </div>

          {/* Title & description */}
          <div className="min-w-0 flex-1 pt-0.5">
            <h3 className="font-bold text-[13px] leading-tight truncate text-foreground">
              {shortName}
            </h3>
            <p className="text-[11px] text-muted-foreground leading-snug mt-0.5 line-clamp-2">
              {description}
            </p>
          </div>
        </div>

        {/* Badge row */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Provider badge */}
          <span
            className="inline-flex items-center text-[10px] font-semibold uppercase tracking-wide px-2 py-[2px] rounded-md border"
            style={{
              backgroundColor: `${providerColor}15`,
              color: providerColor,
              borderColor: `${providerColor}30`,
            }}
          >
            {provider}
          </span>

          {/* Category badge */}
          <span
            className="inline-flex items-center text-[10px] font-medium px-2 py-[2px] rounded-md border"
            style={{
              backgroundColor: `${categoryColor}12`,
              color: categoryColor,
              borderColor: `${categoryColor}28`,
            }}
          >
            {CATEGORY_LABELS[category]}
          </span>
        </div>

        {/* Region / config footer */}
        <div className="text-[10px] text-muted-foreground/60 font-mono leading-tight space-y-px">
          <span>{config.region}</span>
          {configLine && <span className="block truncate">{configLine}</span>}
        </div>
      </div>
    </div>
  );
}

export const CloudServiceNode = memo(CloudServiceNodeComponent);
