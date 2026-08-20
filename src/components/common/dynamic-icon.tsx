'use client';

import React from 'react';
import * as LucideIcons from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const ICON_CACHE = new Map<string, LucideIcon>();

function resolveIcon(name: string): LucideIcon {
  if (ICON_CACHE.has(name)) return ICON_CACHE.get(name)!;
  const key = name.charAt(0).toUpperCase() + name.slice(1);
  const icons = LucideIcons as unknown as Record<string, LucideIcon>;
  const icon = icons[key] || LucideIcons.Box;
  ICON_CACHE.set(name, icon);
  return icon;
}

interface DynamicIconProps {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}

export const DynamicIcon = React.memo(function DynamicIcon({ name, className, style }: DynamicIconProps) {
  const Icon = resolveIcon(name);
  return React.createElement(Icon, { className, style });
});
