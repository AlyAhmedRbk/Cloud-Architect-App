'use client';

import { create } from 'zustand';
import type { ViewType, CloudProvider, ServiceCategory } from '@/types';
import type { ReactFlowInstance, Node, Edge } from '@xyflow/react';

interface UIState {
  currentView: ViewType;
  selectedProvider: CloudProvider;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  sidebarOpen: boolean;
  propertiesOpen: boolean;
  validationOpen: boolean;
  scoreOpen: boolean;
  costOpen: boolean;
  commandPaletteOpen: boolean;
  searchOpen: boolean;
  isMobile: boolean;
  gridEnabled: boolean;
  snapEnabled: boolean;
  minimapEnabled: boolean;
  reactFlowInstance: ReactFlowInstance<Node, Edge> | null;

  setCurrentView: (view: ViewType) => void;
  setSelectedProvider: (provider: CloudProvider) => void;
  setSelectedNodeId: (id: string | null) => void;
  setSelectedEdgeId: (id: string | null) => void;
  setSidebarOpen: (open: boolean) => void;
  setPropertiesOpen: (open: boolean) => void;
  setValidationOpen: (open: boolean) => void;
  setScoreOpen: (open: boolean) => void;
  setCostOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setIsMobile: (mobile: boolean) => void;
  setGridEnabled: (enabled: boolean) => void;
  setSnapEnabled: (enabled: boolean) => void;
  setMinimapEnabled: (enabled: boolean) => void;
  setReactFlowInstance: (instance: ReactFlowInstance<Node, Edge> | null) => void;
  toggleSidebar: () => void;
  toggleProperties: () => void;
  toggleValidation: () => void;
  toggleScore: () => void;
  toggleCost: () => void;
  toggleGrid: () => void;
  toggleSnap: () => void;
  toggleMinimap: () => void;
  closeAllPanels: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  currentView: 'landing',
  selectedProvider: 'aws',
  selectedNodeId: null,
  selectedEdgeId: null,
  sidebarOpen: true,
  propertiesOpen: false,
  validationOpen: false,
  scoreOpen: false,
  costOpen: false,
  commandPaletteOpen: false,
  searchOpen: false,
  isMobile: false,
  gridEnabled: true,
  snapEnabled: true,
  minimapEnabled: true,
  reactFlowInstance: null,

  setCurrentView: (view) => set({ currentView: view }),
  setSelectedProvider: (provider) => set({ selectedProvider: provider }),
  setSelectedNodeId: (id) => set({ selectedNodeId: id, propertiesOpen: id !== null }),
  setSelectedEdgeId: (id) => set({ selectedEdgeId: id }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setPropertiesOpen: (open) => set({ propertiesOpen: open }),
  setValidationOpen: (open) => set({ validationOpen: open }),
  setScoreOpen: (open) => set({ scoreOpen: open }),
  setCostOpen: (open) => set({ costOpen: open }),
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  setSearchOpen: (open) => set({ searchOpen: open }),
  setIsMobile: (mobile) => set({ isMobile: mobile, sidebarOpen: !mobile }),
  setGridEnabled: (enabled) => set({ gridEnabled: enabled }),
  setSnapEnabled: (enabled) => set({ snapEnabled: enabled }),
  setMinimapEnabled: (enabled) => set({ minimapEnabled: enabled }),
  setReactFlowInstance: (instance) => set({ reactFlowInstance: instance }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  toggleProperties: () => set((s) => ({ propertiesOpen: !s.propertiesOpen })),
  toggleValidation: () => set((s) => ({ validationOpen: !s.validationOpen })),
  toggleScore: () => set((s) => ({ scoreOpen: !s.scoreOpen })),
  toggleCost: () => set((s) => ({ costOpen: !s.costOpen })),
  toggleGrid: () => set((s) => ({ gridEnabled: !s.gridEnabled })),
  toggleSnap: () => set((s) => ({ snapEnabled: !s.snapEnabled })),
  toggleMinimap: () => set((s) => ({ minimapEnabled: !s.minimapEnabled })),
  closeAllPanels: () => set({
    validationOpen: false,
    scoreOpen: false,
    costOpen: false,
    commandPaletteOpen: false,
    searchOpen: false,
  }),
}));

export const SERVICE_CATEGORIES: { id: ServiceCategory; label: string; icon: string }[] = [
  { id: 'compute', label: 'Compute', icon: 'Server' },
  { id: 'storage', label: 'Storage', icon: 'HardDrive' },
  { id: 'database', label: 'Database', icon: 'Database' },
  { id: 'networking', label: 'Networking', icon: 'Network' },
  { id: 'security', label: 'Security', icon: 'Shield' },
  { id: 'containers', label: 'Containers', icon: 'Container' },
  { id: 'serverless', label: 'Serverless', icon: 'CloudOff' },
  { id: 'messaging', label: 'Messaging', icon: 'Mail' },
  { id: 'monitoring', label: 'Monitoring', icon: 'Activity' },
  { id: 'analytics', label: 'Analytics', icon: 'BarChart3' },
  { id: 'ai-ml', label: 'AI / ML', icon: 'Brain' },
  { id: 'devops', label: 'DevOps', icon: 'Settings' },
];
