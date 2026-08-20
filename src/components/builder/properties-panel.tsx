'use client';

import { useMemo, useState } from 'react';
import { BoxSelect, Copy, Trash2, ExternalLink } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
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
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { useUIStore } from '@/store/ui-store';
import { useArchitectureStore } from '@/store/architecture-store';
import { getServiceById } from '@/data';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

const REGIONS: Record<string, string[]> = {
  aws: ['us-east-1', 'us-west-2', 'eu-west-1', 'ap-southeast-1'],
  azure: ['eastus', 'westus2', 'westeurope', 'southeastasia'],
  gcp: ['us-central1', 'us-east4', 'europe-west1', 'asia-southeast1'],
};

const providerBadgeColors: Record<string, string> = {
  aws: 'bg-[#FF9900]/15 text-[#FF9900] border border-[#FF9900]/30',
  azure: 'bg-[#0078D4]/15 text-[#0078D4] border border-[#0078D4]/30',
  gcp: 'bg-[#4285F4]/15 text-[#4285F4] border border-[#4285F4]/30',
};

function PropertiesContent() {
  const selectedNodeId = useUIStore((s) => s.selectedNodeId);
  const setPropertiesOpen = useUIStore((s) => s.setPropertiesOpen);
  const nodes = useArchitectureStore((s) => s.nodes);
  const edges = useArchitectureStore((s) => s.edges);
  const updateNodeConfig = useArchitectureStore((s) => s.updateNodeConfig);
  const duplicateNode = useArchitectureStore((s) => s.duplicateNode);
  const deleteNode = useArchitectureStore((s) => s.deleteNode);
  const architectureName = useArchitectureStore((s) => s.architectureName);
  const setArchitectureName = useArchitectureStore((s) => s.setArchitectureName);
  const description = useArchitectureStore((s) => s.description);
  const setDescription = useArchitectureStore((s) => s.setDescription);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId),
    [nodes, selectedNodeId]
  );

  const service = useMemo(
    () => (selectedNode ? getServiceById(selectedNode.data.serviceId) : undefined),
    [selectedNode]
  );

  const incomingEdges = useMemo(
    () => edges.filter((e) => e.target === selectedNodeId),
    [edges, selectedNodeId]
  );

  const outgoingEdges = useMemo(
    () => edges.filter((e) => e.source === selectedNodeId),
    [edges, selectedNodeId]
  );

  const regions = useMemo(
    () => (selectedNode ? REGIONS[selectedNode.data.provider] || REGIONS.aws : []),
    [selectedNode]
  );

  const handleDuplicate = () => {
    if (!selectedNodeId) return;
    const newId = duplicateNode(selectedNodeId);
    if (newId) {
      useUIStore.getState().setSelectedNodeId(newId);
    }
  };

  const handleDelete = () => {
    if (!selectedNodeId) return;
    deleteNode(selectedNodeId);
    setDeleteDialogOpen(false);
    setPropertiesOpen(false);
  };

  if (!selectedNode) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-6 text-center">
        <BoxSelect className="w-10 h-10 text-muted-foreground/40 mb-3" />
        <p className="text-sm text-muted-foreground">Select a node to view its properties</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <ScrollArea className="flex-1 custom-scrollbar">
        <div className="p-4 space-y-4">
          {/* Architecture Name */}
          <div className="space-y-1.5">
            <Label htmlFor="arch-name" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Architecture Name
            </Label>
            <Input
              id="arch-name"
              value={architectureName}
              onChange={(e) => setArchitectureName(e.target.value)}
              className="h-8 text-sm"
            />
          </div>

          <Separator />

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="arch-desc" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Description
            </Label>
            <Textarea
              id="arch-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="text-sm min-h-[60px] resize-none"
              placeholder="Describe your architecture..."
            />
          </div>

          <Separator />

          {/* Service Details */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Service Details
            </h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{selectedNode.data.shortName}</span>
                <span
                  className={cn(
                    'text-[10px] font-medium px-1.5 py-0.5 rounded',
                    providerBadgeColors[selectedNode.data.provider]
                  )}
                >
                  {selectedNode.data.provider.toUpperCase()}
                </span>
              </div>
              <Badge variant="outline" className="text-[10px]">
                {selectedNode.data.category}
              </Badge>
              {service && (
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {service.description}
                </p>
              )}
            </div>
          </div>

          <Separator />

          {/* Configuration */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Configuration
            </h4>
            <div className="space-y-1.5">
              <Label className="text-xs">Region</Label>
              <Select
                value={selectedNode.data.config.region || ''}
                onValueChange={(val) =>
                  updateNodeConfig(selectedNode.id, { region: val })
                }
              >
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue placeholder="Select region" />
                </SelectTrigger>
                <SelectContent>
                  {regions.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Instance Type</Label>
              <Input
                value={selectedNode.data.config.instanceType || ''}
                onChange={(e) =>
                  updateNodeConfig(selectedNode.id, { instanceType: e.target.value })
                }
                className="h-8 text-sm"
                placeholder="e.g. t3.micro"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Availability Zone</Label>
              <Input
                value={selectedNode.data.config.availabilityZone || ''}
                onChange={(e) =>
                  updateNodeConfig(selectedNode.id, {
                    availabilityZone: e.target.value,
                  })
                }
                className="h-8 text-sm"
                placeholder="e.g. us-east-1a"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Capacity</Label>
              <Input
                value={selectedNode.data.config.capacity || ''}
                onChange={(e) =>
                  updateNodeConfig(selectedNode.id, { capacity: e.target.value })
                }
                className="h-8 text-sm"
                placeholder="e.g. 100GB"
              />
            </div>
          </div>

          <Separator />

          {/* Connections */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Connections
            </h4>
            {incomingEdges.length === 0 && outgoingEdges.length === 0 && (
              <p className="text-xs text-muted-foreground">No connections</p>
            )}
            {incomingEdges.length > 0 && (
              <div className="space-y-1">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Incoming ({incomingEdges.length})
                </p>
                {incomingEdges.map((edge) => {
                  const sourceNode = nodes.find((n) => n.id === edge.source);
                  return (
                    <div
                      key={edge.id}
                      className="text-xs text-muted-foreground flex items-center gap-1.5"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
                      {sourceNode?.data.shortName || edge.source}
                    </div>
                  );
                })}
              </div>
            )}
            {outgoingEdges.length > 0 && (
              <div className="space-y-1">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Outgoing ({outgoingEdges.length})
                </p>
                {outgoingEdges.map((edge) => {
                  const targetNode = nodes.find((n) => n.id === edge.target);
                  return (
                    <div
                      key={edge.id}
                      className="text-xs text-muted-foreground flex items-center gap-1.5"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0" />
                      {targetNode?.data.shortName || edge.target}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <Separator />

          {/* Actions */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Actions
            </h4>
            <div className="flex flex-col gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleDuplicate}
                className="w-full justify-start gap-2"
              >
                <Copy className="w-3.5 h-3.5" />
                Duplicate
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setDeleteDialogOpen(true)}
                className="w-full justify-start gap-2"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </Button>
              {service?.documentationUrl && (
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="w-full justify-start gap-2"
                >
                  <a
                    href={service.documentationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    View Documentation
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>
      </ScrollArea>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Service</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{selectedNode.data.shortName}&quot;? This will
              also remove all connected edges. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function PropertiesPanel() {
  const isMobile = useIsMobile();
  const selectedNodeId = useUIStore((s) => s.selectedNodeId);
  const setPropertiesOpen = useUIStore((s) => s.setPropertiesOpen);

  if (isMobile) {
    return (
      <Sheet open={!!selectedNodeId} onOpenChange={(open) => !open && setPropertiesOpen(false)}>
        <SheetContent side="right" className="w-80 p-0">
          <SheetHeader className="px-4 py-3 border-b border-border">
            <SheetTitle className="text-sm font-semibold">Properties</SheetTitle>
          </SheetHeader>
          <PropertiesContent />
        </SheetContent>
      </Sheet>
    );
  }

  if (!selectedNodeId) return null;

  return (
    <div className="w-80 bg-card border-l border-border flex flex-col h-full shrink-0">
      <div className="px-4 py-3 border-b border-border">
        <h3 className="text-sm font-semibold">Properties</h3>
      </div>
      <PropertiesContent />
    </div>
  );
}
