import { LayoutConfig } from '@/types/layout';
import KokonutLayout from '@/layouts/kokonut-layout';
import KokonutLayoutSecond from '@/layouts/kokonut-layout-second';

export const layoutRegistry: Record<string, LayoutConfig> = {
  'kokonut': {
    id: 'kokonut',
    component: KokonutLayout,
    mountPoint: 'kokonut-layout-root',
    position: { top: 20, right: 20 },
    // size: { width: 400 }
  },
  'kokonut-apple': {
    id: 'kokonut-apple',
    component: KokonutLayoutSecond,
    mountPoint: 'kokonut-layout-root-second',
    position: { top: 500, right: 20 },
    // size: { width: 400 }
  }
};