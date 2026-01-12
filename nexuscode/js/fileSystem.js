// ============================================
// FILESYSTEM.JS - Gestion de l'arborescence
// ============================================

import { getFileIcon, generateId } from './utils.js';
import * as Storage from './storage.js';

let fileTree = null;
let selectedItem = null;

// Initialiser avec un projet vide ou depuis localStorage
export function initFileSystem() {
    const saved = Storage.loadFromLocalStorage();

    if (saved && saved.fileTree) {
        fileTree = saved.fileTree;
    } else {
        // Projet vide par defaut
        fileTree = createDefaultProject();
    }

    return fileTree;
}

// Creer un projet vide par defaut
function createDefaultProject() {
    return {
        name: 'projet',
        type: 'folder',
        expanded: true,
        children: []
    };
}

// Obtenir l'arborescence
export function getFileTree() {
    return fileTree;
}

// Definir l'arborescence (apres ouverture dossier PC)
export function setFileTree(tree) {
    fileTree = tree;
}

// Trouver un noeud par son chemin
export function findNodeByPath(path) {
    const parts = path.split('/').filter(p => p);
    let current = fileTree;

    for (const part of parts) {
        if (!current.children) return null;
        current = current.children.find(c => c.name === part);
        if (!current) return null;
    }

    return current;
}

// Obtenir le chemin d'un noeud
export function getNodePath(node, tree = fileTree, currentPath = '') {
    if (tree === node) {
        return currentPath || tree.name;
    }

    if (tree.children) {
        for (const child of tree.children) {
            const path = getNodePath(node, child, currentPath ? `${currentPath}/${child.name}` : child.name);
            if (path) return path;
        }
    }

    return null;
}

// Trouver le parent d'un noeud
export function findParent(node, tree = fileTree) {
    if (!tree.children) return null;

    for (const child of tree.children) {
        if (child === node) return tree;
        const found = findParent(node, child);
        if (found) return found;
    }

    return null;
}

// Creer un fichier
export async function createFile(parentNode, fileName, content = '') {
    // Verifier si le fichier existe deja
    if (parentNode.children?.some(c => c.name === fileName)) {
        throw new Error('Un fichier avec ce nom existe deja');
    }

    let newFile;

    if (parentNode.handle) {
        // Mode File System Access
        newFile = await Storage.createFileOnPC(parentNode.handle, fileName, content);
    } else {
        // Mode localStorage
        newFile = {
            name: fileName,
            type: 'file',
            content: content,
            modified: false
        };
    }

    if (!parentNode.children) parentNode.children = [];
    parentNode.children.push(newFile);
    sortChildren(parentNode);

    return newFile;
}

// Creer un dossier
export async function createFolder(parentNode, folderName) {
    if (parentNode.children?.some(c => c.name === folderName)) {
        throw new Error('Un dossier avec ce nom existe deja');
    }

    let newFolder;

    if (parentNode.handle) {
        newFolder = await Storage.createFolderOnPC(parentNode.handle, folderName);
    } else {
        newFolder = {
            name: folderName,
            type: 'folder',
            expanded: true,
            children: []
        };
    }

    if (!parentNode.children) parentNode.children = [];
    parentNode.children.push(newFolder);
    sortChildren(parentNode);

    return newFolder;
}

// Renommer un noeud
export async function renameNode(node, newName) {
    const parent = findParent(node);

    if (parent?.children?.some(c => c !== node && c.name === newName)) {
        throw new Error('Ce nom est deja utilise');
    }

    if (parent?.handle && node.handle) {
        // Mode File System Access
        if (node.type === 'file') {
            node.handle = await Storage.renameOnPC(parent.handle, node.name, newName);
        } else {
            throw new Error('Renommer un dossier n\'est pas encore supporte');
        }
    }

    node.name = newName;
    if (parent) sortChildren(parent);

    return node;
}

// Supprimer un noeud
export async function deleteNode(node) {
    const parent = findParent(node);
    if (!parent) throw new Error('Impossible de supprimer la racine');

    if (parent.handle) {
        // Mode File System Access
        await Storage.deleteOnPC(parent.handle, node.name, node.type === 'folder');
    }

    const index = parent.children.indexOf(node);
    if (index > -1) {
        parent.children.splice(index, 1);
    }
}

// Deplacer un noeud
export async function moveNode(node, newParent) {
    if (newParent.type !== 'folder') {
        throw new Error('Destination doit etre un dossier');
    }

    // Verifier qu'on ne deplace pas un dossier dans lui-meme
    if (node.type === 'folder' && isDescendant(newParent, node)) {
        throw new Error('Impossible de deplacer un dossier dans lui-meme');
    }

    const oldParent = findParent(node);

    if (oldParent?.handle && newParent.handle) {
        throw new Error('Deplacer des fichiers n\'est pas encore supporte en mode dossier PC');
    }

    // Mode localStorage
    const index = oldParent.children.indexOf(node);
    if (index > -1) {
        oldParent.children.splice(index, 1);
    }

    if (!newParent.children) newParent.children = [];
    newParent.children.push(node);
    sortChildren(newParent);
}

// Dupliquer un fichier
export async function duplicateNode(node) {
    const parent = findParent(node);
    if (!parent) throw new Error('Impossible de dupliquer');

    let newName = node.name;
    const ext = node.name.includes('.') ? '.' + node.name.split('.').pop() : '';
    const baseName = ext ? node.name.slice(0, -ext.length) : node.name;

    let counter = 1;
    while (parent.children?.some(c => c.name === newName)) {
        newName = `${baseName} (${counter})${ext}`;
        counter++;
    }

    if (node.type === 'file') {
        return await createFile(parent, newName, node.content);
    } else {
        const newFolder = await createFolder(parent, newName);
        if (node.children) {
            for (const child of node.children) {
                await duplicateNodeTo(child, newFolder);
            }
        }
        return newFolder;
    }
}

async function duplicateNodeTo(node, parent) {
    if (node.type === 'file') {
        await createFile(parent, node.name, node.content);
    } else {
        const newFolder = await createFolder(parent, node.name);
        if (node.children) {
            for (const child of node.children) {
                await duplicateNodeTo(child, newFolder);
            }
        }
    }
}

// Verifier si un noeud est descendant d'un autre
function isDescendant(node, potentialAncestor) {
    if (node === potentialAncestor) return true;
    if (!potentialAncestor.children) return false;

    for (const child of potentialAncestor.children) {
        if (isDescendant(node, child)) return true;
    }

    return false;
}

// Trier les enfants (dossiers d'abord, puis alphabetique)
function sortChildren(parent) {
    if (!parent.children) return;

    parent.children.sort((a, b) => {
        if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
        return a.name.localeCompare(b.name);
    });
}

// Sauvegarder dans localStorage
export function save() {
    if (!Storage.hasOpenFolder()) {
        Storage.saveToLocalStorage({ fileTree });
    }
}

// Toggle expand d'un dossier
export function toggleExpand(node) {
    if (node.type === 'folder') {
        node.expanded = !node.expanded;
    }
}

// Obtenir tous les fichiers modifies
export function getModifiedFiles(node = fileTree, list = []) {
    if (node.type === 'file' && node.modified) {
        list.push(node);
    }

    if (node.children) {
        for (const child of node.children) {
            getModifiedFiles(child, list);
        }
    }

    return list;
}

// Compter les fichiers
export function countFiles(node = fileTree) {
    let count = 0;

    if (node.type === 'file') {
        count = 1;
    }

    if (node.children) {
        for (const child of node.children) {
            count += countFiles(child);
        }
    }

    return count;
}

// Trouver le fichier HTML principal pour le preview
export function findMainHtmlFile(node = fileTree) {
    // Chercher index.html d'abord
    if (node.children) {
        const index = node.children.find(c => c.type === 'file' && c.name.toLowerCase() === 'index.html');
        if (index) return index;

        // Sinon chercher n'importe quel fichier HTML
        for (const child of node.children) {
            if (child.type === 'file' && child.name.endsWith('.html')) {
                return child;
            }
            if (child.type === 'folder') {
                const found = findMainHtmlFile(child);
                if (found) return found;
            }
        }
    }

    return null;
}

// Trouver un fichier CSS associe
export function findCssFiles(node = fileTree, list = []) {
    if (node.type === 'file' && node.name.endsWith('.css')) {
        list.push(node);
    }

    if (node.children) {
        for (const child of node.children) {
            findCssFiles(child, list);
        }
    }

    return list;
}

// Trouver un fichier JS associe
export function findJsFiles(node = fileTree, list = []) {
    if (node.type === 'file' && node.name.endsWith('.js')) {
        list.push(node);
    }

    if (node.children) {
        for (const child of node.children) {
            findJsFiles(child, list);
        }
    }

    return list;
}
