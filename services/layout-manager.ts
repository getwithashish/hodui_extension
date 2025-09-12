import React from 'react';
import ReactDOM from 'react-dom/client';
import { ContentScriptContext } from '#imports';
import { LayoutConfig, LayoutManager } from '@/types/layouts';
import { layoutRegistry } from '@/registries/layout-registry';

export class UniversalLayoutManager implements LayoutManager {
    private layoutInstances: Map<string, ShadowRootContentScriptUi<ReactDOM.Root>> = new Map();
    private currentLayoutId: string | null = null;
    private readonly ctx: ContentScriptContext;

    constructor(ctx: ContentScriptContext) {
        this.ctx = ctx;
    }

    async mount(layoutId: string): Promise<{ success: boolean; message: string | null }> {
        const config = layoutRegistry[layoutId];
        if (!config) {
            return { success: false, message: 'Layout not found' };
        }

        // Check domain restrictions if specified
        if (config.allowedDomains && !this.isDomainAllowed(config.allowedDomains)) {
            return { success: false, message: 'Layout not allowed on this domain' };
        }

        if (this.layoutInstances.has(layoutId)) {
            return { success: false, message: 'Layout already mounted' };
        }

        // Unmount current layout if needed
        if (this.currentLayoutId) {
            this.unmount(this.currentLayoutId);
        }

        try {
            const layout = await createShadowRootUi(this.ctx, {
                name: `kokonut-${layoutId}-layout`,
                position: 'overlay',
                anchor: 'body',
                isolateEvents: ['keydown', 'keyup', 'keypress', 'wheel'],
                onMount: (container) => this.handleMount(container, config),
                onRemove: (root) => this.handleRemove(root, layoutId),
            });

            layout.mount();
            this.layoutInstances.set(layoutId, layout);
            this.currentLayoutId = layoutId;
            return { success: true, message: 'Successfully mounted' };
        } catch (error) {
            console.error(`Error mounting layout ${layoutId}:`, error);
            return { success: false, message: error instanceof Error ? error.message : 'Unknown error' };
        }
    }

    unmount(layoutId: string): { success: boolean; message: string | null } {
        const layout = this.layoutInstances.get(layoutId);
        if (!layout) {
            return { success: false, message: 'Layout not mounted' };
        }

        layout.remove();
        this.layoutInstances.delete(layoutId);

        if (this.currentLayoutId === layoutId) {
            this.currentLayoutId = null;
        }

        return { success: true, message: 'Successfully unmounted' };
    }

    isMounted(layoutId: string): boolean {
        return this.layoutInstances.has(layoutId);
    }

    getCurrentLayout(): string | null {
        return this.currentLayoutId;
    }

    private isDomainAllowed(allowedDomains: string[]): boolean {
        const currentDomain = window.location.hostname;
        return allowedDomains.some(domain =>
            domain === '*' ||
            currentDomain === domain ||
            (domain.startsWith('*') && currentDomain.endsWith(domain.substring(1)))
        );
    }

    private handleMount = (container: HTMLElement, config: LayoutConfig) => {
        const app = document.createElement('div');
        app.id = config.mountPoint;

        // Apply positioning and sizing
        const { position, size } = config;
        app.style.cssText = `
      position: fixed;
      ${position.top !== undefined ? `top: ${position.top}px;` : ''}
      ${position.right !== undefined ? `right: ${position.right}px;` : ''}
      ${position.bottom !== undefined ? `bottom: ${position.bottom}px;` : ''}
      ${position.left !== undefined ? `left: ${position.left}px;` : ''}
      z-index: 999999;
      ${size?.width ? `width: ${size.width}px;` : ''}
      ${size?.height ? `height: ${size.height}px;` : ''}
    `;

        container.appendChild(app);
        const root = ReactDOM.createRoot(app);
        // root.render(<config.component />);
        root.render(React.createElement(config.component));
        return root;
    };

    private handleRemove = (root: ReactDOM.Root | undefined, layoutId: string) => {
        root?.unmount();
        this.layoutInstances.delete(layoutId);
        console.log(`Layout ${layoutId} unmounted from Shadow DOM`);
    };
}