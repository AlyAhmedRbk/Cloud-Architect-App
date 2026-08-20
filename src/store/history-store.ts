'use client';

import { create } from 'zustand';
import type { ArchitectureNode, ArchitectureEdge } from '@/types';

const MAX_HISTORY = 50;

interface HistoryState {
  past: { nodes: ArchitectureNode[]; edges: ArchitectureEdge[] }[];
  future: { nodes: ArchitectureNode[]; edges: ArchitectureEdge[] }[];

  pushState: (nodes: ArchitectureNode[], edges: ArchitectureEdge[]) => void;
  undo: () => { nodes: ArchitectureNode[]; edges: ArchitectureEdge[] } | null;
  redo: () => { nodes: ArchitectureNode[]; edges: ArchitectureEdge[] } | null;
  clear: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  past: [],
  future: [],

  pushState: (nodes, edges) => {
    set((state) => ({
      past: [...state.past.slice(-(MAX_HISTORY - 1)), { nodes, edges }],
      future: [],
    }));
  },

  undo: () => {
    const { past, future } = get();
    if (past.length === 0) return null;

    const newPast = [...past];
    const previous = newPast.pop()!;

    set({
      past: newPast,
      future: [previous, ...future.slice(0, MAX_HISTORY - 1)],
    });

    return previous;
  },

  redo: () => {
    const { past, future } = get();
    if (future.length === 0) return null;

    const newFuture = [...future];
    const next = newFuture.shift()!;

    set({
      past: [...past, next],
      future: newFuture,
    });

    return next;
  },

  clear: () => {
    set({ past: [], future: [] });
  },

  canUndo: () => get().past.length > 0,
  canRedo: () => get().future.length > 0,
}));
