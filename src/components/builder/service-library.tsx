'use client';

import { useState, useMemo } from 'react';
import { Search, ChevronDown, Layers } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useUIStore, SERVICE_CATEGORIES } from '@/store/ui-store';
import { getServicesByProvider, getServicesByCategory } from '@/data';
import { cn } from '@/lib/utils';
import { DynamicIcon } from '@/components/common/dynamic-icon';
import { useIsMobile } from '@/hooks/use-mobile';
import type { CloudService } from '@/types';

function ServiceItem({ service }: { service: CloudService }) {
  const onDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/reactflow', JSON.stringify({ serviceId: service.id }));
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className="flex items-center gap-2.5 px-2.5 py-2 rounded-md cursor-grab active:cursor-grabbing hover:bg-accent transition-colors group"
    >
      <div
        className="flex items-center justify-center w-7 h-7 rounded-md shrink-0"
        style={{ backgroundColor: `${service.color}15`, color: service.color }}
      >
        <DynamicIcon name={service.icon} className="w-3.5 h-3.5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium truncate">{service.shortName}</div>
      </div>
      <Badge
        variant="secondary"
        className="text-[10px] px-1.5 py-0 h-4 shrink-0 opacity-70"
      >
        {service.category}
      </Badge>
    </div>
  );
}

function CategorySection({ category }: { category: typeof SERVICE_CATEGORIES[0] }) {
  const selectedProvider = useUIStore((s) => s.selectedProvider);
  const [open, setOpen] = useState(true);
  const services = getServicesByCategory(selectedProvider, category.id);

  if (services.length === 0) return null;

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className="flex items-center gap-2 w-full px-2.5 py-2 text-sm font-semibold hover:bg-accent rounded-md transition-colors">
        <DynamicIcon name={category.icon} className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="flex-1 text-left">{category.label}</span>
        <span className="text-xs text-muted-foreground">{services.length}</span>
        <ChevronDown
          className={cn(
            'w-3.5 h-3.5 text-muted-foreground transition-transform',
            open && 'rotate-180'
          )}
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="space-y-0.5 px-1 pb-1">
          {services.map((service) => (
            <ServiceItem key={service.id} service={service} />
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

function ServiceLibraryContent() {
  const [search, setSearch] = useState('');
  const selectedProvider = useUIStore((s) => s.selectedProvider);

  const allServices = useMemo(() => {
    const services = getServicesByProvider(selectedProvider);
    if (!search.trim()) return services;
    const q = search.toLowerCase();
    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.shortName.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }, [selectedProvider, search]);

  const categoriesWithServices = useMemo(() => {
    return SERVICE_CATEGORIES.filter((cat) =>
      allServices.some((s) => s.category === cat.id)
    );
  }, [allServices]);

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-3 border-b border-border">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
          Services
        </h3>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Search services..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 text-sm"
          />
        </div>
      </div>
      <ScrollArea className="flex-1 custom-scrollbar">
        <div className="p-2 space-y-1">
          {search.trim() ? (
            allServices.length === 0 ? (
              <div className="px-2.5 py-6 text-center text-sm text-muted-foreground">
                No services found
              </div>
            ) : (
              <>
                {allServices.map((service) => (
                  <ServiceItem key={service.id} service={service} />
                ))}
              </>
            )
          ) : (
            categoriesWithServices.map((cat) => (
              <CategorySection key={cat.id} category={cat} />
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

export function ServiceLibrary() {
  const isMobile = useIsMobile();
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);

  if (isMobile) {
    return (
      <Sheet>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="fixed left-3 bottom-20 z-50 rounded-full shadow-lg h-12 w-12"
          >
            <Layers className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="px-3 py-3 border-b border-border">
            <SheetTitle className="text-sm font-semibold">Service Library</SheetTitle>
          </SheetHeader>
          <ServiceLibraryContent />
        </SheetContent>
      </Sheet>
    );
  }

  if (!sidebarOpen) return null;

  return (
    <div className="w-64 bg-card border-r border-border flex flex-col h-full shrink-0">
      <ServiceLibraryContent />
    </div>
  );
}
