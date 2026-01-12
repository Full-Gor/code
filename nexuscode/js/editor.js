// ============================================
// EDITOR.JS - Configuration CodeMirror
// ============================================

import { getModeForFile, getLanguageName, debounce } from './utils.js';

let editor = null;
let currentFile = null;
let onChangeCallback = null;

// Configuration de base CodeMirror
const defaultConfig = {
    lineNumbers: true,
    lineWrapping: false,
    indentUnit: 4,
    tabSize: 4,
    indentWithTabs: false,
    autoCloseBrackets: true,
    autoCloseTags: true,
    matchBrackets: true,
    matchTags: { bothTags: true },
    styleActiveLine: true,
    foldGutter: true,
    gutters: ['CodeMirror-linenumbers', 'CodeMirror-foldgutter'],
    extraKeys: {
        'Ctrl-Space': 'autocomplete',
        'Ctrl-/': 'toggleComment',
        'Cmd-/': 'toggleComment',
        'Tab': function(cm) {
            if (cm.somethingSelected()) {
                cm.indentSelection('add');
            } else {
                cm.replaceSelection('    ', 'end');
            }
        },
        'Shift-Tab': function(cm) {
            cm.indentSelection('subtract');
        }
    }
};

// Initialiser l'editeur CodeMirror
export function initEditor() {
    const textarea = document.getElementById('leftEditor');
    if (!textarea) {
        console.error('Textarea leftEditor non trouve');
        return;
    }

    editor = CodeMirror.fromTextArea(textarea, {
        ...defaultConfig,
        mode: 'htmlmixed'
    });

    // Cacher l'editeur tant qu'aucun fichier n'est ouvert
    editor.getWrapperElement().style.display = 'none';

    // Mettre a jour le curseur dans la status bar
    editor.on('cursorActivity', updateCursorPosition);

    // Detecter les modifications
    editor.on('change', debounce(() => {
        if (currentFile) {
            currentFile.modified = true;
            if (onChangeCallback) {
                onChangeCallback(currentFile);
            }
        }
    }, 300));

    return editor;
}

// Obtenir l'instance de l'editeur
export function getEditor() {
    return editor;
}

// Ouvrir un fichier dans l'editeur
export function openFile(file) {
    if (!editor) return;

    // Sauvegarder le contenu du fichier precedent si modifie
    if (currentFile && currentFile !== file) {
        currentFile.content = editor.getValue();
    }

    currentFile = file;

    // Afficher l'editeur et cacher l'etat vide
    editor.getWrapperElement().style.display = 'block';
    const emptyState = document.getElementById('emptyState');
    if (emptyState) emptyState.classList.add('hidden');

    // Definir le contenu
    editor.setValue(file.content || '');

    // Definir le mode selon le type de fichier
    const mode = getModeForFile(file.name);
    editor.setOption('mode', mode);

    // Mettre a jour la status bar
    updateLanguageStatus(file.name);

    // Placer le curseur au debut
    editor.setCursor(0, 0);
    editor.focus();

    // Rafraichir l'affichage
    setTimeout(() => editor.refresh(), 10);
}

// Fermer le fichier actuel
export function closeFile() {
    if (!editor) return;

    currentFile = null;
    editor.setValue('');
    editor.getWrapperElement().style.display = 'none';

    const emptyState = document.getElementById('emptyState');
    if (emptyState) emptyState.classList.remove('hidden');

    updateLanguageStatus('');
}

// Obtenir le fichier actuellement ouvert
export function getCurrentFile() {
    return currentFile;
}

// Obtenir le contenu de l'editeur
export function getContent() {
    return editor ? editor.getValue() : '';
}

// Definir le contenu de l'editeur
export function setContent(content) {
    if (editor) {
        editor.setValue(content);
    }
}

// Sauvegarder le contenu dans le fichier
export function saveContent() {
    if (currentFile && editor) {
        currentFile.content = editor.getValue();
        currentFile.modified = false;
    }
}

// Inserer du texte a la position du curseur
export function insertAtCursor(text) {
    if (!editor) return;

    const cursor = editor.getCursor();
    editor.replaceRange(text, cursor);
    editor.focus();
}

// Remplacer la selection par du texte
export function replaceSelection(text) {
    if (!editor) return;

    if (editor.somethingSelected()) {
        editor.replaceSelection(text);
    } else {
        insertAtCursor(text);
    }
    editor.focus();
}

// Obtenir la selection
export function getSelection() {
    return editor ? editor.getSelection() : '';
}

// Undo
export function undo() {
    if (editor) editor.undo();
}

// Redo
export function redo() {
    if (editor) editor.redo();
}

// Rechercher
export function find() {
    if (editor) {
        CodeMirror.commands.find(editor);
    }
}

// Remplacer
export function replace() {
    if (editor) {
        CodeMirror.commands.replace(editor);
    }
}

// Aller a une ligne
export function goToLine(line) {
    if (editor) {
        editor.setCursor(line - 1, 0);
        editor.focus();
    }
}

// Definir la taille de police
export function setFontSize(size) {
    if (editor) {
        editor.getWrapperElement().style.fontSize = size + 'px';
        editor.refresh();
    }
}

// Definir le callback de changement
export function onChange(callback) {
    onChangeCallback = callback;
}

// Mettre a jour la position du curseur dans la status bar
function updateCursorPosition() {
    const cursor = editor.getCursor();
    const statusEl = document.getElementById('statusCursor');
    if (statusEl) {
        statusEl.textContent = `Ln ${cursor.line + 1}, Col ${cursor.ch + 1}`;
    }
}

// Mettre a jour le langage dans la status bar
function updateLanguageStatus(filename) {
    const statusEl = document.getElementById('statusLanguage');
    if (statusEl) {
        statusEl.textContent = filename ? getLanguageName(filename) : 'Texte';
    }
}

// Formater le document (indentation basique)
export function formatDocument() {
    if (!editor) return;

    const content = editor.getValue();
    const mode = editor.getOption('mode');

    // Formatage simple pour HTML
    if (mode === 'htmlmixed' || mode === 'xml') {
        let formatted = '';
        let indent = 0;
        const lines = content.split('\n');

        for (let line of lines) {
            line = line.trim();
            if (!line) continue;

            // Diminuer l'indentation pour les balises fermantes
            if (line.match(/^<\//) || line.match(/^<[a-zA-Z][^>]*\/>$/)) {
                if (line.match(/^<\//)) indent = Math.max(0, indent - 1);
            }

            formatted += '    '.repeat(indent) + line + '\n';

            // Augmenter l'indentation pour les balises ouvrantes
            if (line.match(/^<[a-zA-Z][^>]*[^\/]>$/) && !line.match(/^<(br|hr|img|input|meta|link)/i)) {
                indent++;
            }
        }

        editor.setValue(formatted.trim());
    }
}

// Commenter/decommenter la selection
export function toggleComment() {
    if (editor) {
        CodeMirror.commands.toggleComment(editor);
    }
}

// Rafraichir l'editeur
export function refresh() {
    if (editor) {
        editor.refresh();
    }
}

// Obtenir les informations sur le document
export function getDocInfo() {
    if (!editor) return null;

    const content = editor.getValue();
    return {
        lines: editor.lineCount(),
        chars: content.length,
        words: content.split(/\s+/).filter(w => w).length
    };
}
