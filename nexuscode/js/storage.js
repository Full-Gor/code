// ============================================
// STORAGE.JS - Gestion localStorage + File System Access
// ============================================

const STORAGE_KEY = 'nexuscode_data';

// Handle du dossier ouvert (File System Access API)
let projectDirHandle = null;

// Verifie si File System Access est supporte
export function isFileSystemAccessSupported() {
    return 'showDirectoryPicker' in window;
}

// ============ FILE SYSTEM ACCESS ============

// Ouvrir un dossier du PC
export async function openFolderFromPC() {
    if (!isFileSystemAccessSupported()) {
        throw new Error('Votre navigateur ne supporte pas cette fonctionnalite. Utilisez Chrome ou Edge.');
    }

    try {
        projectDirHandle = await window.showDirectoryPicker();
        const files = await loadFilesFromDirectory(projectDirHandle);
        return {
            name: projectDirHandle.name,
            type: 'folder',
            handle: projectDirHandle,
            expanded: true,
            children: files
        };
    } catch (err) {
        if (err.name === 'AbortError') {
            return null; // User cancelled
        }
        throw err;
    }
}

// Charger recursivement les fichiers d'un dossier
async function loadFilesFromDirectory(dirHandle, depth = 0) {
    const entries = [];
    const ignoredFolders = ['node_modules', '.git', 'dist', 'build', '.next', '__pycache__', 'vendor', '.cache', '.vscode'];
    const ignoredFiles = ['.DS_Store', 'Thumbs.db'];

    for await (const entry of dirHandle.values()) {
        if (ignoredFiles.includes(entry.name)) continue;

        if (entry.kind === 'file') {
            try {
                const file = await entry.getFile();
                // Ignorer les fichiers trop gros (> 1MB)
                if (file.size > 1024 * 1024) {
                    entries.push({
                        name: entry.name,
                        type: 'file',
                        content: '// Fichier trop volumineux pour etre charge',
                        handle: entry,
                        tooLarge: true,
                        size: file.size,
                        modified: false
                    });
                } else {
                    const content = await file.text();
                    entries.push({
                        name: entry.name,
                        type: 'file',
                        content: content,
                        handle: entry,
                        size: file.size,
                        modified: false
                    });
                }
            } catch (e) {
                console.warn(`Impossible de lire ${entry.name}:`, e);
            }
        } else if (entry.kind === 'directory') {
            if (!ignoredFolders.includes(entry.name) && depth < 5) {
                const children = await loadFilesFromDirectory(entry, depth + 1);
                entries.push({
                    name: entry.name,
                    type: 'folder',
                    handle: entry,
                    expanded: depth === 0,
                    children: children
                });
            }
        }
    }

    // Trier : dossiers d'abord, puis fichiers, alphabetiquement
    return entries.sort((a, b) => {
        if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
        return a.name.localeCompare(b.name);
    });
}

// Sauvegarder un fichier sur le PC
export async function saveFileToPC(fileNode) {
    if (!fileNode.handle) {
        throw new Error('Pas de handle pour ce fichier');
    }

    const writable = await fileNode.handle.createWritable();
    await writable.write(fileNode.content);
    await writable.close();
    fileNode.modified = false;
}

// Creer un nouveau fichier sur le PC
export async function createFileOnPC(parentHandle, fileName, content = '') {
    const fileHandle = await parentHandle.getFileHandle(fileName, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(content);
    await writable.close();

    return {
        name: fileName,
        type: 'file',
        content: content,
        handle: fileHandle,
        modified: false
    };
}

// Creer un nouveau dossier sur le PC
export async function createFolderOnPC(parentHandle, folderName) {
    const dirHandle = await parentHandle.getDirectoryHandle(folderName, { create: true });

    return {
        name: folderName,
        type: 'folder',
        handle: dirHandle,
        expanded: true,
        children: []
    };
}

// Supprimer un fichier/dossier sur le PC
export async function deleteOnPC(parentHandle, name, isFolder = false) {
    await parentHandle.removeEntry(name, { recursive: isFolder });
}

// Renommer sur le PC (copier puis supprimer)
export async function renameOnPC(parentHandle, oldName, newName, isFolder = false) {
    if (isFolder) {
        // Pour les dossiers, c'est plus complexe - copier recursivement
        throw new Error('Renommer un dossier n\'est pas encore supporte');
    }

    // Lire le contenu
    const oldHandle = await parentHandle.getFileHandle(oldName);
    const file = await oldHandle.getFile();
    const content = await file.text();

    // Creer le nouveau fichier
    const newHandle = await parentHandle.getFileHandle(newName, { create: true });
    const writable = await newHandle.createWritable();
    await writable.write(content);
    await writable.close();

    // Supprimer l'ancien
    await parentHandle.removeEntry(oldName);

    return newHandle;
}

// ============ LOCALSTORAGE ============

// Sauvegarder dans localStorage
export function saveToLocalStorage(data) {
    try {
        // Ne pas sauvegarder les handles (non serialisables)
        const cleanData = JSON.parse(JSON.stringify(data, (key, value) => {
            if (key === 'handle') return undefined;
            return value;
        }));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanData));
    } catch (e) {
        console.error('Erreur sauvegarde localStorage:', e);
    }
}

// Charger depuis localStorage
export function loadFromLocalStorage() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : null;
    } catch (e) {
        console.error('Erreur chargement localStorage:', e);
        return null;
    }
}

// Verifier si on a un dossier PC ouvert
export function hasOpenFolder() {
    return projectDirHandle !== null;
}

// Obtenir le handle du dossier racine
export function getRootHandle() {
    return projectDirHandle;
}

// Fermer le dossier (revenir au mode localStorage)
export function closeFolder() {
    projectDirHandle = null;
}

// Exporter le projet en ZIP (utilise JSZip si disponible, sinon download individuel)
export async function downloadProject(tree) {
    // Version simple : telecharger le fichier actif
    // Pour une version complete, il faudrait utiliser JSZip
    const files = getAllFiles(tree);

    if (files.length === 1) {
        downloadFile(files[0].name, files[0].content);
    } else {
        // Telecharger chaque fichier
        for (const file of files) {
            downloadFile(file.name, file.content);
            await new Promise(r => setTimeout(r, 100)); // Petit delai entre chaque
        }
    }
}

function getAllFiles(node, list = []) {
    if (node.type === 'file') {
        list.push(node);
    }
    if (node.children) {
        for (const child of node.children) {
            getAllFiles(child, list);
        }
    }
    return list;
}

function downloadFile(filename, content) {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
