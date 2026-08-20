'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sun, Moon, Monitor, Trash2, Download, Info,
  Grid3X3, Magnet, Map, Palette, DatabaseZap,
} from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from 'next-themes';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/store/ui-store';
import { localStorageRepository, downloadFile } from '@/utils/storage';

const themeOptions = [
  { value: 'light', label: 'Light', icon: Sun, preview: { bg: 'bg-white', card: 'bg-gray-50 border border-gray-200', text: 'text-gray-900', subtext: 'text-gray-500', accent: 'bg-gray-900 text-white' } },
  { value: 'dark', label: 'Dark', icon: Moon, preview: { bg: 'bg-gray-900', card: 'bg-gray-800 border border-gray-700', text: 'text-gray-100', subtext: 'text-gray-400', accent: 'bg-gray-100 text-gray-900' } },
  { value: 'system', label: 'System', icon: Monitor, preview: { bg: 'bg-gradient-to-br from-white to-gray-900', card: 'bg-white/80 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700', text: 'text-gray-900 dark:text-gray-100', subtext: 'text-gray-500 dark:text-gray-400', accent: 'bg-gray-900 text-white' } },
] as const;

export function SettingsView() {
  const { theme, setTheme } = useTheme();
  const { gridEnabled, snapEnabled, minimapEnabled, setGridEnabled, setSnapEnabled, setMinimapEnabled } = useUIStore();
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [mounted] = useState(true);

  const handleClearAll = () => {
    const all = localStorageRepository.getAll();
    all.forEach((arch) => localStorageRepository.delete(arch.id));
    setClearDialogOpen(false);
    toast.success(`${all.length} architecture(s) cleared`);
  };

  const handleExportAll = () => {
    const all = localStorageRepository.getAll();
    if (all.length === 0) { toast.error('No architectures to export'); return; }
    downloadFile(JSON.stringify(all, null, 2), 'cloud-architect-export.json', 'application/json');
    toast.success(`Exported ${all.length} architecture(s)`);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-8 w-48 animate-pulse rounded bg-muted" />
          <div className="mt-6 space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="mt-2 text-muted-foreground">Configure your Cloud Architect preferences.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.05 }}>
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Palette className="h-5 w-5 text-muted-foreground" />
                <CardTitle className="text-lg">Appearance</CardTitle>
              </div>
              <CardDescription>Customize how Cloud Architect looks.</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup value={theme} onValueChange={(v) => setTheme(v)} className="grid grid-cols-3 gap-4">
                {themeOptions.map((option) => {
                  const Icon = option.icon;
                  const isActive = theme === option.value;
                  return (
                    <label key={option.value} htmlFor={`theme-${option.value}`} className={cn('relative flex cursor-pointer flex-col items-center gap-3 rounded-lg border-2 p-4 transition-all', isActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40')}>
                      <RadioGroupItem value={option.value} id={`theme-${option.value}`} className="sr-only" />
                      <Icon className={cn('h-5 w-5', isActive ? 'text-primary' : 'text-muted-foreground')} />
                      <span className={cn('text-sm font-medium', isActive ? 'text-foreground' : 'text-muted-foreground')}>{option.label}</span>
                      <div className={cn('w-full rounded-md p-3', option.preview.bg)}>
                        <div className={cn('rounded p-2', option.preview.card)}>
                          <div className={cn('h-1.5 w-12 rounded-sm', option.preview.accent)} />
                          <div className="mt-2 space-y-1">
                            <div className={cn('h-1 w-16 rounded-sm bg-current opacity-20', option.preview.text)} />
                            <div className={cn('h-1 w-10 rounded-sm bg-current opacity-10', option.preview.subtext)} />
                          </div>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </RadioGroup>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Grid3X3 className="h-5 w-5 text-muted-foreground" />
                <CardTitle className="text-lg">Canvas Preferences</CardTitle>
              </div>
              <CardDescription>Configure the architecture builder canvas.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-muted"><Grid3X3 className="h-4 w-4 text-muted-foreground" /></div>
                  <div>
                    <Label htmlFor="grid-toggle" className="text-sm font-medium">Default Grid Enabled</Label>
                    <p className="text-xs text-muted-foreground">Show a dot grid on the canvas background.</p>
                  </div>
                </div>
                <Switch id="grid-toggle" checked={gridEnabled} onCheckedChange={setGridEnabled} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-muted"><Magnet className="h-4 w-4 text-muted-foreground" /></div>
                  <div>
                    <Label htmlFor="snap-toggle" className="text-sm font-medium">Default Snap to Grid</Label>
                    <p className="text-xs text-muted-foreground">Nodes snap to grid points when moved.</p>
                  </div>
                </div>
                <Switch id="snap-toggle" checked={snapEnabled} onCheckedChange={setSnapEnabled} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-muted"><Map className="h-4 w-4 text-muted-foreground" /></div>
                  <div>
                    <Label htmlFor="minimap-toggle" className="text-sm font-medium">Default Minimap Enabled</Label>
                    <p className="text-xs text-muted-foreground">Show a minimap in the bottom-right corner.</p>
                  </div>
                </div>
                <Switch id="minimap-toggle" checked={minimapEnabled} onCheckedChange={setMinimapEnabled} />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.15 }}>
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <DatabaseZap className="h-5 w-5 text-muted-foreground" />
                <CardTitle className="text-lg">Data Management</CardTitle>
              </div>
              <CardDescription>Manage your saved architecture data.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button variant="outline" className="flex-1" onClick={handleExportAll}>
                  <Download className="mr-2 h-4 w-4" />Export All Data
                </Button>
                <AlertDialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="flex-1 border-destructive/50 text-destructive hover:bg-destructive/10">
                      <Trash2 className="mr-2 h-4 w-4" />Clear All Saved Architectures
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Clear All Saved Architectures?</AlertDialogTitle>
                      <AlertDialogDescription>This will permanently delete all your saved architectures. This action cannot be undone.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleClearAll} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete All</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Info className="h-5 w-5 text-muted-foreground" />
                <CardTitle className="text-lg">About</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between"><span className="text-sm text-muted-foreground">App Name</span><span className="text-sm font-medium">Cloud Architect</span></div>
              <Separator />
              <div className="flex items-center justify-between"><span className="text-sm text-muted-foreground">Version</span><span className="text-sm font-medium">1.0.0</span></div>
              <Separator />
              <div className="flex items-center justify-between"><span className="text-sm text-muted-foreground">Description</span><span className="text-sm font-medium">Visual Cloud Architecture Designer</span></div>
              <Separator />
              <div>
                <span className="text-sm text-muted-foreground">Built with</span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {['React', 'TypeScript', 'React Flow', 'Tailwind CSS'].map((tech) => (
                    <span key={tech} className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">{tech}</span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

export default SettingsView;
