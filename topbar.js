import { store } from '../core/store.js';

export class TopBar {
    constructor(canvas) {
        this.canvas = canvas;
        this.element = null;
        this.render();
    }

    render() {
        const boardName = store.data.boards[0]?.name || 'Untitled Board';

        this.element = document.createElement('div');
        this.element.id = 'top-ui';
        this.element.className = 'fixed top-0 left-0 right-0 h-14 glass-panel border-b border-glassBorder flex justify-between items-center px-4 z-40 transition-transform';

        this.element.innerHTML = `
            <div class="flex items-center gap-3">
                <button class="p-2 hover:bg-black/5 rounded"><i class="fa-solid fa-chevron-left"></i></button>
                <div><h1 class="font-bold text-sm">${boardName}</h1></div>
            </div>
            <div class="flex items-center gap-2">
                 <div id="timer-display" class="hidden font-mono bg-black/10 px-2 py-1 rounded">00:00</div>
                 <button id="btn-timer" class="p-2 hover:bg-accent/10 rounded" title="Таймер"><i class="fa-solid fa-stopwatch"></i></button>
                 <button id="btn-vote" class="p-2 hover:bg-accent/10 rounded" title="Голосование"><i class="fa-solid fa-check-to-slot"></i></button>
                 <div class="h-6 w-px bg-gray-300 mx-1"></div>
                 <button id="btn-export-png" class="text-xs bg-black/5 px-2 py-1 rounded hover:bg-black/10">PNG</button>
                 <button id="btn-export-pdf" class="text-xs bg-black/5 px-2 py-1 rounded hover:bg-black/10">PDF</button>
            </div>
        `;

        document.body.appendChild(this.element);

        // Bind events
        this.element.querySelector('#btn-export-png').addEventListener('click', () => this.canvas.exportBoard('png'));
        this.element.querySelector('#btn-export-pdf').addEventListener('click', () => this.canvas.exportBoard('pdf'));

        // Timer stub
        this.element.querySelector('#btn-timer').addEventListener('click', () => {
            alert('Таймер будет реализован в следующем обновлении');
        });
    }
}
