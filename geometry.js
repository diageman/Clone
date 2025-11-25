// Geometry and Math Utilities

export const distance = (p1, p2) => {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    return Math.sqrt(dx * dx + dy * dy);
};

export const midpoint = (p1, p2) => ({
    x: (p1.x + p2.x) / 2,
    y: (p1.y + p2.y) / 2
});

export const snapToGrid = (value, gridSize = 24) => {
    return Math.round(value / gridSize) * gridSize;
};

export const pointToPoint = (point, gridSize = 24) => ({
    x: snapToGrid(point.x, gridSize),
    y: snapToGrid(point.y, gridSize)
});

export const rectIntersects = (rect1, rect2) => {
    return !(rect1.x + rect1.w < rect2.x ||
        rect2.x + rect2.w < rect1.x ||
        rect1.y + rect1.h < rect2.y ||
        rect2.y + rect2.h < rect1.y);
};

export const pointInRect = (point, rect) => {
    return point.x >= rect.x &&
        point.x <= rect.x + rect.w &&
        point.y >= rect.y &&
        point.y <= rect.y + rect.h;
};

// Get edge point for connector
export const getEdgePoint = (center, target, box) => {
    if (!box.w || !box.h) return center;
    const dx = target.x - center.x;
    const dy = target.y - center.y;
    if (dx === 0 && dy === 0) return center;

    const angle = Math.atan2(dy, dx);
    const w = box.w / 2 + 5;
    const h = box.h / 2 + 5;

    let dEdge = (dx > 0 ? w : -w) / Math.cos(angle);
    let dTop = (dy > 0 ? h : -h) / Math.sin(angle);
    let d = Math.min(Math.abs(dEdge), Math.abs(dTop));

    return {
        x: center.x + Math.cos(angle) * d,
        y: center.y + Math.sin(angle) * d
    };
};
