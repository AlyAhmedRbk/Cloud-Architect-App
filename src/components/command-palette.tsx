'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import {
  Search, LayoutDashboard, FileCode2, FolderOpen, BookOpen,
  Settings, Moon, Sun, Monitor, Save, Download, Upload, Image,
  Trash2, Undo2, Redo2, Grid3X3, Magnet, Map, ShieldCheck,
  Award, DollarSign, Maximize2, Plus, ArrowDownToLine, ArrowUpFromLine,
  Server, HardDrive, Database, Network, Shield, Container, CloudOff,
  Mail, Activity, BarChart3, Brain, Wrench,
} from 'lucide-react';
import { useUIStore, SERVICE_CATEGORIES } from '@/store/ui-store';
import { useArchitectureStore } from '@/store/architecture-store';
import { useHistoryStore } from '@/store/history-store';
import { getServicesByProvider, allServices, getTemplateById, architectureTemplates } from '@/data';
import { localStorageRepository, exportArchitectureJSON, downloadFile, downloadPNG, importArchitectureJSON } from '@/utils/storage';
import { autoLayout } from '@/utils/layout';
import { useTheme } from 'next-themes';
import { toast } from 'sonner';
import type { CloudProvider, CloudService } from '@/types';

const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard, FileCode2, FolderOpen, BookOpen, Settings,
  Moon, Sun, Monitor, Save, Download, Upload, Image,
  Trash2, Undo2, Redo2, Grid3X3, Magnet, Map, ShieldCheck,
  Award, DollarSign, Maximize2, Plus, ArrowDownToLine, ArrowUpFromLine,
  Server, HardDrive, Database, Network, Shield, Container, CloudOff,
  Mail, Activity, BarChart3, Brain, Wrench, Search,
};

function getIcon(name: string): React.ElementType {
  return iconMap[name] || Box;
}

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen, setCurrentView, selectedProvider,
    toggleGrid, toggleSnap, toggleMinimap, setValidationOpen, setScoreOpen, setCostOpen } = useUIStore();
  const { nodes, edges, setNodes, setEdges, clearCanvas, getArchitecture, addNode, reset } = useArchitectureStore();
  const { canUndo, canRedo, undo, redo, pushState } = useHistoryStore();
  const { theme, setTheme } = useTheme();
  const [search, setSearch] = useState('');

  // Navigation commands
  const navCommands = useMemo(() => [
    { id: 'nav-home', label: 'Go to Home', icon: 'LayoutDashboard', shortcut: '', action: () => { setCurrentView('landing'); setCommandPaletteOpen(false); } },
    { id: 'nav-builder', label: 'Go to Architecture Builder', icon: 'FileCode2', shortcut: '', action: () => { setCurrentView('builder'); setCommandPaletteOpen(false); } },
    { id: 'nav-templates', label: 'Go to Templates', icon: 'FolderOpen', shortcut: '', action: () => { setCurrentView('templates'); setCommandPaletteOpen(false); } },
    { id: 'nav-library', label: 'Go to Architecture Library', icon: 'FolderOpen', shortcut: '', action: () => { setCurrentView('architectures'); setCommandPaletteOpen(false); } },
    { id: 'nav-docs', label: 'Go to Documentation', icon: 'BookOpen', shortcut: '', action: () => { setCurrentView('documentation'); setCommandPaletteOpen(false); } },
    { id: 'nav-settings', label: 'Go to Settings', icon: 'Settings', shortcut: '', action: () => { setCurrentView('settings'); setCommandPaletteOpen(false); } },
  ], [setCurrentView, setCommandPaletteOpen]);

  // Action commands
  const actionCommands = useMemo(() => [
    { id: 'act-save', label: 'Save Architecture', icon: 'Save', shortcut: '\u2318S', action: () => { const arch = getArchitecture(); if (arch) { localStorageRepository.save(arch); toast.success('Architecture saved'); } else { toast.error('Nothing to save'); } setCommandPaletteOpen(false); } },
    { id: 'act-undo', label: 'Undo', icon: 'Undo2', shortcut: '\u2318Z', action: () => { if (canUndo()) { const state = undo(); if (state) { setNodes(state.nodes); setEdges(state.edges); } } setCommandPaletteOpen(false); } },
    { id: 'act-redo', label: 'Redo', icon: 'Redo2', shortcut: '\u2318\u21E7Z', action: () => { if (canRedo()) { const state = redo(); if (state) { setNodes(state.nodes); setEdges(state.edges); } } setCommandPaletteOpen(false); } },
    { id: 'act-layout', label: 'Auto Layout', icon: 'ArrowDownToLine', shortcut: '', action: () => { pushState(nodes, edges); const result = autoLayout(nodes, edges); setNodes(result.nodes); setEdges(result.edges); toast.success('Layout applied'); setCommandPaletteOpen(false); } },
    { id: 'act-grid', label: 'Toggle Grid', icon: 'Grid3X3', shortcut: '', action: () => { toggleGrid(); setCommandPaletteOpen(false); } },
    { id: 'act-snap', label: 'Toggle Snap to Grid', icon: 'Magnet', shortcut: '', action: () => { toggleSnap(); setCommandPaletteOpen(false); } },
    { id: 'act-minimap', label: 'Toggle Mini Map', icon: 'Map', shortcut: '', action: () => { toggleMinimap(); setCommandPaletteOpen(false); } },
    { id: 'act-validate', label: 'Validate Architecture', icon: 'ShieldCheck', shortcut: '', action: () => { setValidationOpen(true); setCurrentView('builder'); setCommandPaletteOpen(false); } },
    { id: 'act-score', label: 'Show Architecture Score', icon: 'Award', shortcut: '', action: () => { setScoreOpen(true); setCurrentView('builder'); setCommandPaletteOpen(false); } },
    { id: 'act-cost', label: 'Show Cost Estimate', icon: 'DollarSign', shortcut: '', action: () => { setCostOpen(true); setCurrentView('builder'); setCommandPaletteOpen(false); } },
    { id: 'act-export-json', label: 'Export as JSON', icon: 'Download', shortcut: '', action: () => { const arch = getArchitecture(); if (arch) { downloadFile(exportArchitectureJSON(arch), `${arch.name.replace(/\s+/g, '-')}.json`, 'application/json'); toast.success('JSON exported'); } setCommandPaletteOpen(false); } },
    { id: 'act-clear', label: 'Clear Canvas', icon: 'Trash2', shortcut: '', action: () => { clearCanvas(); useHistoryStore.getState().clear(); toast.success('Canvas cleared'); setCommandPaletteOpen(false); } },
    { id: 'act-theme-light', label: 'Switch to Light Theme', icon: 'Sun', shortcut: '', action: () => { setTheme('light'); setCommandPaletteOpen(false); } },
    { id: 'act-theme-dark', label: 'Switch to Dark Theme', icon: 'Moon', shortcut: '', action: () => { setTheme('dark'); setCommandPaletteOpen(false); } },
    { id: 'act-theme-system', label: 'Switch to System Theme', icon: 'Monitor', shortcut: '', action: () => { setTheme('system'); setCommandPaletteOpen(false); } },
  ], [getArchitecture, nodes, edges, canUndo, canRedo, undo, redo, setNodes, setEdges, pushState, toggleGrid, toggleSnap, toggleMinimap, setValidationOpen, setScoreOpen, setCostOpen, setCurrentView, setCommandPaletteOpen, setTheme, clearCanvas]);

  // Service commands - search all services
  const serviceCommands = useMemo(() => {
    if (!search) return [];
    const q = search.toLowerCase();
    return allServices
      .filter(s => s.name.toLowerCase().includes(q) || s.shortName.toLowerCase().includes(q) || s.category.includes(q))
      .slice(0, 8)
      .map(s => ({
        id: `svc-${s.id}`,
        label: `${s.shortName} (${s.provider.toUpperCase()})`,
        icon: s.icon,
        action: () => {
          const id = addNode(s.id, { x: 250 + Math.random() * 200, y: 200 + Math.random() * 200 });
          if (id) {
            toast.success(`Added ${s.shortName} to canvas`);
            setCurrentView('builder');
          }
          setCommandPaletteOpen(false);
        },
      }));
  }, [search, addNode, setCurrentView, setCommandPaletteOpen]);

  // Template commands
  const templateCommands = useMemo(() => {
    if (!search) return [];
    const q = search.toLowerCase();
    return architectureTemplates
      .filter(t => t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q))
      .slice(0, 5)
      .map(t => ({
        id: `tpl-${t.id}`,
        label: `Template: ${t.name}`,
        icon: 'FolderOpen',
        action: () => {
          useArchitectureStore.getState().loadTemplate(t.nodes, t.edges, t.provider, t.name);
          setCurrentView('builder');
          toast.success(`Loaded template: ${t.name}`);
          setCommandPaletteOpen(false);
        },
      }));
  }, [search, setCurrentView, setCommandPaletteOpen]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  return (
    <CommandDialog open={commandPaletteOpen} onOpenChange={setCommandPaletteOpen}>
      <CommandInput placeholder="Search commands, services, templates..." value={search} onValueChange={setSearch} />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        {search && serviceCommands.length > 0 && (
          <CommandGroup heading="Services">
            {serviceCommands.map(cmd => (
              <CommandItem key={cmd.id} onSelect={cmd.action}>
                {(() => { const Icon = getIcon(cmd.icon) || Search; return <Icon className="mr-2 h-4 w-4" />; })()}
                <span>{cmd.label}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {search && templateCommands.length > 0 && (
          <CommandGroup heading="Templates">
            {templateCommands.map(cmd => (
              <CommandItem key={cmd.id} onSelect={cmd.action}>
                <FolderOpen className="mr-2 h-4 w-4" />
                <span>{cmd.label}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        <CommandGroup heading="Navigation">
          {navCommands.map(cmd => {
            const Icon = getIcon(cmd.icon);
            return (
              <CommandItem key={cmd.id} onSelect={cmd.action}>
                <Icon className="mr-2 h-4 w-4" />
                <span>{cmd.label}</span>
                {cmd.shortcut && <span className="ml-auto text-xs text-muted-foreground">{cmd.shortcut}</span>}
              </CommandItem>
            );
          })}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Actions">
          {actionCommands.map(cmd => {
            const Icon = getIcon(cmd.icon);
            return (
              <CommandItem key={cmd.id} onSelect={cmd.action}>
                <Icon className="mr-2 h-4 w-4" />
                <span>{cmd.label}</span>
                {cmd.shortcut && <span className="ml-auto text-xs text-muted-foreground">{cmd.shortcut}</span>}
              </CommandItem>
            );
          })}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

function Box(props: any) { return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"></path><path d="m3.3 7 8.7 5 8.7-5"></path><path d="M12 22V12"></path></svg>; }
