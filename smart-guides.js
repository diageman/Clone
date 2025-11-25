// Smart Guides - Alignment helpers
export class SmartGuides {
    constructor(canvas) {
        this.canvas = canvas;
        this.guides = { vertical: [], horizontal: [] };
        this.snapThreshold = 5;
    }

    calculate(selectedElements, allElements) {
        this.guides = { vertical: [], horizontal: [] };

        if (selectedElements.length === 0) return;

        const selected = selectedElements.map(id =>
            this.canvas.state.elements.find(e => e.id === id)
        ).filter(Boolean);

        const others = allElements.filter(el =>
            !selectedElements.includes(el.id) &&
            el.type !== 'connector' &&
            el.type !== 'pen' &&
            el.type !== 'highlighter'
        );

        selected.forEach(sel => {
            const selCenter = {
                x: sel.x + sel.w / 2,
                y: sel.y + sel.h / 2
            };

            others.forEach(other => {
                const otherCenter = {
                    x: other.x + other.w / 2,
                    y: other.y + other.h / 2
                };

                // Vertical alignment (same X)
                if (Math.abs(selCenter.x - otherCenter.x) < this.snapThreshold) {
                    this.guides.vertical.push({
                        x: otherCenter.x,
                        y1: Math.min(sel.y, other.y),
                        y2: Math.max(sel.y + sel.h, other.y + other.h)
                    });
                }

                // Left edge alignment
                if (Math.abs(sel.x - other.x) < this.snapThreshold) {
                    this.guides.vertical.push({
                        x: other.x,
                        y1: Math.min(sel.y, other.y),
                        y2: Math.max(sel.y + sel.h, other.y + other.h)
                    });
                }

                // Right edge alignment
                if (Math.abs((sel.x + sel.w) - (other.x + other.w)) < this.snapThreshold) {
                    this.guides.vertical.push({
                        x: other.x + other.w,
                        y1: Math.min(sel.y, other.y),
                        y2: Math.max(sel.y + sel.h, other.y + other.h)
                    });
                }

                // Horizontal alignment (same Y)
                if (Math.abs(selCenter.y - otherCenter.y) < this.snapThreshold) {
                    this.guides.horizontal.push({
                        y: otherCenter.y,
                        x1: Math.min(sel.x, other.x),
                        x2: Math.max(sel.x + sel.w, other.x + other.w)
                    });
                }

                // Top edge alignment
                if (Math.abs(sel.y - other.y) < this.snapThreshold) {
                    this.guides.horizontal.push({
                        y: other.y,
                        x1: Math.min(sel.x, other.x),
                        x2: Math.max(sel.x + sel.w, other.x + other.w)
                    });
                }

                // Bottom edge alignment
                if (Math.abs((sel.y + sel.h) - (other.y + other.h)) < this.snapThreshold) {
                    this.guides.horizontal.push({
                        y: other.y + other.h,
                        x1: Math.min(sel.x, other.x),
                        x2: Math.max(sel.x + sel.w, other.x + other.w)
                    });
                }
            });
        });
    }

    render(svgElement) {
        let guidesHtml = '';

        this.guides.vertical.forEach(guide => {
            guidesHtml += `<line x1="${guide.x}" y1="${guide.y1}" x2="${guide.x}" y2="${guide.y2}" 
                stroke="#3b82f6" stroke-width="1" stroke-dasharray="3,3" opacity="0.6" />`;
        });

        this.guides.horizontal.forEach(guide => {
            guidesHtml += `<line x1="${guide.x1}" y1="${guide.y}" x2="${guide.x2}" y2="${guide.y}" 
                stroke="#3b82f6" stroke-width="1" stroke-dasharray="3,3" opacity="0.6" />`;
        });

        return guidesHtml;
    }

    clear() {
        this.guides = { vertical: [], horizontal: [] };
    }
}
