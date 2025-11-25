export class Toolbar {
    constructor(canvas) {
        this.canvas = canvas;
        this.element = null;
        this.render();
    }

    render() {
        this.element = document.createElement('div');
        this.element.id = 'toolbar-ui';
        this.element.className = 'fixed left-4 top-20 flex flex-col gap-1 glass-panel p-1.5 rounded-lg z-40 shadow-xl transition-transform';

        // Prevent event propagation to canvas
        this.element.addEventListener('mousedown', e => e.stopPropagation());
        this.element.addEventListener('pointerdown', e => e.stopPropagation());
        this.element.addEventListener('wheel', e => e.stopPropagation());

        this.element.innerHTML = `
            ${this.btn('select', 'fa-arrow-pointer', 'Выбор (V)')}
            ${this.btn('pan', 'fa-hand', 'Панорама (Space)')}
            <hr class="border-glassBorder my-1">
            ${this.btn('connector', 'fa-arrow-right', 'Стрелка / Связь')}
            ${this.btn('sticky', 'fa-note-sticky', 'Стикер', '#fbbf24')}
            ${this.btn('text', 'fa-font', 'Текст')}
            ${this.btn('shape-rect', 'fa-square', 'Фигура')}
            ${this.btn('pen', 'fa-pen', 'Перо')}
            ${this.btn('highlighter', 'fa-highlighter', 'Маркер')}
            <hr class="border-glassBorder my-1">
            ${this.btn('frame', 'fa-crop-simple', 'Фрейм')}
            ${this.btn('mindmap', 'fa-sitemap', 'Mind Map')}
            ${this.btn('kanban', 'fa-columns', 'Канбан')}
            ${this.btn('table', 'fa-table', 'Таблица')}
            ${this.btn('image', 'fa-image', 'Картинка')}
        `;

        document.body.appendChild(this.element);

        // Bind events
        this.element.querySelectorAll('button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const tool = btn.id.replace('tool-', '');
                this.canvas.setTool(tool);
                this.updateActiveState(tool);
            });
        });

        this.updateActiveState('select');
    }

    btn(tool, icon, title, color) {
        return `
            <button id="tool-${tool}" class="p-2 rounded hover:bg-accent/10 text-textSec transition" title="${title}" ${color ? `style="color:${color}"` : ''}>
                <i class="fa-solid ${icon}"></i>
            </button>
        `;
    }

    updateActiveState(activeTool) {
        this.element.querySelectorAll('button').forEach(btn => {
            const tool = btn.id.replace('tool-', '');
            if (tool === activeTool) {
                btn.classList.add('bg-accent', 'text-white');
                btn.classList.remove('text-textSec', 'hover:bg-accent/10');
            } else {
                btn.classList.remove('bg-accent', 'text-white');
                btn.classList.add('text-textSec', 'hover:bg-accent/10');
            }
        });
    }
}
