export class Inspector {
    constructor(canvas) {
        this.canvas = canvas;
        this.element = null;
        this.render();
    }

    render() {
        this.element = document.createElement('div');
        this.element.id = 'inspector';
        this.element.className = 'fixed right-4 top-20 w-60 glass-panel p-4 rounded-xl z-40 hidden fade-in';

        // Prevent event propagation
        this.element.addEventListener('mousedown', e => e.stopPropagation());
        this.element.addEventListener('pointerdown', e => e.stopPropagation());
        this.element.addEventListener('wheel', e => e.stopPropagation());

        document.body.appendChild(this.element);
    }

    update(selection) {
        if (!selection || selection.length === 0) {
            this.element.classList.add('hidden');
            return;
        }

        const el = this.canvas.state.elements.find(e => e.id === selection[0]);
        if (!el) return;

        this.element.classList.remove('hidden');

        const isText = el.type === 'text' || el.type === 'pen';
        const colors = ['#fef3c7', '#bfdbfe', '#dcfce7', '#fbcfe8', '#e5e7eb', 'transparent', '#000000', '#ef4444', '#3b82f6', '#10b981'];

        let html = `
            <div class="font-bold mb-2 text-sm border-b pb-1">${el.type.toUpperCase()}</div>
            <div class="mb-3">
                <label class="text-xs text-textSec block mb-1">Цвет</label>
                <div class="flex flex-wrap gap-1">
                    ${colors.map(c => `
                        <button class="w-6 h-6 rounded-full border border-black/10 hover:scale-110 transition" 
                            style="background:${c}" 
                            onclick="window.canvas.updateElement('${el.id}', { ${isText ? 'color' : 'bg'}: '${c}' })">
                        </button>
                    `).join('')}
                </div>
            </div>
            <div class="mb-3">
                <button class="w-full bg-red-50 text-red-500 p-2 rounded hover:bg-red-100 text-sm" 
                    onclick="window.canvas.deleteSelected()">
                    <i class="fa-solid fa-trash"></i> Удалить
                </button>
            </div>
        `;

        this.element.innerHTML = html;
    }
}
