'use client';

import { useRef, useCallback, useEffect } from 'react';
import {
  Undo2,
  Redo2,
  Maximize,
  ZoomIn,
  ZoomOut,
  Grid3x3,
  Magnet,
  Map,
  ShieldCheck,
  Award,
  DollarSign,
  Save,
  Download,
  Upload,
  Trash2,
  FileJson,
  Camera,
  Wand2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { useUIStore } from '@/store/ui-store';
import { useArchitectureStore } from '@/store/architecture-store';
import { useHistoryStore } from '@/store/history-store';
import {
  localStorageRepository,
  exportArchitectureJSON,
  importArchitectureJSON,
  downloadFile,
  downloadPNG,
} from '@/utils/storage';
import { autoLayout } from '@/utils/layout';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

function ToolbarButton({
  icon: Icon,
  label,
  shortcut,
  onClick,
  active,
  destructive,
  disabled,
}: {
  icon: React.ElementType;
  label: string;
  shortcut?: string;
  onClick: () => void;
  active?: boolean;
  destructive?: boolean;
  disabled?: boolean;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            'h-8 w-8',
            active && 'bg-accent text-accent-foreground',
            destructive && 'text-destructive hover:text-destructive'
          )}
          onClick={onClick}
          disabled={disabled}
        >
          <Icon className="h-4 w-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="text-xs">
        <span>{label}</span>
        {shortcut && (
          <kbd className="ml-1.5 text-[10px] bg-muted px-1 py-0.5 rounded font-mono">
            {shortcut}
          </kbd>
        )}
      </TooltipContent>
    </Tooltip>
  );
}

export function BuilderToolbar() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const gridEnabled = useUIStore((s) => s.gridEnabled);
  const snapEnabled = useUIStore((s) => s.snapEnabled);
  const minimapEnabled = useUIStore((s) => s.minimapEnabled);
  const toggleGrid = useUIStore((s) => s.toggleGrid);
  const toggleSnap = useUIStore((s) => s.toggleSnap);
  const toggleMinimap = useUIStore((s) => s.toggleMinimap);
  const setValidationOpen = useUIStore((s) => s.setValidationOpen);
  const setScoreOpen = useUIStore((s) => s.setScoreOpen);
  const setCostOpen = useUIStore((s) => s.setCostOpen);
  const validationOpen = useUIStore((s) => s.validationOpen);
  const scoreOpen = useUIStore((s) => s.scoreOpen);
  const costOpen = useUIStore((s) => s.costOpen);

  const nodes = useArchitectureStore((s) => s.nodes);
  const edges = useArchitectureStore((s) => s.edges);
  const getArchitecture = useArchitectureStore((s) => s.getArchitecture);
  const setNodes = useArchitectureStore((s) => s.setNodes);
  const setEdges = useArchitectureStore((s) => s.setEdges);
  const deleteSelectedNodes = useArchitectureStore((s) => s.deleteSelectedNodes);
  const deleteSelectedEdges = useArchitectureStore((s) => s.deleteSelectedEdges);

  const canUndo = useHistoryStore((s) => s.canUndo);
  const canRedo = useHistoryStore((s) => s.canRedo);
  const undo = useHistoryStore((s) => s.undo);
  const redo = useHistoryStore((s) => s.redo);
  const pushState = useHistoryStore((s) => s.pushState);

  const reactFlowInstance = useUIStore((s) => s.reactFlowInstance);

  const handleSave = useCallback(() => {
    const arch = getArchitecture();
    if (!arch) {
      toast.error('Nothing to save — add some services first.');
      return;
    }
    localStorageRepository.save(arch);
    toast.success('Architecture saved');
  }, [getArchitecture]);

  const handleExportJSON = useCallback(() => {
    const arch = getArchitecture();
    if (!arch) {
      toast.error('Nothing to export.');
      return;
    }
    const json = exportArchitectureJSON(arch);
    downloadFile(json, `${arch.name.replace(/\s+/g, '_')}.json`, 'application/json');
    toast.success('JSON exported');
  }, [getArchitecture]);

  const handleExportPNG = useCallback(() => {
    const arch = getArchitecture();
    if (!arch) {
      toast.error('Nothing to export.');
      return;
    }
    const container = document.querySelector('.react-flow') as HTMLElement | null;
    downloadPNG(container, `${arch.name.replace(/\s+/g, '_')}.png`);
    toast.success('PNG exported');
  }, [getArchitecture]);

  const handleImportJSON = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        const arch = importArchitectureJSON(text);
        if (!arch) {
          toast.error('Invalid architecture file.');
          return;
        }
        pushState(nodes, edges);
        useArchitectureStore.getState().loadArchitecture(arch);
        toast.success('Architecture imported');
      };
      reader.readAsText(file);

      // Reset input so same file can be re-selected
      e.target.value = '';
    },
    [nodes, edges, pushState]
  );

  const handleUndo = useCallback(() => {
    const state = undo();
    if (!state) return;
    setNodes(state.nodes);
    setEdges(state.edges);
  }, [undo, setNodes, setEdges]);

  const handleRedo = useCallback(() => {
    const state = redo();
    if (!state) return;
    setNodes(state.nodes);
    setEdges(state.edges);
  }, [redo, setNodes, setEdges]);

  const handleAutoLayout = useCallback(() => {
    if (nodes.length === 0) return;
    pushState(nodes, edges);
    const { nodes: layoutNodes, edges: layoutEdges } = autoLayout(nodes, edges);
    setNodes(layoutNodes);
    setEdges(layoutEdges);
    setTimeout(() => reactFlowInstance?.fitView({ padding: 0.2 }), 50);
    toast.success('Layout applied');
  }, [nodes, edges, pushState, setNodes, setEdges, reactFlowInstance]);

  const handleDeleteSelected = useCallback(() => {
    if (!reactFlowInstance) return;
    const selectedNodes = reactFlowInstance
      .getNodes()
      .filter((n) => n.selected)
      .map((n) => n.id);
    const selectedEdges = reactFlowInstance
      .getEdges()
      .filter((e) => e.selected)
      .map((e) => e.id);

    if (selectedNodes.length === 0 && selectedEdges.length === 0) return;

    pushState(nodes, edges);
    if (selectedNodes.length > 0) deleteSelectedNodes(selectedNodes);
    if (selectedEdges.length > 0) deleteSelectedEdges(selectedEdges);
    useUIStore.getState().setSelectedNodeId(null);
  }, [reactFlowInstance, nodes, edges, pushState, deleteSelectedNodes, deleteSelectedEdges]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore when typing in inputs/textareas
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z' && !e.shiftKey) {
          e.preventDefault();
          handleUndo();
        } else if ((e.key === 'z' && e.shiftKey) || e.key === 'y') {
          e.preventDefault();
          handleRedo();
        } else if (e.key === 's') {
          e.preventDefault();
          handleSave();
        }
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        handleDeleteSelected();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo, handleSave, handleDeleteSelected]);

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex items-center h-12 bg-card border-b border-border px-2 gap-1">
        {/* Undo / Redo */}
        <ToolbarButton
          icon={Undo2}
          label="Undo"
          shortcut="Ctrl+Z"
          onClick={handleUndo}
          disabled={!canUndo()}
        />
        <ToolbarButton
          icon={Redo2}
          label="Redo"
          shortcut="Ctrl+Shift+Z"
          onClick={handleRedo}
          disabled={!canRedo()}
        />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* View */}
        <ToolbarButton
          icon={Maximize}
          label="Fit View"
          onClick={() => reactFlowInstance?.fitView({ padding: 0.2 })}
        />
        <ToolbarButton
          icon={ZoomIn}
          label="Zoom In"
          shortcut="+"
          onClick={() => reactFlowInstance?.zoomIn()}
        />
        <ToolbarButton
          icon={ZoomOut}
          label="Zoom Out"
          shortcut="-"
          onClick={() => reactFlowInstance?.zoomOut()}
        />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Layout & Grid */}
        <ToolbarButton
          icon={Wand2}
          label="Auto Layout"
          onClick={handleAutoLayout}
          disabled={nodes.length === 0}
        />
        <ToolbarButton
          icon={Grid3x3}
          label="Toggle Grid"
          onClick={toggleGrid}
          active={gridEnabled}
        />
        <ToolbarButton
          icon={Magnet}
          label="Toggle Snap"
          onClick={toggleSnap}
          active={snapEnabled}
        />
        <ToolbarButton
          icon={Map}
          label="Toggle Minimap"
          onClick={toggleMinimap}
          active={minimapEnabled}
        />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Analysis */}
        <ToolbarButton
          icon={ShieldCheck}
          label="Validate"
          onClick={() => setValidationOpen(!validationOpen)}
          active={validationOpen}
        />
        <ToolbarButton
          icon={Award}
          label="Score"
          onClick={() => setScoreOpen(!scoreOpen)}
          active={scoreOpen}
        />
        <ToolbarButton
          icon={DollarSign}
          label="Cost"
          onClick={() => setCostOpen(!costOpen)}
          active={costOpen}
        />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Save & Export */}
        <ToolbarButton
          icon={Save}
          label="Save"
          shortcut="Ctrl+S"
          onClick={handleSave}
        />

        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Download className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Export
            </TooltipContent>
          </Tooltip>
          <DropdownMenuContent align="center">
            <DropdownMenuItem onClick={handleExportJSON}>
              <FileJson className="mr-2 h-4 w-4" />
              Export as JSON
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleExportPNG}>
              <Camera className="mr-2 h-4 w-4" />
              Export as PNG
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <ToolbarButton icon={Upload} label="Import JSON" onClick={handleImportJSON} />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Delete */}
        <ToolbarButton
          icon={Trash2}
          label="Delete Selected"
          shortcut="Del"
          onClick={handleDeleteSelected}
          destructive
        />

        {/* Hidden file input for import */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

    </TooltipProvider>
  );
}
