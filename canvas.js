/**
 * Canvas Engine - Core canvas functionality with fixed zoom
 */

import { generateId } from '../utils/helpers.js';
import { distance } from '../utils/geometry.js';

export class CanvasEngine {
    constructor(container) {
        this.container = container;
        this.state = {
            elements: [],
            camera: { x: 0, y: 0, zoom: 1 },
            selection: [],
            tool: 'select',
            isDragging: false,
            isPanning: false,
            dragStart: null,
            history: [],
            historyIndex: -1
        };

        this.refs = {};
        this.init();
    }

    init() {
        this.renderUI();
        this.attachListeners();
        this.render();
    }

    renderUI() {
        this.container.innerHTML = `
            <div id="canvas-container" class="fixed inset-0 grid-bg" style="background: var(--bg-main);">
                <div id="world" style="transform-origin: 0 0;"></div>
                <svg id="svg-layer" style="position: absolute; inset: 0; pointer-events: none; overflow: visible;">
                    <defs>
                        <marker id="arrow-end" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
                            <path d="M0,0 L0,6 L9,3 z" fill="var(--accent)" />
                        </marker>
                    </defs>
                </svg>
            </div>
        `;

        this.refs.container = document.getElementById('canvas-container');
        this.refs.world = document.getElementById('world');
        this.refs.svg = document.getElementById('svg-layer');
    }

    attachListeners() {
        const c = this.refs.container;

        // ✨ ИСПРАВЛЕННЫЙ ЗУМ: Простое колесико для зума!
        c.addEventListener('wheel', (e) => {
            e.preventDefault();

            if (e.shiftKey) {
                // Shift + колесо = горизонтальный скролл
                const deltaY = (e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY);
                this.state.camera.x -= deltaY;
                this.render();
            } else {
                // Обычное колесо = ЗУУМ! (как в Figma/Miro)
                const delta = -e.deltaY * 0.005;
                this.zoom(Math.exp(delta), e.clientX, e.clientY);
            }
        }, { passive: false });

        // Pointer events for drag & pan
        c.addEventListener('pointerdown', (e) => this.handlePointerDown(e));
        c.addEventListener('pointermove', (e) => this.handlePointerMove(e));
        c.addEventListener('pointerup', (e) => this.handlePointerUp(e));
        c.addEventListener('pointercancel', (e) => this.handlePointerUp(e));

        // Context Menu
        c.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            if (this.contextMenu) {
                const target = e.target.closest('.canvas-obj');
                const targetId = target ? target.dataset.id : null;

                if (targetId) {
                    if (!this.state.selection.includes(targetId)) {
                        this.state.selection = [targetId];
                        this.render();
                    }

                    this.contextMenu.show(e.clientX, e.clientY, [
                        { label: 'Копировать', icon: 'fa-copy', shortcut: 'Ctrl+C', action: () => console.log('Copy') },
                        { label: 'Дублировать', icon: 'fa-clone', shortcut: 'Ctrl+D', action: () => console.log('Duplicate') },
                        'separator',
                        { label: 'На передний план', icon: 'fa-arrow-up', action: () => console.log('Bring to front') },
                        { label: 'На задний план', icon: 'fa-arrow-down', action: () => console.log('Send to back') },
                        'separator',
                        { label: 'Удалить', icon: 'fa-trash', danger: true, shortcut: 'Del', action: () => this.deleteSelected() }
                    ]);
                } else {
                    this.contextMenu.show(e.clientX, e.clientY, [
                        { label: 'Вставить', icon: 'fa-paste', shortcut: 'Ctrl+V', action: () => console.log('Paste') },
                        'separator',
                        { label: 'Сбросить зум', icon: 'fa-magnifying-glass', action: () => { this.state.camera = { x: 0, y: 0, zoom: 1 }; this.render(); } }
                    ]);
                }
            }
        });

        // Keyboard shortcuts
        window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    }

    // ... (zoom method remains same)

    handlePointerMove(e) {
        if (this.state.isPanning && this.state.dragStart) {
            const dx = e.clientX - this.state.dragStart.x;
            const dy = e.clientY - this.state.dragStart.y;

            this.state.camera.x += dx;
            this.state.camera.y += dy;

            this.state.dragStart = { x: e.clientX, y: e.clientY };
            this.render();
            return;
        }

        if (this.state.isDragging && this.state.dragStart) {
            const pos = this.screenToWorld(e.clientX, e.clientY);
            const dx = pos.x - this.state.dragStart.x;
            const dy = pos.y - this.state.dragStart.y;

            this.state.elements.forEach(el => {
                if (this.state.selection.includes(el.id)) {
                    el.x += dx;
                    el.y += dy;
                }
            });

            // Smart Guides
            if (this.smartGuides && this.state.selection.length > 0) {
                this.smartGuides.calculate(this.state.selection, this.state.elements);
            }

            this.state.dragStart = { x: pos.x, y: pos.y };
            this.render();
        }
    }

    handlePointerUp(e) {
        if (this.state.isPanning) {
            this.state.isPanning = false;
            this.state.dragStart = null;
            this.refs.container.style.cursor = this.state.tool === 'pan' ? 'grab' : 'default';
        }
        if (this.state.isDragging) {
            this.state.isDragging = false;
            this.state.dragStart = null;
            if (this.smartGuides) this.smartGuides.clear();
            this.saveToHistory();
            this.render();
        }
    }

    // ... (other methods)

    render() {
        const { x, y, zoom } = this.state.camera;
        this.refs.world.style.transform = `translate(${x}px, ${y}px) scale(${zoom})`;
        this.refs.world.style.backgroundPosition = `${x}px ${y}px`;
        this.refs.world.style.backgroundSize = `${24 * zoom}px ${24 * zoom}px`;

        // Clear world
        this.refs.world.innerHTML = '';

        // Render elements
        this.state.elements.forEach(el => {
            const div = document.createElement('div');
            div.className = 'canvas-obj';
            if (this.state.selection.includes(el.id)) {
                div.classList.add('selected-ring');
            }

            div.style.cssText = `
                left: ${el.x}px;
                top: ${el.y}px;
                width: ${el.w}px;
                height: ${el.h}px;
            `;
            div.dataset.id = el.id;

            if (el.type === 'sticky') {
                div.className += ' sticky-note';
                div.style.background = el.bg || '#fbbf24';
                div.innerHTML = `<div class="editable-text p-3" contenteditable="true">${el.text || ''}</div>`;
            } else if (el.type === 'text') {
                div.style.fontSize = (el.fs || 16) + 'px';
                div.style.color = el.color || '#000';
                div.innerHTML = `<div class="editable-text" contenteditable="true">${el.text || 'Text'}</div>`;
            } else if (el.type === 'shape-rect') {
                div.style.background = el.bg || '#e5e7eb';
                div.style.borderRadius = '8px';
                div.style.border = '1px solid #d1d5db';
                div.innerHTML = `<div class="flex items-center justify-center h-full editable-text text-sm p-2 text-center" contenteditable="true">${el.text || ''}</div>`;
            }

            this.refs.world.appendChild(div);
        });

        // Render Smart Guides
        if (this.smartGuides) {
            const guidesHtml = this.smartGuides.render();
            // We need to append this to SVG layer or create a new layer
            // For now, let's append to world but it needs to be SVG
            // Actually, let's use the existing SVG layer
            if (this.refs.svg) {
                this.refs.svg.innerHTML += guidesHtml;
            }
        }

        // Update Minimap
        if (this.minimap) {
            this.minimap.render();
        }
    }

    getElementsBounds() {
        if (this.state.elements.length === 0) return { minX: 0, maxX: 0, minY: 0, maxY: 0 };
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        this.state.elements.forEach(el => {
            minX = Math.min(minX, el.x);
            maxX = Math.max(maxX, el.x + el.w);
            minY = Math.min(minY, el.y);
            maxY = Math.max(maxY, el.y + el.h);
        });
        return { minX, maxX, minY, maxY };
    }


    zoom(factor, clientX, clientY) {
        const oldZoom = this.state.camera.zoom;
        const newZoom = Math.max(0.1, Math.min(10, oldZoom * factor));

        // Zoom towards mouse cursor
        const rect = this.refs.container.getBoundingClientRect();
        const mouseX = clientX - rect.left;
        const mouseY = clientY - rect.top;

        const worldX = (mouseX - this.state.camera.x) / oldZoom;
        const worldY = (mouseY - this.state.camera.y) / oldZoom;

        this.state.camera.x = mouseX - worldX * newZoom;
        this.state.camera.y = mouseY - worldY * newZoom;
        this.state.camera.zoom = newZoom;

        this.render();
    }

    setTool(tool) {
        this.state.tool = tool;
        this.refs.container.style.cursor = tool === 'pan' ? 'grab' : 'default';

        // Update toolbar UI if it exists
        if (this.toolbar) {
            this.toolbar.updateActiveState(tool);
        }
    }

    updateElement(id, updates) {
        const el = this.state.elements.find(e => e.id === id);
        if (el) {
            Object.assign(el, updates);
            this.saveToHistory();
            this.render();
            // Update inspector if needed
            if (this.inspector) {
                this.inspector.update(this.state.selection);
            }
        }
    }

    deleteSelected() {
        this.state.elements = this.state.elements.filter(e => !this.state.selection.includes(e.id));
        this.state.selection = [];
        this.saveToHistory();
        this.render();
        if (this.inspector) this.inspector.update([]);
    }

    exportBoard(format) {
        alert('Экспорт в ' + format + ' будет доступен после подключения html2canvas');
    }

    handlePointerDown(e) {
        // Check if clicking on UI
        if (e.target.closest('.glass-panel')) return;

        if (e.button === 1 || (e.button === 0 && e.ctrlKey)) {
            // Middle mouse or Ctrl+click = pan
            this.state.isPanning = true;
            this.state.dragStart = { x: e.clientX, y: e.clientY };
            this.refs.container.style.cursor = 'grabbing';
            e.preventDefault();
            return;
        }

        if (this.state.tool === 'pan') {
            this.state.isPanning = true;
            this.state.dragStart = { x: e.clientX, y: e.clientY };
            this.refs.container.style.cursor = 'grabbing';
            return;
        }

        // Handle object selection
        const pos = this.screenToWorld(e.clientX, e.clientY);
        const target = e.target.closest('.canvas-obj');
        const targetId = target ? target.dataset.id : null;

        if (this.state.tool === 'select') {
            if (targetId) {
                if (e.shiftKey) {
                    if (this.state.selection.includes(targetId)) {
                        this.state.selection = this.state.selection.filter(x => x !== targetId);
                    } else {
                        this.state.selection.push(targetId);
                    }
                } else if (!this.state.selection.includes(targetId)) {
                    this.state.selection = [targetId];
                }

                this.state.isDragging = true;
                this.state.dragStart = { x: pos.x, y: pos.y }; // Use world coordinates for dragging

                // Update inspector
                if (this.inspector) this.inspector.update(this.state.selection);
                this.render();
            } else {
                this.state.selection = [];
                if (this.inspector) this.inspector.update([]);
                this.render();
            }
        } else {
            // Create object
            this.createElement(pos.x, pos.y);
        }
    }

    handlePointerMove(e) {
        if (this.state.isPanning && this.state.dragStart) {
            const dx = e.clientX - this.state.dragStart.x;
            const dy = e.clientY - this.state.dragStart.y;

            this.state.camera.x += dx;
            this.state.camera.y += dy;

            this.state.dragStart = { x: e.clientX, y: e.clientY };
            this.render();
            return;
        }

        if (this.state.isDragging && this.state.dragStart) {
            const pos = this.screenToWorld(e.clientX, e.clientY);
            const dx = pos.x - this.state.dragStart.x;
            const dy = pos.y - this.state.dragStart.y;

            this.state.elements.forEach(el => {
                if (this.state.selection.includes(el.id)) {
                    el.x += dx;
                    el.y += dy;
                }
            });

            this.state.dragStart = { x: pos.x, y: pos.y };
            this.render();
        }
    }

    handlePointerUp(e) {
        if (this.state.isPanning) {
            this.state.isPanning = false;
            this.state.dragStart = null;
            this.refs.container.style.cursor = this.state.tool === 'pan' ? 'grab' : 'default';
        }
        if (this.state.isDragging) {
            this.state.isDragging = false;
            this.state.dragStart = null;
            this.saveToHistory();
        }
    }

    screenToWorld(x, y) {
        const rect = this.refs.container.getBoundingClientRect();
        return {
            x: (x - rect.left - this.state.camera.x) / this.state.camera.zoom,
            y: (y - rect.top - this.state.camera.y) / this.state.camera.zoom
        };
    }

    createElement(x, y) {
        const type = this.state.tool;
        let el = null;

        if (type === 'sticky') {
            el = { type, x: x - 100, y: y - 100, w: 200, h: 200, bg: '#fef3c7', text: '' };
        } else if (type === 'text') {
            el = { type, x, y, w: 200, h: 50, text: 'Text', fs: 16, color: '#000' };
        } else if (type === 'shape-rect') {
            el = { type, x: x - 50, y: y - 50, w: 100, h: 100, bg: '#e5e7eb', text: '' };
        }

        if (el) {
            this.addElement(el);
            this.setTool('select');
        }
    }

    handleKeyDown(e) {
        // V = Select tool
        if (e.key === 'v' || e.key === 'V') {
            this.setTool('select');
        }
        // H = Pan tool
        if (e.key === 'h' || e.key === 'H') {
            this.setTool('pan');
        }
        // Space = Temporary pan
        if (e.code === 'Space' && !this.state.isPanning) {
            this.setTool('pan');
        }
        // Undo/Redo
        if (e.ctrlKey && e.key === 'z') {
            e.preventDefault();
            this.undo();
        }
        if (e.ctrlKey && e.key === 'y') {
            e.preventDefault();
            this.redo();
        }
        // Delete
        if (e.key === 'Delete' || e.key === 'Backspace') {
            if (this.state.selection.length > 0) {
                this.deleteSelected();
            }
        }
    }

    setTool(tool) {
        this.state.tool = tool;
        this.refs.container.style.cursor = tool === 'pan' ? 'grab' : 'default';
        if (this.toolbar) this.toolbar.updateActiveState(tool);
    }

    addElement(element) {
        element.id = element.id || generateId();
        this.state.elements.push(element);
        this.saveToHistory();
        this.render();
    }

    saveToHistory() {
        this.state.history = this.state.history.slice(0, this.state.historyIndex + 1);
        this.state.history.push(JSON.parse(JSON.stringify(this.state.elements)));
        this.state.historyIndex++;
    }

    undo() {
        if (this.state.historyIndex > 0) {
            this.state.historyIndex--;
            this.state.elements = JSON.parse(JSON.stringify(this.state.history[this.state.historyIndex]));
            this.render();
        }
    }

    redo() {
        if (this.state.historyIndex < this.state.history.length - 1) {
            this.state.historyIndex++;
            this.state.elements = JSON.parse(JSON.stringify(this.state.history[this.state.historyIndex]));
            this.render();
        }
    }

    render() {
        const { x, y, zoom } = this.state.camera;
        this.refs.world.style.transform = `translate(${x}px, ${y}px) scale(${zoom})`;
        this.refs.world.style.backgroundPosition = `${x}px ${y}px`;
        this.refs.world.style.backgroundSize = `${24 * zoom}px ${24 * zoom}px`;

        // Clear world
        this.refs.world.innerHTML = '';

        // Render elements
        this.state.elements.forEach(el => {
            const div = document.createElement('div');
            div.className = 'canvas-obj';
            if (this.state.selection.includes(el.id)) {
                div.classList.add('selected-ring');
            }

            div.style.cssText = `
                left: ${el.x}px;
                top: ${el.y}px;
                width: ${el.w}px;
                height: ${el.h}px;
            `;
            div.dataset.id = el.id;

            if (el.type === 'sticky') {
                div.className += ' sticky-note';
                div.style.background = el.bg || '#fbbf24';
                div.innerHTML = `<div class="editable-text p-3" contenteditable="true">${el.text || ''}</div>`;
            } else if (el.type === 'text') {
                div.style.fontSize = (el.fs || 16) + 'px';
                div.style.color = el.color || '#000';
                div.innerHTML = `<div class="editable-text" contenteditable="true">${el.text || 'Text'}</div>`;
            } else if (el.type === 'shape-rect') {
                div.style.background = el.bg || '#e5e7eb';
                div.style.borderRadius = '8px';
                div.style.border = '1px solid #d1d5db';
                div.innerHTML = `<div class="flex items-center justify-center h-full editable-text text-sm p-2 text-center" contenteditable="true">${el.text || ''}</div>`;
            }

            this.refs.world.appendChild(div);
        });
    }
}
