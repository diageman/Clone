// Store - Global State Management
import { generateId, timestamp } from '../utils/helpers.js';

const DB_KEY = 'miro_clone_v10_fixed';

const defaultData = {
    settings: { theme: 'light' },
    folders: [{ id: 'f1', name: 'Мои проекты', createdAt: timestamp() }],
    boards: [{
        id: 'b1',
        folderId: 'f1',
        name: 'Brainstorming',
        createdAt: timestamp(),
        theme: null,
        elements: [],
        camera: { x: 0, y: 0, zoom: 1 },
        versions: []
    }]
};

export class Store {
    constructor() {
        this.data = null;
    }

    init(ThemeManager) {
        const raw = localStorage.getItem(DB_KEY);
        this.data = raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(defaultData));
        this.ensureTemplate();
        ThemeManager.apply(this.data.settings.theme);
    }

    ensureTemplate() {
        const folderName = 'Регламент';
        const boardName = 'Регламент бизнес-тренера (основное)';

        let folder = this.data.folders.find(f => f.name === folderName);
        if (!folder) {
            folder = { id: generateId(), name: folderName, createdAt: timestamp() };
            this.data.folders.push(folder);
        }

        let board = this.data.boards.find(b => b.folderId === folder.id && b.name === boardName);
        if (!board) {
            const elements = [];
            elements.push({
                id: generateId(),
                type: 'frame',
                x: 0, y: 0, w: 850, h: 400,
                title: 'Обзор: 3 Блока',
                bg: 'rgba(243, 244, 246, 0.5)'
            });

            const s1 = generateId();
            elements.push({
                id: s1, type: 'sticky',
                x: 40, y: 80, w: 220, h: 220,
                bg: '#fef3c7', text: '1. Новички', rotation: -1
            });

            const s2 = generateId();
            elements.push({
                id: s2, type: 'sticky',
                x: 300, y: 80, w: 220, h: 220,
                bg: '#dcfce7', text: '2. Действующие', rotation: 1
            });

            const s3 = generateId();
            elements.push({
                id: s3, type: 'sticky',
                x: 560, y: 80, w: 220, h: 220,
                bg: '#dbeafe', text: '3. Методология', rotation: 0
            });

            elements.push({ id: generateId(), type: 'connector', startId: s1, endId: s2 });
            elements.push({ id: generateId(), type: 'connector', startId: s2, endId: s3 });

            board = {
                id: generateId(),
                folderId: folder.id,
                name: boardName,
                createdAt: timestamp(),
                elements: elements,
                camera: { x: 50, y: 50, zoom: 0.5 },
                versions: []
            };
            this.data.boards.push(board);
            this.save();
        }
    }

    save() {
        localStorage.setItem(DB_KEY, JSON.stringify(this.data));
    }

    // Folder operations
    addFolder(name) {
        this.data.folders.push({ id: generateId(), name, createdAt: timestamp() });
        this.save();
    }

    getFolder(id) {
        return this.data.folders.find(f => f.id === id);
    }

    updateFolder(id, name) {
        const folder = this.getFolder(id);
        if (folder) {
            folder.name = name;
            this.save();
        }
    }

    deleteFolder(id) {
        this.data.folders = this.data.folders.filter(f => f.id !== id);
        this.data.boards = this.data.boards.filter(b => b.folderId !== id);
        this.save();
    }

    // Board operations
    addBoard(folderId, name) {
        const id = generateId();
        this.data.boards.push({
            id,
            folderId,
            name,
            createdAt: timestamp(),
            elements: [],
            camera: { x: 0, y: 0, zoom: 1 },
            versions: []
        });
        this.save();
        return id;
    }

    getBoard(id) {
        return this.data.boards.find(b => b.id === id);
    }

    updateBoard(id, updates) {
        const board = this.getBoard(id);
        if (board) {
            Object.assign(board, updates);
            this.save();
        }
    }

    deleteBoard(id) {
        this.data.boards = this.data.boards.filter(b => b.id !== id);
        this.save();
    }

    getBoardsInFolder(folderId) {
        return this.data.boards.filter(b => b.folderId === folderId);
    }

    // Version control
    saveVersion(boardId) {
        const board = this.getBoard(boardId);
        if (board) {
            board.versions.push({
                id: generateId(),
                date: timestamp(),
                elements: JSON.parse(JSON.stringify(board.elements))
            });
            this.save();
            return true;
        }
        return false;
    }

    restoreVersion(boardId, versionId) {
        const board = this.getBoard(boardId);
        const version = board?.versions?.find(x => x.id === versionId);
        if (version) {
            board.elements = JSON.parse(JSON.stringify(version.elements));
            this.save();
            return true;
        }
        return false;
    }
}

// Create singleton instance
export const store = new Store();
