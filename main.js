/**
 * Main entry point for Miro Clone
 */

import { CanvasEngine } from './core/canvas.js';
import { themeManager } from './core/theme.js';
import { store } from './core/store.js';
import { Toolbar } from './ui/toolbar.js';
import { TopBar } from './ui/topbar.js';
import { Inspector } from './ui/inspector.js';
import { ContextMenu } from './ui/context-menu.js';
import { Minimap } from './ui/minimap.js';
import { SmartGuides } from './ui/smart-guides.js';

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Miro Clone - Modular Edition');

    // Remove loading overlay
    const loader = document.getElementById('loading-overlay');
    if (loader) {
        loader.style.opacity = '0';
        setTimeout(() => loader.remove(), 500);
    }

    // Initialize store
    store.init(themeManager);

    // Initialize theme
    const theme = store.data.settings?.theme || 'light';
    themeManager.apply(theme);

    // Get container
    const app = document.getElementById('app');
    if (!app) {
        console.error('App container not found');
        return;
    }

    // Initialize canvas
    const canvas = new CanvasEngine(app);

    // Initialize UI
    const toolbar = new Toolbar(canvas);
    const topbar = new TopBar(canvas);
    const inspector = new Inspector(canvas);
    const contextMenu = new ContextMenu(canvas);
    const minimap = new Minimap(canvas);
    const smartGuides = new SmartGuides(canvas);

    // Link UI to Canvas
    canvas.toolbar = toolbar;
    canvas.inspector = inspector;
    canvas.contextMenu = contextMenu;
    canvas.minimap = minimap;
    canvas.smartGuides = smartGuides;

    // Initialize specific UI components
    minimap.create();
    minimap.render(); // Initial render

    // Add demo elements if empty
    if (canvas.state.elements.length === 0) {
        canvas.addElement({
            type: 'sticky',
            x: 100,
            y: 100,
            w: 200,
            h: 200,
            bg: '#fef3c7',
            text: '🎉 Модульная версия!\n\n✨ Зум: просто колесико мыши\n🔄 Shift + колесико: горизонтальный скролл\n🎯 Ctrl/ПКМ + драг: панорама'
        });

        canvas.addElement({
            type: 'sticky',
            x: 350,
            y: 100,
            w: 200,
            h: 150,
            bg: '#dbeafe',
            text: 'Горячие клавиши:\n\nV - Выбор\nH - Панорама\nCtrl+Z - Отменить'
        });

        canvas.addElement({
            type: 'sticky',
            x: 100,
            y: 350,
            w: 450,
            h: 100,
            bg: '#dcfce7',
            text: 'Попробуй покрутить колесико мыши для зума! Теперь это работает как в Figma/Miro 🚀'
        });
    }

    // Make canvas globally available for debugging
    window.canvas = canvas;

    console.log('✅ Canvas initialized');
});
