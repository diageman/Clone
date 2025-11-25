// Minimap Component
export class Minimap {
    constructor(canvas) {
        this.canvas = canvas;
        this.container = null;
        this.enabled = true;
    }

    create() {
        this.container = document.createElement('div');
        this.container.id = 'minimap';
        this.container.className = 'fixed bottom-20 right-4 w-48 h-32 glass-panel rounded-xl overflow-hidden z-40 border-2 border-glassBorder';
        this.container.style.cssText = `cursor: pointer;`;

        this.minimapCanvas = document.createElement('canvas');
        this.minimapCanvas.width = 192;
        this.minimapCanvas.height = 128;
        this.minimapCanvas.className = 'w-full h-full';

        this.container.appendChild(this.minimapCanvas);
        document.body.appendChild(this.container);

        // Click to navigate
        this.container.onclick = (e) => {
            const rect = this.container.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;

            // Calculate bounds
            const bounds = this.canvas.getElementsBounds();
            const targetX = bounds.minX + (bounds.maxX - bounds.minX) * x;
            const targetY = bounds.minY + (bounds.maxY - bounds.minY) * y;

            // Center camera on clicked point
            this.canvas.state.camera.x = -targetX * this.canvas.state.camera.zoom + window.innerWidth / 2;
            this.canvas.state.camera.y = -targetY * this.canvas.state.camera.zoom + window.innerHeight / 2;
            this.canvas.renderCanvas();
        };
    }

    render() {
        if (!this.container || !this.enabled) return;

        const ctx = this.minimapCanvas.getContext('2d');
        ctx.clearRect(0, 0, 192, 128);

        const bounds = this.canvas.getElementsBounds();
        const padding = 20;
        const width = Math.max(bounds.maxX - bounds.minX + padding * 2, 100);
        const height = Math.max(bounds.maxY - bounds.minY + padding * 2, 100);

        const scale = Math.min(192 / width, 128 / height);

        // Draw elements
        this.canvas.state.elements.forEach(el => {
            if (el.type === 'connector' || el.type === 'pen' || el.type === 'highlighter') return;

            const x = (el.x - bounds.minX + padding) * scale;
            const y = (el.y - bounds.minY + padding) * scale;
            const w = el.w * scale;
            const h = el.h * scale;

            ctx.fillStyle = el.bg || '#e5e7eb';
            ctx.strokeStyle = this.canvas.state.selection.includes(el.id) ? '#3b82f6' : '#9ca3af';
            ctx.lineWidth = this.canvas.state.selection.includes(el.id) ? 2 : 1;
            ctx.fillRect(x, y, w, h);
            ctx.strokeRect(x, y, w, h);
        });

        // Draw viewport rectangle
        const viewportW = window.innerWidth / this.canvas.state.camera.zoom;
        const viewportH = window.innerHeight / this.canvas.state.camera.zoom;
        const viewportX = (-this.canvas.state.camera.x / this.canvas.state.camera.zoom - bounds.minX + padding) * scale;
        const viewportY = (-this.canvas.state.camera.y / this.canvas.state.camera.zoom - bounds.minY + padding) * scale;

        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        ctx.strokeRect(viewportX, viewportY, viewportW * scale, viewportH * scale);
    }

    toggle() {
        this.enabled = !this.enabled;
        if (this.container) {
            this.container.style.display = this.enabled ? 'block' : 'none';
        }
    }

    destroy() {
        if (this.container) {
            this.container.remove();
            this.container = null;
        }
    }
}
