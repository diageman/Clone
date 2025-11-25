// Theme Manager
import { store } from './store.js';

export class ThemeManager {
    apply(theme) {
        document.body.setAttribute('data-theme', theme);
    }

    toggle() {
        const current = document.body.getAttribute('data-theme');
        const next = current === 'light' ? 'dark' : 'light';
        store.data.settings.theme = next;
        store.save();
        this.apply(next);
    }
}

export const themeManager = new ThemeManager();
