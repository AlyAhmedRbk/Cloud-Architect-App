'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Cloud, Search, Sun, Moon, Monitor, Command, Settings,
  LayoutDashboard, FileCode2, BookOpen, FolderOpen,
  Menu, X, ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from 'next-themes';
import { useUIStore, SERVICE_CATEGORIES } from '@/store/ui-store';
import { getServicesByProvider, getTemplatesByProvider, architectureTemplates } from '@/data';
import { localStorageRepository } from '@/utils/storage';
import { useArchitectureStore } from '@/store/architecture-store';
import { v4 as uuidv4 } from 'uuid';
import { cn } from '@/lib/utils';
import type { CloudProvider, ViewType } from '@/types';

const NAV_ITEMS: { id: ViewType; label: string; icon: React.ElementType }[] = [
  { id: 'landing', label: 'Home', icon: LayoutDashboard },
  { id: 'builder', label: 'Architecture', icon: FileCode2 },
  { id: 'templates', label: 'Templates', icon: FolderOpen },
  { id: 'architectures', label: 'Library', icon: FolderOpen },
  { id: 'documentation', label: 'Docs', icon: BookOpen },
];

const PROVIDER_COLORS: Record<CloudProvider, string> = {
  aws: 'text-[#FF9900]',
  azure: 'text-[#0078D4]',
  gcp: 'text-[#4285F4]',
};

const PROVIDER_LABELS: Record<CloudProvider, string> = {
  aws: 'AWS',
  azure: 'Azure',
  gcp: 'GCP',
};

export function AppHeader() {
  const { currentView, setCurrentView, selectedProvider, setSearchOpen, commandPaletteOpen } = useUIStore();
  const { theme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [providerOpen, setProviderOpen] = useState(false);
  const providerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (providerRef.current && !providerRef.current.contains(e.target as Node)) {
        setProviderOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        useUIStore.getState().setCommandPaletteOpen(true);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleProviderSelect = useCallback((p: CloudProvider) => {
    useUIStore.getState().setSelectedProvider(p);
    setProviderOpen(false);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center px-4 gap-3">
        {/* Logo */}
        <button
          onClick={() => setCurrentView('landing')}
          className="flex items-center gap-2 shrink-0 hover:opacity-80 transition-opacity"
        >
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Cloud className="w-4.5 h-4.5 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg hidden sm:block tracking-tight">Cloud Architect</span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 ml-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                  currentView === item.id
                    ? 'bg-accent text-accent-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                )}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Provider Selector */}
        <div className="hidden sm:block ml-2" ref={providerRef}>
          <div className="relative">
            <button
              onClick={() => setProviderOpen(!providerOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium border border-border hover:bg-accent transition-colors"
            >
              <span className={cn('font-semibold', PROVIDER_COLORS[selectedProvider])}>
                {PROVIDER_LABELS[selectedProvider]}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
            <AnimatePresence>
              {providerOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.95 }}
                  transition={{ duration: 0.12 }}
                  className="absolute top-full mt-1 left-0 bg-popover border border-border rounded-lg shadow-lg p-1 min-w-[120px] z-50"
                >
                  {(['aws', 'azure', 'gcp'] as CloudProvider[]).map((p) => (
                    <button
                      key={p}
                      onClick={() => handleProviderSelect(p)}
                      className={cn(
                        'w-full text-left px-3 py-1.5 rounded-md text-sm transition-colors flex items-center justify-between',
                        selectedProvider === p ? 'bg-accent' : 'hover:bg-accent/50'
                      )}
                    >
                      <span className={cn('font-medium', PROVIDER_COLORS[p])}>
                        {PROVIDER_LABELS[p]}
                      </span>
                      {selectedProvider === p && <span className="text-primary text-xs">✓</span>}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex-1" />

        {/* Search Button */}
        <Button
          variant="outline"
          size="sm"
          className="hidden sm:flex items-center gap-2 text-muted-foreground h-8 w-52 justify-start font-normal"
          onClick={() => useUIStore.getState().setCommandPaletteOpen(true)}
        >
          <Search className="w-3.5 h-3.5" />
          <span className="text-xs">Search...</span>
          <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
            <Command className="w-2.5 h-2.5" />K
          </kbd>
        </Button>

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>

        {/* Settings */}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => setCurrentView('settings')}
        >
          <Settings className="h-4 w-4" />
        </Button>

        {/* Mobile Menu Button */}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </Button>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden border-t border-border/50 bg-background"
          >
            <div className="p-3 space-y-1">
              {/* Mobile Provider Selector */}
              <div className="flex gap-1 pb-2 mb-2 border-b border-border/50">
                {(['aws', 'azure', 'gcp'] as CloudProvider[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => { handleProviderSelect(p); setMobileMenuOpen(false); }}
                    className={cn(
                      'flex-1 py-1.5 rounded-md text-sm font-medium transition-colors text-center',
                      selectedProvider === p
                        ? 'bg-accent ' + PROVIDER_COLORS[p]
                        : 'text-muted-foreground hover:bg-accent/50'
                    )}
                  >
                    {PROVIDER_LABELS[p]}
                  </button>
                ))}
              </div>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setCurrentView(item.id); setMobileMenuOpen(false); }}
                    className={cn(
                      'w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                      currentView === item.id
                        ? 'bg-accent text-accent-foreground'
                        : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
              <button
                onClick={() => { useUIStore.getState().setCommandPaletteOpen(true); setMobileMenuOpen(false); }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
              >
                <Search className="w-4 h-4" />
                Search
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
