// ============================================
// TABS.JS - Gestion des onglets
// ============================================

import { getFileIcon } from './utils.js';
import * as Editor from './editor.js';

let tabs = [];
let activeTabIndex = -1;
let onTabChangeCallback = null;
let onTabCloseCallback = null;

// Initialiser les onglets
export function initTabs() {
    renderTabs();
}

// Ouvrir un fichier dans un onglet
export function openTab(file) {
    // Verifier si l'onglet existe deja
    const existingIndex = tabs.findIndex(t => t.file === file);

    if (existingIndex !== -1) {
        // Activer l'onglet existant
        setActiveTab(existingIndex);
    } else {
        // Creer un nouvel onglet
        tabs.push({ file });
        setActiveTab(tabs.length - 1);
    }

    renderTabs();
}

// Fermer un onglet
export function closeTab(tabOrIndex) {
    let index;

    if (typeof tabOrIndex === 'number') {
        index = tabOrIndex;
    } else {
        index = tabs.findIndex(t => t.file === tabOrIndex);
    }

    if (index === -1) return;

    const tab = tabs[index];

    // Verifier si le fichier a ete modifie
    if (tab.file.modified) {
        // Sauvegarder avant de fermer
        Editor.saveContent();
    }

    // Notifier avant la fermeture
    if (onTabCloseCallback) {
        onTabCloseCallback(tab.file);
    }

    tabs.splice(index, 1);

    // Ajuster l'onglet actif
    if (tabs.length === 0) {
        activeTabIndex = -1;
        Editor.closeFile();
    } else if (index <= activeTabIndex) {
        activeTabIndex = Math.max(0, activeTabIndex - 1);
        Editor.openFile(tabs[activeTabIndex].file);
    }

    renderTabs();
}

// Fermer tous les onglets
export function closeAllTabs() {
    for (const tab of tabs) {
        if (tab.file.modified) {
            Editor.saveContent();
        }
    }

    tabs = [];
    activeTabIndex = -1;
    Editor.closeFile();
    renderTabs();
}

// Fermer les autres onglets
export function closeOtherTabs(keepIndex) {
    const keepTab = tabs[keepIndex];

    for (const tab of tabs) {
        if (tab !== keepTab && tab.file.modified) {
            tab.file.content = Editor.getContent();
        }
    }

    tabs = [keepTab];
    activeTabIndex = 0;
    renderTabs();
}

// Definir l'onglet actif
export function setActiveTab(index) {
    if (index < 0 || index >= tabs.length) return;

    // Sauvegarder le contenu de l'onglet precedent
    if (activeTabIndex >= 0 && activeTabIndex < tabs.length) {
        tabs[activeTabIndex].file.content = Editor.getContent();
    }

    activeTabIndex = index;
    Editor.openFile(tabs[index].file);

    if (onTabChangeCallback) {
        onTabChangeCallback(tabs[index].file);
    }

    renderTabs();
}

// Obtenir l'onglet actif
export function getActiveTab() {
    return activeTabIndex >= 0 ? tabs[activeTabIndex]?.file : null;
}

// Obtenir tous les onglets
export function getTabs() {
    return tabs.map(t => t.file);
}

// Onglet suivant
export function nextTab() {
    if (tabs.length <= 1) return;
    const next = (activeTabIndex + 1) % tabs.length;
    setActiveTab(next);
}

// Onglet precedent
export function prevTab() {
    if (tabs.length <= 1) return;
    const prev = (activeTabIndex - 1 + tabs.length) % tabs.length;
    setActiveTab(prev);
}

// Marquer un onglet comme modifie
export function markModified(file) {
    const tab = tabs.find(t => t.file === file);
    if (tab) {
        tab.file.modified = true;
        renderTabs();
    }
}

// Marquer un onglet comme sauvegarde
export function markSaved(file) {
    const tab = tabs.find(t => t.file === file);
    if (tab) {
        tab.file.modified = false;
        renderTabs();
    }
}

// Callback quand l'onglet change
export function onTabChange(callback) {
    onTabChangeCallback = callback;
}

// Callback quand un onglet est ferme
export function onTabClose(callback) {
    onTabCloseCallback = callback;
}

// Rendre les onglets
function renderTabs() {
    const container = document.getElementById('leftTabs');
    if (!container) return;

    container.innerHTML = '';

    tabs.forEach((tab, index) => {
        const tabEl = document.createElement('div');
        tabEl.className = 'tab' + (index === activeTabIndex ? ' active' : '') + (tab.file.modified ? ' modified' : '');
        tabEl.draggable = true;

        tabEl.innerHTML = `
            <span class="tab-icon">${getFileIcon(tab.file.name)}</span>
            <span class="tab-title">${tab.file.name}</span>
            <span class="tab-close" title="Fermer">&times;</span>
        `;

        // Clic sur l'onglet
        tabEl.addEventListener('click', (e) => {
            if (!e.target.classList.contains('tab-close')) {
                setActiveTab(index);
            }
        });

        // Clic sur le bouton fermer
        tabEl.querySelector('.tab-close').addEventListener('click', (e) => {
            e.stopPropagation();
            closeTab(index);
        });

        // Clic du milieu pour fermer
        tabEl.addEventListener('mousedown', (e) => {
            if (e.button === 1) {
                e.preventDefault();
                closeTab(index);
            }
        });

        // Menu contextuel
        tabEl.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            showTabContextMenu(e, index);
        });

        // Drag and drop pour reordonner
        tabEl.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('tab-index', index.toString());
            tabEl.classList.add('dragging');
        });

        tabEl.addEventListener('dragend', () => {
            tabEl.classList.remove('dragging');
        });

        tabEl.addEventListener('dragover', (e) => {
            e.preventDefault();
        });

        tabEl.addEventListener('drop', (e) => {
            e.preventDefault();
            const fromIndex = parseInt(e.dataTransfer.getData('tab-index'));
            if (fromIndex !== index) {
                reorderTab(fromIndex, index);
            }
        });

        container.appendChild(tabEl);
    });
}

// Menu contextuel des onglets
function showTabContextMenu(e, index) {
    // Utiliser le menu contextuel global si disponible
    const menu = document.getElementById('contextMenu');
    if (!menu) return;

    menu.innerHTML = `
        <div class="context-menu-item" data-action="close">Fermer</div>
        <div class="context-menu-item" data-action="closeOthers">Fermer les autres</div>
        <div class="context-menu-item" data-action="closeAll">Fermer tout</div>
        <div class="context-menu-divider"></div>
        <div class="context-menu-item" data-action="copyPath">Copier le chemin</div>
    `;

    menu.style.left = Math.min(e.clientX, window.innerWidth - 200) + 'px';
    menu.style.top = Math.min(e.clientY, window.innerHeight - 200) + 'px';
    menu.classList.remove('hidden');

    const handler = (ev) => {
        const action = ev.target.dataset?.action;
        menu.classList.add('hidden');
        document.removeEventListener('click', handler);

        switch (action) {
            case 'close':
                closeTab(index);
                break;
            case 'closeOthers':
                closeOtherTabs(index);
                break;
            case 'closeAll':
                closeAllTabs();
                break;
            case 'copyPath':
                navigator.clipboard?.writeText(tabs[index].file.name);
                break;
        }
    };

    setTimeout(() => document.addEventListener('click', handler), 0);
}

// Reordonner les onglets
function reorderTab(fromIndex, toIndex) {
    const [tab] = tabs.splice(fromIndex, 1);
    tabs.splice(toIndex, 0, tab);

    // Ajuster l'index actif
    if (activeTabIndex === fromIndex) {
        activeTabIndex = toIndex;
    } else if (fromIndex < activeTabIndex && toIndex >= activeTabIndex) {
        activeTabIndex--;
    } else if (fromIndex > activeTabIndex && toIndex <= activeTabIndex) {
        activeTabIndex++;
    }

    renderTabs();
}

// Mettre a jour un onglet apres renommage
export function updateTabName(file, newName) {
    const tab = tabs.find(t => t.file === file);
    if (tab) {
        // Le fichier a deja ete renomme, juste re-rendre
        renderTabs();
    }
}
