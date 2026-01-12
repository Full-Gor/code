// ============================================
// UI.JS - Interface utilisateur
// ============================================

// ============ MODALS ============

export function showModal(title, content, buttons = []) {
    const overlay = document.getElementById('modalOverlay');
    const modal = document.getElementById('modal');

    let buttonsHtml = buttons.map(b =>
        `<button class="btn ${b.primary ? 'primary' : 'secondary'}" data-action="${b.action}">${b.label}</button>`
    ).join('');

    modal.innerHTML = `
        <h3>${title}</h3>
        ${content}
        <div class="modal-buttons">${buttonsHtml}</div>
    `;

    overlay.classList.remove('hidden');

    const input = modal.querySelector('input');
    if (input) setTimeout(() => input.focus(), 50);

    return new Promise((resolve) => {
        const handleClick = (e) => {
            const action = e.target.dataset.action;
            if (action) {
                overlay.classList.add('hidden');
                modal.onclick = null;
                document.removeEventListener('keydown', handleKeydown);
                resolve({ action, value: modal.querySelector('input')?.value });
            }
        };

        const handleKeydown = (e) => {
            if (e.key === 'Escape') {
                overlay.classList.add('hidden');
                modal.onclick = null;
                document.removeEventListener('keydown', handleKeydown);
                resolve({ action: 'cancel' });
            }
            if (e.key === 'Enter' && input) {
                overlay.classList.add('hidden');
                modal.onclick = null;
                document.removeEventListener('keydown', handleKeydown);
                resolve({ action: 'confirm', value: input.value });
            }
        };

        modal.onclick = handleClick;
        document.addEventListener('keydown', handleKeydown);
    });
}

// Modal pour nouveau fichier
export async function promptNewFile() {
    const result = await showModal(
        '📄 Nouveau fichier',
        '<input type="text" class="modal-input" placeholder="nom-du-fichier.html" id="newFileName">',
        [
            { label: 'Annuler', action: 'cancel' },
            { label: 'Creer', action: 'confirm', primary: true }
        ]
    );
    return result.action === 'confirm' ? result.value : null;
}

// Modal pour nouveau dossier
export async function promptNewFolder() {
    const result = await showModal(
        '📁 Nouveau dossier',
        '<input type="text" class="modal-input" placeholder="nom-du-dossier" id="newFolderName">',
        [
            { label: 'Annuler', action: 'cancel' },
            { label: 'Creer', action: 'confirm', primary: true }
        ]
    );
    return result.action === 'confirm' ? result.value : null;
}

// Modal de confirmation
export async function confirm(message) {
    const result = await showModal(
        '⚠️ Confirmation',
        `<p>${message}</p>`,
        [
            { label: 'Annuler', action: 'cancel' },
            { label: 'Confirmer', action: 'confirm', primary: true }
        ]
    );
    return result.action === 'confirm';
}

// Modal de prompt generique
export async function prompt(title, placeholder = '', defaultValue = '') {
    const result = await showModal(
        title,
        `<input type="text" class="modal-input" placeholder="${placeholder}" value="${defaultValue}">`,
        [
            { label: 'Annuler', action: 'cancel' },
            { label: 'OK', action: 'confirm', primary: true }
        ]
    );
    return result.action === 'confirm' ? result.value : null;
}

export function hideModal() {
    document.getElementById('modalOverlay')?.classList.add('hidden');
}

// ============ NOTIFICATIONS ============

export function notify(message, type = 'info', duration = 3000) {
    const container = document.getElementById('notifications');
    if (!container) return;

    const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };

    const notif = document.createElement('div');
    notif.className = `notification ${type}`;
    notif.innerHTML = `<span>${icons[type] || ''}</span> ${message}`;

    container.appendChild(notif);

    setTimeout(() => {
        notif.style.opacity = '0';
        notif.style.transform = 'translateX(100px)';
        setTimeout(() => notif.remove(), 300);
    }, duration);
}

export function success(message) { notify(message, 'success'); }
export function error(message) { notify(message, 'error', 5000); }
export function info(message) { notify(message, 'info'); }
export function warning(message) { notify(message, 'warning'); }

// ============ CONTEXT MENU ============

export function showContextMenu(e, items) {
    e.preventDefault();

    const menu = document.getElementById('contextMenu');
    menu.innerHTML = items.map(item => {
        if (item.divider) return '<div class="context-menu-divider"></div>';
        return `<div class="context-menu-item ${item.danger ? 'danger' : ''}" data-action="${item.action}">${item.icon || ''} ${item.label}</div>`;
    }).join('');

    menu.style.left = Math.min(e.clientX, window.innerWidth - 200) + 'px';
    menu.style.top = Math.min(e.clientY, window.innerHeight - 300) + 'px';
    menu.classList.remove('hidden');

    return new Promise(resolve => {
        const handler = (ev) => {
            const action = ev.target.dataset?.action;
            menu.classList.add('hidden');
            document.removeEventListener('click', handler);
            resolve(action || null);
        };
        setTimeout(() => document.addEventListener('click', handler), 0);
    });
}

export function hideContextMenu() {
    document.getElementById('contextMenu')?.classList.add('hidden');
}

// ============ MENUS DROPDOWN ============

export function initMenus() {
    // Menu Fichier
    document.getElementById('fileMenu').innerHTML = `
        <div class="dropdown-item" data-action="newFile">📄 Nouveau fichier <span class="shortcut">Ctrl+N</span></div>
        <div class="dropdown-item" data-action="newFolder">📁 Nouveau dossier <span class="shortcut">Ctrl+Shift+N</span></div>
        <div class="dropdown-divider"></div>
        <div class="dropdown-item" data-action="openFolder">📂 Ouvrir dossier... <span class="shortcut">Ctrl+K O</span></div>
        <div class="dropdown-item" data-action="openFile">📄 Ouvrir fichier... <span class="shortcut">Ctrl+O</span></div>
        <div class="dropdown-divider"></div>
        <div class="dropdown-item" data-action="save">💾 Enregistrer <span class="shortcut">Ctrl+S</span></div>
        <div class="dropdown-item" data-action="saveAs">📥 Enregistrer sous...</div>
        <div class="dropdown-item" data-action="downloadProject">📦 Telecharger le projet</div>
        <div class="dropdown-divider"></div>
        <div class="dropdown-item" data-action="closeFolder">🚪 Fermer le dossier</div>
    `;

    // Menu Edition
    document.getElementById('editMenu').innerHTML = `
        <div class="dropdown-item" data-action="undo">↩️ Annuler <span class="shortcut">Ctrl+Z</span></div>
        <div class="dropdown-item" data-action="redo">↪️ Retablir <span class="shortcut">Ctrl+Y</span></div>
        <div class="dropdown-divider"></div>
        <div class="dropdown-item" data-action="find">🔍 Rechercher <span class="shortcut">Ctrl+F</span></div>
        <div class="dropdown-item" data-action="replace">🔄 Remplacer <span class="shortcut">Ctrl+H</span></div>
        <div class="dropdown-divider"></div>
        <div class="dropdown-item" data-action="format">✨ Formater le document</div>
    `;

    // Menu Affichage
    document.getElementById('viewMenu').innerHTML = `
        <div class="dropdown-item" data-action="togglePreview">🌐 Preview Live <span class="shortcut">Ctrl+Shift+P</span></div>
        <div class="dropdown-item" data-action="toggleSidebar">📁 Sidebar <span class="shortcut">Ctrl+B</span></div>
        <div class="dropdown-divider"></div>
        <div class="dropdown-item" data-action="zoomIn">🔍+ Zoom + <span class="shortcut">Ctrl++</span></div>
        <div class="dropdown-item" data-action="zoomOut">🔍- Zoom - <span class="shortcut">Ctrl+-</span></div>
    `;

    // Menu GitHub
    document.getElementById('gitMenu').innerHTML = `
        <div class="dropdown-item" data-action="gitConnect">🔗 Connexion GitHub</div>
        <div class="dropdown-divider"></div>
        <div class="dropdown-item" data-action="gitClone">📥 Cloner un repo</div>
        <div class="dropdown-item" data-action="gitPull">⬇️ Pull</div>
        <div class="dropdown-item" data-action="gitCommit">✅ Commit</div>
        <div class="dropdown-item" data-action="gitPush">⬆️ Push</div>
    `;
}

// ============ LOADING ============

export function showLoading(message = 'Chargement...') {
    let loader = document.getElementById('loader');
    if (!loader) {
        loader = document.createElement('div');
        loader.id = 'loader';
        document.body.appendChild(loader);
    }
    loader.innerHTML = `<div>⏳ ${message}</div>`;
    loader.style.display = 'flex';
}

export function hideLoading() {
    document.getElementById('loader')?.remove();
}

// ============ SIDEBAR TOGGLE ============

export function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const resize = document.getElementById('sidebarResize');
    sidebar.classList.toggle('hidden');
    resize.classList.toggle('hidden');
}

// ============ THEME ============

export function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('nexuscode_theme', theme);
}

export function loadTheme() {
    const theme = localStorage.getItem('nexuscode_theme') || 'cyberpunk';
    document.documentElement.setAttribute('data-theme', theme);
    const select = document.getElementById('themeSelect');
    if (select) select.value = theme;
}

// ============ SIDEBAR SECTIONS ============

export function initSidebarSections() {
    document.querySelectorAll('.sidebar-header[data-toggle]').forEach(header => {
        header.addEventListener('click', () => {
            const sectionId = header.getAttribute('data-toggle');
            const section = document.getElementById(sectionId);
            if (section) {
                section.classList.toggle('collapsed');
            }
        });
    });
}
