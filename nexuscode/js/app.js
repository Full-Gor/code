// ============================================
// APP.JS - Point d'entree principal
// ============================================

import * as FileSystem from './fileSystem.js';
import * as Editor from './editor.js';
import * as Tabs from './tabs.js';
import * as Preview from './preview.js';
import * as GitHub from './github.js';
import * as Storage from './storage.js';
import * as UI from './ui.js';
import * as Shortcuts from './shortcuts.js';
import * as Snippets from './snippets.js';
import { getFileIcon } from './utils.js';

let currentFontSize = 14;

// ============ INITIALISATION ============

document.addEventListener('DOMContentLoaded', init);

async function init() {
    console.log('🚀 NexusCode Editor initializing...');

    // Charger le theme
    UI.loadTheme();

    // Initialiser les menus
    UI.initMenus();

    // Initialiser les sections sidebar
    UI.initSidebarSections();

    // Initialiser le systeme de fichiers
    FileSystem.initFileSystem();

    // Initialiser l'editeur
    Editor.initEditor();

    // Callback quand l'editeur change
    Editor.onChange((file) => {
        Tabs.markModified(file);
        if (Preview.isOpen()) {
            Preview.debouncedRefresh();
        }
    });

    // Initialiser les onglets
    Tabs.initTabs();

    // Initialiser GitHub
    GitHub.init();

    // Initialiser les snippets
    Snippets.init();

    // Initialiser le listener drag & drop preview
    Preview.initDragDropListener();

    // Rendre l'arborescence
    renderFileTree();

    // Initialiser les raccourcis clavier
    Shortcuts.init({
        save: saveCurrentFile,
        saveAs: saveAs,
        newFile: createNewFile,
        newFolder: createNewFolder,
        openFile: () => document.getElementById('fileInput').click(),
        zoomIn: () => setFontSize(currentFontSize + 2),
        zoomOut: () => setFontSize(currentFontSize - 2),
        zoomReset: () => setFontSize(14)
    });

    // Event listeners
    setupEventListeners();

    // Mettre a jour le statut
    updateStatus();

    console.log('✅ NexusCode Editor ready!');
}

// ============ EVENT LISTENERS ============

function setupEventListeners() {
    // Boutons sidebar
    document.getElementById('btnNewFile')?.addEventListener('click', createNewFile);
    document.getElementById('btnNewFolder')?.addEventListener('click', createNewFolder);
    document.getElementById('btnRefresh')?.addEventListener('click', renderFileTree);
    document.getElementById('btnOpenFolder')?.addEventListener('click', openFolder);
    document.getElementById('btnNewProject')?.addEventListener('click', newProject);

    // Boutons top bar
    document.getElementById('btnGoLive')?.addEventListener('click', Preview.togglePreview);
    document.getElementById('themeSelect')?.addEventListener('change', (e) => UI.setTheme(e.target.value));

    // Boutons preview
    document.getElementById('btnRefreshPreview')?.addEventListener('click', Preview.refresh);
    document.getElementById('btnDragMode')?.addEventListener('click', Preview.toggleDragMode);
    document.getElementById('btnOpenExternal')?.addEventListener('click', Preview.openInNewTab);
    document.getElementById('btnClosePreview')?.addEventListener('click', Preview.togglePreview);

    // Menus dropdown
    document.querySelectorAll('.dropdown-item').forEach(item => {
        item.addEventListener('click', handleMenuAction);
    });

    // Resize handles
    setupResizeHandles();

    // File input
    document.getElementById('fileInput')?.addEventListener('change', handleFileInput);

    // Drag & drop de fichiers sur l'app
    setupFileDragDrop();

    // Clic en dehors pour fermer les menus
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.context-menu')) {
            UI.hideContextMenu();
        }
    });

    // Mobile menu toggle
    document.getElementById('btnMobileMenu')?.addEventListener('click', toggleMobileMenu);

    // Mobile sidebar toggle
    document.getElementById('btnMobileSidebar')?.addEventListener('click', toggleMobileSidebar);

    // Fermer sidebar mobile en cliquant sur overlay
    document.getElementById('sidebarOverlayMobile')?.addEventListener('click', closeMobileSidebar);

    // Mobile: menu items expand on touch
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', (e) => {
            if (window.innerWidth <= 768) {
                e.stopPropagation();
                item.classList.toggle('expanded');
            }
        });
    });
}

// ============ MOBILE FUNCTIONS ============

function toggleMobileMenu() {
    const menuBar = document.querySelector('.menu-bar');
    menuBar?.classList.toggle('mobile-open');
}

function toggleMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlayMobile');
    sidebar?.classList.toggle('mobile-open');
    overlay?.classList.toggle('active');
}

function closeMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlayMobile');
    sidebar?.classList.remove('mobile-open');
    overlay?.classList.remove('active');
}

// ============ ACTIONS ============

async function createNewFile() {
    const name = await UI.promptNewFile();
    if (!name) return;

    try {
        const tree = FileSystem.getFileTree();
        const newFile = await FileSystem.createFile(tree, name);
        renderFileTree();
        Tabs.openTab(newFile);
        FileSystem.save();
        UI.success(`Fichier ${name} cree`);
    } catch (e) {
        UI.error(e.message);
    }
}

async function createNewFolder() {
    const name = await UI.promptNewFolder();
    if (!name) return;

    try {
        const tree = FileSystem.getFileTree();
        await FileSystem.createFolder(tree, name);
        renderFileTree();
        FileSystem.save();
        UI.success(`Dossier ${name} cree`);
    } catch (e) {
        UI.error(e.message);
    }
}

async function openFolder() {
    if (!Storage.isFileSystemAccessSupported()) {
        UI.error('Votre navigateur ne supporte pas cette fonction. Utilisez Chrome ou Edge.');
        return;
    }

    try {
        const folder = await Storage.openFolderFromPC();
        if (folder) {
            FileSystem.setFileTree(folder);
            Tabs.closeAllTabs();
            renderFileTree();
            updateFolderInfo(folder.name);
            updateStatus();
            UI.success(`Dossier ${folder.name} ouvert`);
        }
    } catch (e) {
        UI.error(e.message);
    }
}

function newProject() {
    // Effacer le localStorage pour repartir de zero
    localStorage.removeItem('nexuscode_data');
    FileSystem.initFileSystem();
    Tabs.closeAllTabs();
    renderFileTree();
    Storage.closeFolder();
    updateFolderInfo(null);
    updateStatus();
    UI.success('Nouveau projet cree');
}

async function saveCurrentFile() {
    const file = Editor.getCurrentFile();
    if (!file) return;

    Editor.saveContent();
    Tabs.markSaved(file);

    if (file.handle) {
        try {
            await Storage.saveFileToPC(file);
            UI.success('Fichier enregistre');
        } catch (e) {
            UI.error('Erreur: ' + e.message);
        }
    } else {
        FileSystem.save();
        UI.success('Fichier enregistre');
    }
}

function saveAs() {
    const content = Editor.getContent();
    const file = Editor.getCurrentFile();
    const filename = file?.name || 'fichier.txt';

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

async function downloadProject() {
    const tree = FileSystem.getFileTree();
    await Storage.downloadProject(tree);
    UI.success('Telechargement en cours...');
}

function handleMenuAction(e) {
    const action = e.target.dataset.action;
    if (!action) return;

    switch (action) {
        case 'newFile': createNewFile(); break;
        case 'newFolder': createNewFolder(); break;
        case 'openFolder': openFolder(); break;
        case 'openFile': document.getElementById('fileInput').click(); break;
        case 'save': saveCurrentFile(); break;
        case 'saveAs': saveAs(); break;
        case 'downloadProject': downloadProject(); break;
        case 'closeFolder': newProject(); break;
        case 'undo': Editor.undo(); break;
        case 'redo': Editor.redo(); break;
        case 'find': Editor.find(); break;
        case 'replace': Editor.replace(); break;
        case 'format': Editor.formatDocument(); break;
        case 'togglePreview': Preview.togglePreview(); break;
        case 'toggleSidebar': UI.toggleSidebar(); break;
        case 'zoomIn': setFontSize(currentFontSize + 2); break;
        case 'zoomOut': setFontSize(currentFontSize - 2); break;
        case 'gitConnect': GitHub.connect(); break;
        case 'gitClone':
            GitHub.clone().then(tree => {
                if (tree) {
                    Tabs.closeAllTabs();
                    renderFileTree();
                    updateStatus();
                }
            });
            break;
        case 'gitPull':
            GitHub.pull().then(tree => {
                if (tree) {
                    Tabs.closeAllTabs();
                    renderFileTree();
                    updateStatus();
                }
            });
            break;
        case 'gitCommit':
        case 'gitPush':
            GitHub.commitAndPush();
            break;
    }
}

// ============ FILE TREE RENDERING ============

function renderFileTree() {
    const container = document.getElementById('fileTree');
    if (!container) return;

    const tree = FileSystem.getFileTree();
    container.innerHTML = '';

    if (tree.children) {
        tree.children.forEach(child => {
            renderTreeNode(container, child, 0);
        });
    }

    updateStatus();
}

function renderTreeNode(container, node, depth) {
    const item = document.createElement('div');
    item.className = 'tree-item' + (node.type === 'folder' && node.expanded ? ' expanded' : '');
    item.draggable = true;
    item.dataset.path = node.name;
    item.dataset.type = node.type;

    // Indentation
    item.innerHTML = `
        <span class="indent" style="width:${depth * 16}px"></span>
        ${node.type === 'folder' ? '<span class="expand-icon">▶</span>' : '<span class="expand-icon"></span>'}
        <span class="file-icon">${node.type === 'folder' ? (node.expanded ? '📂' : '📁') : getFileIcon(node.name)}</span>
        <span class="file-name">${node.name}</span>
    `;

    // Clic
    item.addEventListener('click', (e) => {
        e.stopPropagation();
        if (node.type === 'folder') {
            FileSystem.toggleExpand(node);
            renderFileTree();
        } else {
            Tabs.openTab(node);
            document.querySelectorAll('.tree-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');
        }
    });

    // Double-clic pour renommer
    item.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        if (node.type === 'file') {
            // Ouvrir le fichier (deja fait au premier clic)
            return;
        }
        startRename(item, node);
    });

    // Clic droit
    item.addEventListener('contextmenu', async (e) => {
        const menuItems = [
            { label: 'Nouveau fichier', action: 'newFile', icon: '📄' },
            { label: 'Nouveau dossier', action: 'newFolder', icon: '📁' },
            { divider: true },
            { label: 'Renommer', action: 'rename', icon: '✏️' },
            { label: 'Dupliquer', action: 'duplicate', icon: '📋' },
            { divider: true },
            { label: 'Supprimer', action: 'delete', icon: '🗑️', danger: true }
        ];

        const action = await UI.showContextMenu(e, menuItems);

        switch (action) {
            case 'newFile': createNewFileIn(node); break;
            case 'newFolder': createNewFolderIn(node); break;
            case 'rename': startRename(item, node); break;
            case 'duplicate': duplicateNode(node); break;
            case 'delete': deleteNode(node); break;
        }
    });

    // Drag & drop
    setupTreeDragDrop(item, node);

    container.appendChild(item);

    // Enfants si dossier expanded
    if (node.type === 'folder' && node.expanded && node.children) {
        node.children.forEach(child => {
            renderTreeNode(container, child, depth + 1);
        });
    }
}

async function createNewFileIn(parentNode) {
    if (parentNode.type !== 'folder') {
        parentNode = FileSystem.findParent(parentNode) || FileSystem.getFileTree();
    }

    const name = await UI.promptNewFile();
    if (!name) return;

    try {
        const newFile = await FileSystem.createFile(parentNode, name);
        parentNode.expanded = true;
        renderFileTree();
        Tabs.openTab(newFile);
        FileSystem.save();
    } catch (e) {
        UI.error(e.message);
    }
}

async function createNewFolderIn(parentNode) {
    if (parentNode.type !== 'folder') {
        parentNode = FileSystem.findParent(parentNode) || FileSystem.getFileTree();
    }

    const name = await UI.promptNewFolder();
    if (!name) return;

    try {
        await FileSystem.createFolder(parentNode, name);
        parentNode.expanded = true;
        renderFileTree();
        FileSystem.save();
    } catch (e) {
        UI.error(e.message);
    }
}

async function deleteNode(node) {
    const type = node.type === 'folder' ? 'dossier' : 'fichier';
    if (await UI.confirm(`Supprimer le ${type} "${node.name}" ?`)) {
        try {
            // Fermer l'onglet si le fichier est ouvert
            if (node.type === 'file') {
                Tabs.closeTab(node);
            }
            await FileSystem.deleteNode(node);
            renderFileTree();
            FileSystem.save();
            UI.success(`${node.name} supprime`);
        } catch (e) {
            UI.error(e.message);
        }
    }
}

async function duplicateNode(node) {
    try {
        const newNode = await FileSystem.duplicateNode(node);
        renderFileTree();
        FileSystem.save();
        UI.success(`${newNode.name} cree`);
    } catch (e) {
        UI.error(e.message);
    }
}

function startRename(item, node) {
    const nameEl = item.querySelector('.file-name');
    const oldName = node.name;

    nameEl.contentEditable = true;
    nameEl.classList.add('editing');
    nameEl.focus();

    // Selectionner le texte (sans l'extension pour les fichiers)
    const range = document.createRange();
    const textNode = nameEl.firstChild;
    if (textNode) {
        const dotIndex = node.type === 'file' ? oldName.lastIndexOf('.') : -1;
        const endPos = dotIndex > 0 ? dotIndex : oldName.length;
        range.setStart(textNode, 0);
        range.setEnd(textNode, endPos);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
    }

    const finishRename = async () => {
        nameEl.contentEditable = false;
        nameEl.classList.remove('editing');

        const newName = nameEl.textContent.trim();
        if (newName && newName !== oldName) {
            try {
                await FileSystem.renameNode(node, newName);
                Tabs.updateTabName(node, newName);
                renderFileTree();
                FileSystem.save();
            } catch (e) {
                UI.error(e.message);
                nameEl.textContent = oldName;
            }
        } else {
            nameEl.textContent = oldName;
        }
    };

    nameEl.addEventListener('blur', finishRename, { once: true });
    nameEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            nameEl.blur();
        }
        if (e.key === 'Escape') {
            nameEl.textContent = oldName;
            nameEl.blur();
        }
    });
}

function setupTreeDragDrop(item, node) {
    item.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('node-path', FileSystem.getNodePath(node));
        item.classList.add('dragging');
    });

    item.addEventListener('dragend', () => {
        item.classList.remove('dragging');
        document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
    });

    item.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (node.type === 'folder') {
            item.classList.add('drag-over');
        }
    });

    item.addEventListener('dragleave', () => {
        item.classList.remove('drag-over');
    });

    item.addEventListener('drop', async (e) => {
        e.preventDefault();
        item.classList.remove('drag-over');

        if (node.type !== 'folder') return;

        const draggedPath = e.dataTransfer.getData('node-path');
        if (!draggedPath) return;

        const draggedNode = FileSystem.findNodeByPath(draggedPath);

        if (draggedNode && draggedNode !== node) {
            try {
                await FileSystem.moveNode(draggedNode, node);
                renderFileTree();
                FileSystem.save();
            } catch (e) {
                UI.error(e.message);
            }
        }
    });
}

// ============ HELPERS ============

function setFontSize(size) {
    currentFontSize = Math.max(10, Math.min(24, size));
    Editor.setFontSize(currentFontSize);
}

function updateFolderInfo(folderName) {
    const el = document.getElementById('statusFolder');
    if (el) {
        el.textContent = folderName ? `📁 ${folderName}` : '💾 Mode local';
    }
}

function updateStatus() {
    const tree = FileSystem.getFileTree();
    const fileCount = FileSystem.countFiles(tree);

    const el = document.getElementById('statusFiles');
    if (el) {
        el.textContent = `${fileCount} fichier${fileCount > 1 ? 's' : ''}`;
    }
}

function setupResizeHandles() {
    // Sidebar resize
    const sidebarResize = document.getElementById('sidebarResize');
    const sidebar = document.getElementById('sidebar');

    if (sidebarResize && sidebar) {
        let isResizing = false;

        sidebarResize.addEventListener('mousedown', () => {
            isResizing = true;
            sidebarResize.classList.add('active');
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
        });

        document.addEventListener('mousemove', (e) => {
            if (!isResizing) return;
            sidebar.style.width = Math.max(200, Math.min(500, e.clientX)) + 'px';
        });

        document.addEventListener('mouseup', () => {
            if (isResizing) {
                isResizing = false;
                sidebarResize.classList.remove('active');
                document.body.style.cursor = '';
                document.body.style.userSelect = '';
            }
        });
    }
}

function handleFileInput(e) {
    const files = e.target.files;
    for (const file of files) {
        const reader = new FileReader();
        reader.onload = async (ev) => {
            const content = ev.target.result;
            const tree = FileSystem.getFileTree();
            try {
                const newFile = await FileSystem.createFile(tree, file.name, content);
                renderFileTree();
                Tabs.openTab(newFile);
                FileSystem.save();
            } catch (e) {
                UI.error(e.message);
            }
        };
        reader.readAsText(file);
    }
    e.target.value = '';
}

function setupFileDragDrop() {
    const editorArea = document.getElementById('editorArea');
    if (!editorArea) return;

    editorArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        editorArea.classList.add('drag-over');
    });

    editorArea.addEventListener('dragleave', (e) => {
        if (!editorArea.contains(e.relatedTarget)) {
            editorArea.classList.remove('drag-over');
        }
    });

    editorArea.addEventListener('drop', async (e) => {
        e.preventDefault();
        editorArea.classList.remove('drag-over');

        const files = e.dataTransfer.files;
        if (files.length === 0) return;

        for (const file of files) {
            const reader = new FileReader();
            reader.onload = async (ev) => {
                const content = ev.target.result;
                const tree = FileSystem.getFileTree();
                try {
                    const newFile = await FileSystem.createFile(tree, file.name, content);
                    renderFileTree();
                    Tabs.openTab(newFile);
                    FileSystem.save();
                    UI.success(`${file.name} importe`);
                } catch (e) {
                    UI.error(e.message);
                }
            };
            reader.readAsText(file);
        }
    });
}

// Exposer certaines fonctions globalement pour le debug
window.NexusCode = {
    FileSystem,
    Editor,
    Tabs,
    Preview,
    GitHub,
    UI
};
