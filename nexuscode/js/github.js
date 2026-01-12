// ============================================
// GITHUB.JS - Integration GitHub API
// ============================================

import * as UI from './ui.js';
import * as FileSystem from './fileSystem.js';

let githubToken = null;
let githubUser = null;
let currentRepo = null;

// Charger le token sauvegarde
export function init() {
    githubToken = localStorage.getItem('github_token');
    if (githubToken) {
        verifyToken();
    }
}

// Verifier le token
async function verifyToken() {
    try {
        const response = await fetch('https://api.github.com/user', {
            headers: { 'Authorization': `token ${githubToken}` }
        });
        if (response.ok) {
            githubUser = await response.json();
            updateGitStatus();
        } else {
            githubToken = null;
            localStorage.removeItem('github_token');
        }
    } catch (e) {
        console.error('Erreur verification token:', e);
    }
}

// Modal de connexion
export async function connect() {
    const result = await UI.showModal(
        '🔗 Connexion GitHub',
        `<p style="margin-bottom:12px;font-size:13px;color:var(--text-secondary)">
            Creez un token sur <a href="https://github.com/settings/tokens" target="_blank" style="color:var(--accent-cyan)">github.com/settings/tokens</a><br>
            Permissions requises : <strong>repo</strong>
        </p>
        <input type="password" class="modal-input" placeholder="ghp_xxxxxxxxxxxx" id="githubToken">`,
        [
            { label: 'Annuler', action: 'cancel' },
            { label: 'Connecter', action: 'confirm', primary: true }
        ]
    );

    if (result.action === 'confirm' && result.value) {
        githubToken = result.value;
        localStorage.setItem('github_token', githubToken);
        await verifyToken();

        if (githubUser) {
            UI.success(`Connecte en tant que ${githubUser.login}`);
        } else {
            UI.error('Token invalide');
        }
    }
}

// Deconnexion
export function disconnect() {
    githubToken = null;
    githubUser = null;
    currentRepo = null;
    localStorage.removeItem('github_token');
    updateGitStatus();
    UI.info('Deconnecte de GitHub');
}

// Cloner un repo
export async function clone() {
    if (!githubToken) {
        UI.error('Veuillez vous connecter a GitHub d\'abord');
        return;
    }

    const result = await UI.showModal(
        '📥 Cloner un repository',
        `<input type="text" class="modal-input" placeholder="https://github.com/user/repo" id="repoUrl">
         <p style="font-size:12px;color:var(--text-secondary)">⚠️ Ceci remplacera le projet actuel</p>`,
        [
            { label: 'Annuler', action: 'cancel' },
            { label: 'Cloner', action: 'confirm', primary: true }
        ]
    );

    if (result.action !== 'confirm' || !result.value) return;

    const match = result.value.match(/github\.com\/([^\/]+)\/([^\/\?#]+)/);
    if (!match) {
        UI.error('URL invalide');
        return;
    }

    const [, owner, repo] = match;
    const repoName = repo.replace('.git', '');

    UI.showLoading('Clonage en cours...');

    try {
        // Essayer d'abord avec main, puis master
        let treeData = null;
        let branch = 'main';

        try {
            const treeRes = await fetch(
                `https://api.github.com/repos/${owner}/${repoName}/git/trees/main?recursive=1`,
                { headers: { 'Authorization': `token ${githubToken}` } }
            );
            if (treeRes.ok) {
                treeData = await treeRes.json();
            }
        } catch (e) {}

        if (!treeData) {
            branch = 'master';
            const treeMaster = await fetch(
                `https://api.github.com/repos/${owner}/${repoName}/git/trees/master?recursive=1`,
                { headers: { 'Authorization': `token ${githubToken}` } }
            );
            if (!treeMaster.ok) throw new Error('Repository introuvable');
            treeData = await treeMaster.json();
        }

        // Construire la structure de fichiers
        const newTree = {
            name: repoName,
            type: 'folder',
            expanded: true,
            children: [],
            github: { owner, repo: repoName, branch }
        };

        // Telecharger chaque fichier (limite a 50 pour eviter trop de requetes)
        const files = treeData.tree.filter(item =>
            item.type === 'blob' &&
            item.size < 100000 && // Max 100KB
            !item.path.includes('node_modules') &&
            !item.path.includes('.git/')
        ).slice(0, 50);

        for (const item of files) {
            try {
                const contentRes = await fetch(
                    `https://api.github.com/repos/${owner}/${repoName}/contents/${item.path}?ref=${branch}`,
                    { headers: { 'Authorization': `token ${githubToken}` } }
                );
                if (contentRes.ok) {
                    const contentData = await contentRes.json();
                    try {
                        const content = atob(contentData.content);
                        addFileToTree(newTree, item.path, content, contentData.sha);
                    } catch (e) {
                        // Fichier binaire, ignorer
                    }
                }
            } catch (e) {
                console.warn(`Impossible de charger ${item.path}`);
            }
        }

        FileSystem.setFileTree(newTree);
        currentRepo = { owner, repo: repoName, branch };

        UI.success(`Repository ${repoName} clone !`);
        updateGitStatus();

        // Retourner le nouveau tree pour que app.js puisse rafraichir l'affichage
        return newTree;

    } catch (e) {
        UI.error('Erreur: ' + e.message);
    } finally {
        UI.hideLoading();
    }
}

// Ajouter un fichier a l'arborescence
function addFileToTree(tree, path, content, sha) {
    const parts = path.split('/');
    let current = tree;

    for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        const isFile = i === parts.length - 1;

        if (isFile) {
            if (!current.children) current.children = [];
            current.children.push({
                name: part,
                type: 'file',
                content,
                sha,
                modified: false
            });
        } else {
            if (!current.children) current.children = [];
            let folder = current.children.find(c => c.name === part && c.type === 'folder');
            if (!folder) {
                folder = { name: part, type: 'folder', expanded: false, children: [] };
                current.children.push(folder);
            }
            current = folder;
        }
    }
}

// Commit et push
export async function commitAndPush() {
    if (!githubToken || !currentRepo) {
        UI.error('Pas de repository GitHub connecte');
        return;
    }

    const modifiedFiles = FileSystem.getModifiedFiles();
    if (modifiedFiles.length === 0) {
        UI.info('Aucune modification a commiter');
        return;
    }

    const result = await UI.showModal(
        '✅ Commit & Push',
        `<p style="margin-bottom:12px;font-size:13px;color:var(--text-secondary)">
            ${modifiedFiles.length} fichier(s) modifie(s)
        </p>
        <input type="text" class="modal-input" placeholder="Message du commit" id="commitMsg">`,
        [
            { label: 'Annuler', action: 'cancel' },
            { label: 'Commit & Push', action: 'confirm', primary: true }
        ]
    );

    if (result.action !== 'confirm' || !result.value) return;

    const message = result.value;
    const { owner, repo, branch } = currentRepo;

    UI.showLoading('Push en cours...');

    try {
        for (const file of modifiedFiles) {
            const path = getFilePath(file);
            // Encoder en base64 de maniere compatible UTF-8
            const content = btoa(unescape(encodeURIComponent(file.content)));

            const body = {
                message: `${message} - ${file.name}`,
                content,
                branch
            };
            if (file.sha) body.sha = file.sha;

            const response = await fetch(
                `https://api.github.com/repos/${owner}/${repo}/contents/${path}`,
                {
                    method: 'PUT',
                    headers: {
                        'Authorization': `token ${githubToken}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(body)
                }
            );

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Erreur push');
            }

            const data = await response.json();
            file.sha = data.content.sha;
            file.modified = false;
        }

        UI.success('Push reussi !');

    } catch (e) {
        UI.error('Erreur: ' + e.message);
    } finally {
        UI.hideLoading();
    }
}

// Pull
export async function pull() {
    if (!currentRepo) {
        UI.error('Pas de repository connecte');
        return;
    }

    if (await UI.confirm('Cela ecrasera vos modifications locales. Continuer ?')) {
        return await clone();
    }
}

// Mettre a jour le statut Git dans l'UI
function updateGitStatus() {
    const statusEl = document.getElementById('statusGit');
    if (!statusEl) return;

    if (githubUser && currentRepo) {
        statusEl.textContent = `⎇ ${currentRepo.branch} | ${currentRepo.repo}`;
    } else if (githubUser) {
        statusEl.textContent = `👤 ${githubUser.login}`;
    } else {
        statusEl.textContent = '';
    }
}

// Helper pour obtenir le chemin d'un fichier
function getFilePath(file) {
    // Chercher le chemin complet dans l'arbre
    const tree = FileSystem.getFileTree();

    function findPath(node, targetFile, currentPath = '') {
        if (node === targetFile) {
            return currentPath;
        }
        if (node.children) {
            for (const child of node.children) {
                const path = findPath(child, targetFile, currentPath ? `${currentPath}/${child.name}` : child.name);
                if (path) return path;
            }
        }
        return null;
    }

    return findPath(tree, file) || file.name;
}

// Est connecte ?
export function isConnected() {
    return !!githubToken && !!githubUser;
}

// Obtenir l'utilisateur connecte
export function getUser() {
    return githubUser;
}

// Obtenir le repo actuel
export function getCurrentRepo() {
    return currentRepo;
}
