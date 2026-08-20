'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppHeader } from '@/components/layout/app-header';
import { CommandPalette } from '@/components/command-palette';
import { LandingView } from '@/components/landing/landing-view';
import { BuilderView } from '@/components/builder/builder-view';
import { TemplatesView } from '@/components/templates/templates-view';
import { ArchitecturesView } from '@/components/architectures/architectures-view';
import { DocumentationView } from '@/components/documentation/documentation-view';
import { SettingsView } from '@/components/settings/settings-view';
import { useUIStore } from '@/store/ui-store';
import { useIsMobile } from '@/hooks/use-mobile';

type ViewConfig = {
  component: React.ComponentType;
  padding: boolean;
};

const VIEWS: Record<string, ViewConfig> = {
  landing: { component: LandingView, padding: false },
  builder: { component: BuilderView, padding: false },
  templates: { component: TemplatesView, padding: true },
  architectures: { component: ArchitecturesView, padding: true },
  documentation: { component: DocumentationView, padding: false },
  settings: { component: SettingsView, padding: true },
};

export default function Home() {
  const currentView = useUIStore((s) => s.currentView);
  const setIsMobile = useUIStore((s) => s.setIsMobile);
  const isMobile = useIsMobile();

  useEffect(() => {
    setIsMobile(isMobile);
  }, [isMobile, setIsMobile]);

  const viewConfig = VIEWS[currentView] || VIEWS.landing;
  const ViewComponent = viewConfig.component;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppHeader />
      <main className="flex-1 min-h-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className={viewConfig.padding ? 'p-4 md:p-6 lg:p-8' : ''}
          >
            <ViewComponent />
          </motion.div>
        </AnimatePresence>
      </main>
      <CommandPalette />
    </div>
  );
}
