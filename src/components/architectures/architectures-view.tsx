'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import {
  FolderOpen,
  Search,
  ArrowRight,
  Copy,
  Trash2,
  Plus,
  Layers,
  GitBranch,
  Clock,
} from 'lucide-react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/store/ui-store';
import { useArchitectureStore } from '@/store/architecture-store';
import { localStorageRepository } from '@/utils/storage';
import type { Architecture, CloudProvider } from '@/types';

const providerColors: Record<CloudProvider, string> = {
  aws: '#FF9900',
  azure: '#0078D4',
  gcp: '#4285F4',
};

const providerLabels: Record<CloudProvider, string> = {
  aws: 'AWS',
  azure: 'Azure',
  gcp: 'GCP',
};

type SortOption = 'modified' | 'name' | 'provider';

export function ArchitecturesView() {
  const { setCurrentView } = useUIStore();
  const [architectures, setArchitectures] = useState<Architecture[]>(() =>
    localStorageRepository.getAll()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('modified');
  const [deleteTarget, setDeleteTarget] = useState<Architecture | null>(null);

  const filteredAndSorted = useMemo(() => {
    let result = [...architectures];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (a) =>
          a.name.toLowerCase().includes(query) ||
          a.description.toLowerCase().includes(query)
      );
    }

    // Sort
    switch (sortBy) {
      case 'modified':
        result.sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
        break;
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'provider':
        result.sort((a, b) => a.provider.localeCompare(b.provider));
        break;
    }

    return result;
  }, [architectures, searchQuery, sortBy]);

  const handleOpen = (arch: Architecture) => {
    useArchitectureStore.getState().loadArchitecture(arch);
    setCurrentView('builder');
  };

  const handleDuplicate = (arch: Architecture) => {
    const now = new Date().toISOString();
    const duplicated: Architecture = {
      ...arch,
      id: uuidv4(),
      name: `${arch.name} (Copy)`,
      createdAt: now,
      updatedAt: now,
      nodes: arch.nodes.map((n) => ({ ...n, id: uuidv4() })),
      edges: arch.edges.map((e) => ({ ...e, id: uuidv4() })),
    };
    localStorageRepository.save(duplicated);
    setArchitectures((prev) => [...prev, duplicated]);
    toast.success('Architecture duplicated');
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    localStorageRepository.delete(deleteTarget.id);
    setArchitectures((prev) => prev.filter((a) => a.id !== deleteTarget.id));
    toast.success('Architecture deleted');
    setDeleteTarget(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Architecture Library
          </h1>
          <p className="mt-2 text-muted-foreground">
            View, manage, and reopen your saved cloud architecture designs.
          </p>
        </motion.div>

        {/* Search and Sort */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search architectures..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select
            value={sortBy}
            onValueChange={(v) => setSortBy(v as SortOption)}
          >
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="modified">Last Modified</SelectItem>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="provider">Provider</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>

        {/* Content */}
        {filteredAndSorted.length === 0 && !searchQuery ? (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
              <FolderOpen className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="mt-6 text-xl font-semibold text-foreground">
              No architectures yet.
            </h3>
            <p className="mt-2 max-w-sm text-center text-sm text-muted-foreground">
              Start building your first cloud architecture.
            </p>
            <Button
              className="mt-6"
              onClick={() => setCurrentView('builder')}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Architecture
            </Button>
          </motion.div>
        ) : filteredAndSorted.length === 0 ? (
          /* No search results */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <Search className="h-10 w-10 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold text-foreground">
              No architectures match your search.
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different search term.
            </p>
          </motion.div>
        ) : (
          /* Grid */
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filteredAndSorted.map((arch, index) => (
                <motion.div
                  key={arch.id}
                  layout
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.4, delay: index * 0.06 }}
                >
                  <Card className="flex h-full flex-col transition-shadow hover:shadow-lg">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold leading-tight text-foreground">
                          {arch.name}
                        </h3>
                        <Badge
                          variant="outline"
                          className="shrink-0 border-0 text-xs font-semibold text-white"
                          style={{
                            backgroundColor: providerColors[arch.provider],
                          }}
                        >
                          {providerLabels[arch.provider]}
                        </Badge>
                      </div>
                    </CardHeader>

                    <CardContent className="flex flex-1 flex-col gap-3 pb-4">
                      {arch.description && (
                        <p className="line-clamp-2 text-sm text-muted-foreground">
                          {arch.description}
                        </p>
                      )}

                      {/* Stats */}
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Layers className="h-3.5 w-3.5" />
                          <span>{arch.nodes.length} nodes</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <GitBranch className="h-3.5 w-3.5" />
                          <span>{arch.edges.length} edges</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>
                          {formatDistanceToNow(new Date(arch.updatedAt), {
                            addSuffix: true,
                          })}
                        </span>
                      </div>
                    </CardContent>

                    <CardFooter className="gap-2 pt-2">
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => handleOpen(arch)}
                      >
                        <ArrowRight className="mr-1.5 h-3.5 w-3.5" />
                        Open
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDuplicate(arch)}
                      >
                        <Copy className="mr-1.5 h-3.5 w-3.5" />
                        Duplicate
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => setDeleteTarget(arch)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Architecture</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{deleteTarget?.name}&quot;? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
export default ArchitecturesView;
