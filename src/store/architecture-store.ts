'use client';

import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { ArchitectureNode, ArchitectureEdge, CloudProvider, Architecture, CloudService } from '@/types';
import { getServiceById } from '@/data';

interface ArchitectureState {
  architectureId: string | null;
  architectureName: string;
  provider: CloudProvider;
  description: string;
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  isDirty: boolean;

  setArchitectureId: (id: string | null) => void;
  setArchitectureName: (name: string) => void;
  setProvider: (provider: CloudProvider) => void;
  setDescription: (desc: string) => void;
  setNodes: (nodes: ArchitectureNode[]) => void;
  setEdges: (edges: ArchitectureEdge[]) => void;
  onNodesChange: (changes: any) => void;
  onEdgesChange: (changes: any) => void;
  addNode: (serviceId: string, position: { x: number; y: number }) => string | null;
  updateNodeConfig: (nodeId: string, config: Record<string, string | undefined>) => void;
  duplicateNode: (nodeId: string) => string | null;
  deleteNode: (nodeId: string) => void;
  deleteSelectedNodes: (selectedNodeIds: string[]) => void;
  addEdge: (source: string, target: string) => void;
  deleteEdge: (edgeId: string) => void;
  deleteSelectedEdges: (selectedEdgeIds: string[]) => void;
  loadArchitecture: (arch: Architecture) => void;
  loadTemplate: (nodes: ArchitectureNode[], edges: ArchitectureEdge[], provider: CloudProvider, name: string) => void;
  clearCanvas: () => void;
  reset: () => void;
  getArchitecture: () => Architecture | null;
  isConnectionValid: (sourceServiceId: string, targetServiceId: string) => boolean;
}

const initialState = {
  architectureId: null as string | null,
  architectureName: 'Untitled Architecture',
  provider: 'aws' as CloudProvider,
  description: '',
  nodes: [] as ArchitectureNode[],
  edges: [] as ArchitectureEdge[],
  isDirty: false,
};

export const useArchitectureStore = create<ArchitectureState>((set, get) => ({
  ...initialState,

  setArchitectureId: (id) => set({ architectureId: id }),
  setArchitectureName: (name) => set({ architectureName: name, isDirty: true }),
  setProvider: (provider) => set({ provider, isDirty: true }),
  setDescription: (desc) => set({ description: desc, isDirty: true }),
  setNodes: (nodes) => set({ nodes, isDirty: true }),
  setEdges: (edges) => set({ edges, isDirty: true }),

  onNodesChange: (changes: any) => {
    const { nodes } = get();
    let updated = [...nodes];

    for (const change of changes) {
      if (change.type === 'position' && change.position) {
        const idx = updated.findIndex(n => n.id === change.id);
        if (idx !== -1) {
          updated[idx] = { ...updated[idx], position: change.position };
        }
      } else if (change.type === 'remove') {
        updated = updated.filter(n => n.id !== change.id);
      } else if (change.type === 'select') {
        const idx = updated.findIndex(n => n.id === change.id);
        if (idx !== -1) {
          updated[idx] = { ...updated[idx], selected: change.selected };
        }
      }
    }

    set({ nodes: updated, isDirty: true });
  },

  onEdgesChange: (changes: any) => {
    const { edges } = get();
    let updated = [...edges];

    for (const change of changes) {
      if (change.type === 'remove') {
        updated = updated.filter(e => e.id !== change.id);
      } else if (change.type === 'select') {
        const idx = updated.findIndex(e => e.id === change.id);
        if (idx !== -1) {
          updated[idx] = { ...updated[idx], selected: change.selected };
        }
      }
    }

    set({ edges: updated, isDirty: true });
  },

  addNode: (serviceId: string, position: { x: number; y: number }) => {
    const service = getServiceById(serviceId);
    if (!service) return null;

    const nodeId = uuidv4();
    const newNode: ArchitectureNode = {
      id: nodeId,
      type: 'cloudService',
      position,
      data: {
        serviceId: service.id,
        label: service.shortName,
        provider: service.provider,
        category: service.category,
        shortName: service.shortName,
        description: service.description,
        icon: service.icon,
        color: service.color,
        config: { ...service.defaultConfig },
      },
    };

    set((state) => ({
      nodes: [...state.nodes, newNode],
      isDirty: true,
    }));

    return nodeId;
  },

  updateNodeConfig: (nodeId: string, config: Record<string, string | undefined>) => {
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, config: { ...node.data.config, ...config } } }
          : node
      ),
      isDirty: true,
    }));
  },

  duplicateNode: (nodeId: string) => {
    const { nodes } = get();
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return null;

    const newId = uuidv4();
    const newNode: ArchitectureNode = {
      ...node,
      id: newId,
      position: { x: node.position.x + 40, y: node.position.y + 40 },
      data: { ...node.data },
      selected: false,
    };

    set((state) => ({
      nodes: [...state.nodes, newNode],
      isDirty: true,
    }));

    return newId;
  },

  deleteNode: (nodeId: string) => {
    set((state) => ({
      nodes: state.nodes.filter(n => n.id !== nodeId),
      edges: state.edges.filter(e => e.source !== nodeId && e.target !== nodeId),
      isDirty: true,
    }));
  },

  deleteSelectedNodes: (selectedNodeIds: string[]) => {
    set((state) => ({
      nodes: state.nodes.filter(n => !selectedNodeIds.includes(n.id)),
      edges: state.edges.filter(
        (e) => !selectedNodeIds.includes(e.source) && !selectedNodeIds.includes(e.target)
      ),
      isDirty: true,
    }));
  },

  addEdge: (source: string, target: string) => {
    const { edges } = get();
    const exists = edges.some(e => e.source === source && e.target === target);
    if (exists || source === target) return;

    const sourceNode = get().nodes.find(n => n.id === source);
    const targetNode = get().nodes.find(n => n.id === target);
    if (!sourceNode || !targetNode) return;

    if (!get().isConnectionValid(sourceNode.data.serviceId, targetNode.data.serviceId)) return;

    const newEdge: ArchitectureEdge = {
      id: uuidv4(),
      source,
      target,
      animated: true,
      type: 'architecture',
    };

    set((state) => ({
      edges: [...state.edges, newEdge],
      isDirty: true,
    }));
  },

  deleteEdge: (edgeId: string) => {
    set((state) => ({
      edges: state.edges.filter(e => e.id !== edgeId),
      isDirty: true,
    }));
  },

  deleteSelectedEdges: (selectedEdgeIds: string[]) => {
    set((state) => ({
      edges: state.edges.filter(e => !selectedEdgeIds.includes(e.id)),
      isDirty: true,
    }));
  },

  loadArchitecture: (arch: Architecture) => {
    set({
      architectureId: arch.id,
      architectureName: arch.name,
      provider: arch.provider,
      description: arch.description,
      nodes: arch.nodes,
      edges: arch.edges,
      isDirty: false,
    });
  },

  loadTemplate: (nodes: ArchitectureNode[], edges: ArchitectureEdge[], provider: CloudProvider, name: string) => {
    set({
      architectureId: null,
      architectureName: name,
      provider,
      description: '',
      nodes: [...nodes],
      edges: [...edges],
      isDirty: true,
    });
  },

  clearCanvas: () => {
    set({
      ...initialState,
      provider: get().provider,
    });
  },

  reset: () => {
    set(initialState);
  },

  getArchitecture: () => {
    const state = get();
    if (state.nodes.length === 0 && state.edges.length === 0) return null;

    const now = new Date().toISOString();
    return {
      id: state.architectureId || uuidv4(),
      name: state.architectureName,
      provider: state.provider,
      description: state.description,
      nodes: state.nodes,
      edges: state.edges,
      createdAt: now,
      updatedAt: now,
    };
  },

  isConnectionValid: (sourceServiceId: string, targetServiceId: string) => {
    const sourceService = getServiceById(sourceServiceId);
    const targetService = getServiceById(targetServiceId);
    if (!sourceService || !targetService) return false;
    if (sourceService.provider !== targetService.provider) return false;
    if (sourceService.allowedConnections.includes('*')) return true;
    return sourceService.allowedConnections.includes(targetServiceId);
  },
}));
