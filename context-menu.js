// Context Menu Component
import { escapeHtml } from '../utils/helpers.js';

export class ContextMenu {
    constructor(canvas) {
        this.canvas = canvas;
        this.menu = null;
    }

    show(x, y, items) {
        this.hide();

        this.menu = document.createElement('div');
        this.menu.className = 'context-menu glass-panel';
        this.menu.style.cssText = `
            position: fixed;
            left: ${x}px;
            top: ${y}px;
            z-index: 10000;
            min-width: 180px;
            padding: 4px;
            border-radius: 8px;
            box-shadow: 0 8px 32px rgba(0,0,0,0.2);
        `;

        items.forEach(item => {
            if (item === 'separator') {
                const separator = document.createElement('hr');
                separator.className = 'border-glassBorder my-1';
                this.menu.appendChild(separator);
                return;
            }

            const menuItem = document.createElement('button');
            menuItem.className = 'context-menu-item w-full text-left px-3 py-2 rounded hover:bg-accent/10 transition text-sm flex items-center gap-2';

            if (item.danger) {
                menuItem.classList.add('text-red-600', 'hover:bg-red-500/10');
            }

            menuItem.innerHTML = `
                ${item.icon ? `<i class="fa-solid ${item.icon} w-4"></i>` : ''}
                <span>${escapeHtml(item.label)}</span>
                ${item.shortcut ? `<span class="ml-auto text-xs text-textSec">${item.shortcut}</span>` : ''}
            `;

            menuItem.onclick = (e) => {
                e.stopPropagation();
                item.action();
                this.hide();
            };

            this.menu.appendChild(menuItem);
        });

        document.body.appendChild(this.menu);

        // Close on click outside
        setTimeout(() => {
            document.addEventListener('click', () => this.hide(), { once: true });
        }, 10);
    }

    hide() {
        if (this.menu) {
            this.menu.remove();
            this.menu = null;
        }
    }
}
