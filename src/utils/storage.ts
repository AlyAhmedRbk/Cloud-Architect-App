import type { Architecture } from '@/types';

const STORAGE_KEY = 'cloud-arch-architectures';
const THEME_KEY = 'cloud-arch-theme';

export interface ArchitectureRepository {
  getAll(): Architecture[];
  getById(id: string): Architecture | null;
  save(arch: Architecture): void;
  update(id: string, updates: Partial<Architecture>): void;
  delete(id: string): void;
  exists(id: string): boolean;
}

function readStore(): Architecture[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeStore(architectures: Architecture[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(architectures));
  } catch (e) {
    console.error('Failed to write to localStorage:', e);
  }
}

export const localStorageRepository: ArchitectureRepository = {
  getAll() {
    return readStore();
  },

  getById(id: string) {
    return readStore().find((a) => a.id === id) ?? null;
  },

  save(arch: Architecture) {
    const architectures = readStore();
    const idx = architectures.findIndex((a) => a.id === arch.id);
    const now = new Date().toISOString();
    const entry = { ...arch, updatedAt: now };
    if (idx !== -1) {
      architectures[idx] = entry;
    } else {
      architectures.push({ ...entry, createdAt: now });
    }
    writeStore(architectures);
  },

  update(id: string, updates: Partial<Architecture>) {
    const architectures = readStore();
    const idx = architectures.findIndex((a) => a.id === id);
    if (idx !== -1) {
      architectures[idx] = { ...architectures[idx], ...updates, updatedAt: new Date().toISOString() };
      writeStore(architectures);
    }
  },

  delete(id: string) {
    const architectures = readStore().filter((a) => a.id !== id);
    writeStore(architectures);
  },

  exists(id: string) {
    return readStore().some((a) => a.id === id);
  },
};

export function getThemePreference(): 'light' | 'dark' | 'system' {
  if (typeof window === 'undefined') return 'system';
  return (localStorage.getItem(THEME_KEY) as 'light' | 'dark' | 'system') || 'system';
}

export function setThemePreference(theme: 'light' | 'dark' | 'system'): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(THEME_KEY, theme);
}

export function exportArchitectureJSON(arch: Architecture): string {
  return JSON.stringify(arch, null, 2);
}

export function importArchitectureJSON(json: string): Architecture | null {
  try {
    const data = JSON.parse(json);
    if (!data.id || !data.name || !data.provider || !Array.isArray(data.nodes) || !Array.isArray(data.edges)) {
      return null;
    }
    return {
      id: data.id,
      name: String(data.name),
      provider: data.provider,
      description: String(data.description || ''),
      nodes: data.nodes,
      edges: data.edges,
      createdAt: data.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadPNG(canvasElement: HTMLElement | null, filename: string): void {
  if (!canvasElement) return;
  const svgElement = canvasElement.querySelector('.react-flow__viewport');
  if (!svgElement) return;

  const svgClone = svgElement.cloneNode(true) as HTMLElement;

  // Get computed background color for the canvas background
  const bgColor = getComputedStyle(document.documentElement).getPropertyValue('--background').trim() || '#ffffff';

  // Inline the background into the SVG clone so it renders correctly
  const svgRect = svgElement.getBoundingClientRect();
  const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bgRect.setAttribute('width', String(svgRect.width));
  bgRect.setAttribute('height', String(svgRect.height));
  bgRect.setAttribute('fill', bgColor);
  svgClone.insertBefore(bgRect, svgClone.firstChild);

  const svgData = new XMLSerializer().serializeToString(svgClone);
  const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    const scale = 2;
    canvas.width = svgRect.width * scale;
    canvas.height = svgRect.height * scale;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, svgRect.width, svgRect.height);
      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
    URL.revokeObjectURL(url);
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
  };
  img.src = url;
}
