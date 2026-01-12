// ============================================
// SHORTCUTS.JS - Raccourcis clavier
// ============================================

import * as Tabs from './tabs.js';
import * as Preview from './preview.js';
import * as UI from './ui.js';

let actions = {};

export function init(actionHandlers) {
    actions = actionHandlers;

    document.addEventListener('keydown', handleKeydown);
}

function handleKeydown(e) {
    // Ignorer si pas de touche
    if (!e.key) return;

    const ctrl = e.ctrlKey || e.metaKey;
    const shift = e.shiftKey;
    const alt = e.altKey;
    const key = e.key.toLowerCase();

    // Ne pas intercepter si on est dans un input/textarea (sauf pour certains raccourcis)
    const isInput = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);
    const isCodeMirror = document.activeElement?.closest('.CodeMirror');

    // Ctrl+S - Sauvegarder
    if (ctrl && key === 's' && !shift) {
        e.preventDefault();
        actions.save?.();
        return;
    }

    // Ctrl+Shift+S - Sauvegarder sous
    if (ctrl && shift && key === 's') {
        e.preventDefault();
        actions.saveAs?.();
        return;
    }

    // Ctrl+N - Nouveau fichier
    if (ctrl && key === 'n' && !shift) {
        e.preventDefault();
        actions.newFile?.();
        return;
    }

    // Ctrl+Shift+N - Nouveau dossier
    if (ctrl && shift && key === 'n') {
        e.preventDefault();
        actions.newFolder?.();
        return;
    }

    // Ctrl+O - Ouvrir fichier
    if (ctrl && key === 'o' && !shift) {
        e.preventDefault();
        actions.openFile?.();
        return;
    }

    // Ctrl+W - Fermer onglet
    if (ctrl && key === 'w') {
        e.preventDefault();
        const active = Tabs.getActiveTab();
        if (active) Tabs.closeTab(active);
        return;
    }

    // Ctrl+Tab - Onglet suivant
    if (ctrl && key === 'tab' && !shift) {
        e.preventDefault();
        Tabs.nextTab();
        return;
    }

    // Ctrl+Shift+Tab - Onglet precedent
    if (ctrl && shift && key === 'tab') {
        e.preventDefault();
        Tabs.prevTab();
        return;
    }

    // Ctrl+B - Toggle sidebar
    if (ctrl && key === 'b') {
        e.preventDefault();
        UI.toggleSidebar();
        return;
    }

    // Ctrl+Shift+P - Toggle preview
    if (ctrl && shift && key === 'p') {
        e.preventDefault();
        Preview.togglePreview();
        return;
    }

    // Ctrl+P - Quick open (pour le futur)
    if (ctrl && key === 'p' && !shift) {
        e.preventDefault();
        // TODO: Implementer quick open
        return;
    }

    // Ctrl++ - Zoom in
    if (ctrl && (key === '+' || key === '=' || key === 'add')) {
        e.preventDefault();
        actions.zoomIn?.();
        return;
    }

    // Ctrl+- - Zoom out
    if (ctrl && (key === '-' || key === 'subtract')) {
        e.preventDefault();
        actions.zoomOut?.();
        return;
    }

    // Ctrl+0 - Reset zoom
    if (ctrl && key === '0') {
        e.preventDefault();
        actions.zoomReset?.();
        return;
    }

    // Alt+1 a Alt+9 - Onglets rapides
    if (alt && key >= '1' && key <= '9') {
        e.preventDefault();
        const tabIndex = parseInt(key) - 1;
        const tabs = Tabs.getTabs();
        if (tabIndex < tabs.length) {
            Tabs.setActiveTab(tabIndex);
        }
        return;
    }

    // F2 - Renommer (gere ailleurs dans le tree)

    // Delete - Supprimer (gere ailleurs)

    // Escape - Fermer modal/menu
    if (key === 'escape') {
        UI.hideModal();
        UI.hideContextMenu();
        return;
    }

    // Ctrl+G - Aller a la ligne
    if (ctrl && key === 'g') {
        e.preventDefault();
        promptGoToLine();
        return;
    }

    // Ctrl+Shift+F - Rechercher dans les fichiers (pour le futur)
    if (ctrl && shift && key === 'f') {
        e.preventDefault();
        // TODO: Implementer recherche globale
        return;
    }

    // Ctrl+` - Toggle terminal (pour le futur)
    if (ctrl && key === '`') {
        e.preventDefault();
        // TODO: Implementer terminal
        return;
    }
}

// Aller a une ligne
async function promptGoToLine() {
    const result = await UI.prompt('Aller a la ligne', 'Numero de ligne');
    if (result) {
        const line = parseInt(result);
        if (!isNaN(line) && line > 0) {
            const Editor = await import('./editor.js');
            Editor.goToLine(line);
        }
    }
}

// Ajouter un raccourci personnalise
export function addShortcut(shortcut, callback) {
    // shortcut format: "ctrl+shift+k"
    const parts = shortcut.toLowerCase().split('+');
    const key = parts.pop();
    const ctrl = parts.includes('ctrl') || parts.includes('cmd');
    const shift = parts.includes('shift');
    const alt = parts.includes('alt');

    document.addEventListener('keydown', (e) => {
        if (
            e.key.toLowerCase() === key &&
            (e.ctrlKey || e.metaKey) === ctrl &&
            e.shiftKey === shift &&
            e.altKey === alt
        ) {
            e.preventDefault();
            callback();
        }
    });
}

// Obtenir la liste des raccourcis
export function getShortcutsList() {
    return [
        { keys: 'Ctrl+S', action: 'Sauvegarder' },
        { keys: 'Ctrl+Shift+S', action: 'Sauvegarder sous' },
        { keys: 'Ctrl+N', action: 'Nouveau fichier' },
        { keys: 'Ctrl+Shift+N', action: 'Nouveau dossier' },
        { keys: 'Ctrl+O', action: 'Ouvrir fichier' },
        { keys: 'Ctrl+W', action: 'Fermer onglet' },
        { keys: 'Ctrl+Tab', action: 'Onglet suivant' },
        { keys: 'Ctrl+Shift+Tab', action: 'Onglet precedent' },
        { keys: 'Ctrl+B', action: 'Toggle sidebar' },
        { keys: 'Ctrl+Shift+P', action: 'Toggle preview' },
        { keys: 'Ctrl+G', action: 'Aller a la ligne' },
        { keys: 'Ctrl+F', action: 'Rechercher' },
        { keys: 'Ctrl+H', action: 'Remplacer' },
        { keys: 'Ctrl+/', action: 'Commenter/Decommenter' },
        { keys: 'Ctrl++', action: 'Zoom +' },
        { keys: 'Ctrl+-', action: 'Zoom -' },
        { keys: 'Alt+1-9', action: 'Aller a l\'onglet' },
        { keys: 'Escape', action: 'Fermer modal' }
    ];
}
