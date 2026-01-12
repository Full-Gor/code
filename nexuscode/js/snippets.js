// ============================================
// SNIPPETS.JS - Bibliotheque de blocs de code
// ============================================

import * as Editor from './editor.js';
import * as UI from './ui.js';

const SNIPPETS_STORAGE_KEY = 'nexuscode_snippets';
let snippets = [];

// Initialiser les snippets depuis localStorage
export function init() {
    loadSnippets();
    renderSnippetsList();
    setupSnippetsHeader();
}

// Charger les snippets depuis localStorage
function loadSnippets() {
    try {
        const saved = localStorage.getItem(SNIPPETS_STORAGE_KEY);
        if (saved) {
            snippets = JSON.parse(saved);
        } else {
            // Premier lancement : charger les snippets par defaut
            snippets = getDefaultSnippets();
            saveSnippets();
        }
    } catch (e) {
        console.error('Erreur chargement snippets:', e);
        snippets = getDefaultSnippets();
    }
}

// Snippets par defaut (modeles pre-installes)
function getDefaultSnippets() {
    return [
        // ===== STRUCTURES DE BASE =====
        {
            id: 'html-page',
            name: 'Page HTML',
            icon: '📄',
            category: 'html',
            code: `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Ma Page</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>

    <script src="script.js"></script>
</body>
</html>`
        },

        // ===== NAVBAR ANIMEE (composant complet) =====
        {
            id: 'navbar-animated',
            name: 'Navbar Animee',
            icon: '🔝',
            category: 'html',
            code: `<!-- ========== NAVBAR ANIMEE ========== -->
<!-- Dependencies: jQuery + FontAwesome (ajouter dans <head>) -->
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css">
<script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>

<!-- Styles -->
<style>
@import url("https://fonts.googleapis.com/css?family=Roboto");
.navbar-logo { padding: 15px; color: #fff; }
.navbar-mainbg { background-color: #5161ce; padding: 0px; }
#navbarSupportedContent { overflow: hidden; position: relative; }
#navbarSupportedContent ul { padding: 0px; margin: 0px; }
#navbarSupportedContent ul li a i { margin-right: 10px; }
#navbarSupportedContent li { list-style-type: none; float: left; }
#navbarSupportedContent ul li a {
    color: rgba(255, 255, 255, 0.5);
    text-decoration: none;
    font-size: 15px;
    display: block;
    padding: 20px 20px;
    transition-duration: 0.6s;
    transition-timing-function: cubic-bezier(0.68, -0.55, 0.265, 1.55);
    position: relative;
}
#navbarSupportedContent > ul > li.active > a {
    color: #5161ce;
    background-color: transparent;
    transition: all 0.7s;
}
.hori-selector {
    display: inline-block;
    position: absolute;
    height: 100%;
    top: 0px;
    left: 0px;
    transition-duration: 0.6s;
    transition-timing-function: cubic-bezier(0.68, -0.55, 0.265, 1.55);
    background-color: #fff;
    border-top-left-radius: 15px;
    border-top-right-radius: 15px;
    margin-top: 10px;
}
.hori-selector .right, .hori-selector .left {
    position: absolute;
    width: 25px;
    height: 25px;
    background-color: #fff;
    bottom: 10px;
}
.hori-selector .right { right: -25px; }
.hori-selector .left { left: -25px; }
.hori-selector .right:before, .hori-selector .left:before {
    content: "";
    position: absolute;
    width: 50px;
    height: 50px;
    border-radius: 50%;
    background-color: #5161ce;
}
.hori-selector .right:before { bottom: 0; right: -25px; }
.hori-selector .left:before { bottom: 0; left: -25px; }
@media (min-width: 992px) {
    .navbar-expand-custom { flex-flow: row nowrap; justify-content: flex-start; }
    .navbar-expand-custom .navbar-nav { flex-direction: row; }
    .navbar-expand-custom .navbar-toggler { display: none; }
    .navbar-expand-custom .navbar-collapse { display: flex !important; flex-basis: auto; }
}
@media (max-width: 991px) {
    #navbarSupportedContent ul li a { padding: 12px 30px; }
    .hori-selector { margin-top: 0px; margin-left: 10px; border-radius: 0; border-top-left-radius: 25px; border-bottom-left-radius: 25px; }
    .hori-selector .left, .hori-selector .right { right: 10px; }
    .hori-selector .left { top: -25px; left: auto; }
    .hori-selector .right { bottom: -25px; }
    .hori-selector .left:before { left: -25px; top: -25px; }
    .hori-selector .right:before { bottom: -25px; left: -25px; }
}
</style>

<!-- HTML -->
<nav class="navbar navbar-expand-custom navbar-mainbg">
    <a class="navbar-brand navbar-logo" href="#">Navbar</a>
    <button class="navbar-toggler" type="button">
        <i class="fas fa-bars text-white"></i>
    </button>
    <div class="collapse navbar-collapse" id="navbarSupportedContent">
        <ul class="navbar-nav ml-auto">
            <div class="hori-selector"><div class="left"></div><div class="right"></div></div>
            <li class="nav-item active">
                <a class="nav-link" href="#"><i class="fas fa-tachometer-alt"></i>Dashboard</a>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="#"><i class="far fa-address-book"></i>Address Book</a>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="#"><i class="far fa-clone"></i>Components</a>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="#"><i class="far fa-calendar-alt"></i>Calendar</a>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="#"><i class="far fa-chart-bar"></i>Charts</a>
            </li>
        </ul>
    </div>
</nav>

<!-- Script -->
<script>
(function() {
    function initNavbar() {
        var tabsNewAnim = $('#navbarSupportedContent');
        var activeItemNewAnim = tabsNewAnim.find('.active');
        if (!activeItemNewAnim.length) return;
        var activeWidthNewAnimHeight = activeItemNewAnim.innerHeight();
        var activeWidthNewAnimWidth = activeItemNewAnim.innerWidth();
        var itemPosNewAnimTop = activeItemNewAnim.position();
        var itemPosNewAnimLeft = activeItemNewAnim.position();
        $(".hori-selector").css({
            "top": itemPosNewAnimTop.top + "px",
            "left": itemPosNewAnimLeft.left + "px",
            "height": activeWidthNewAnimHeight + "px",
            "width": activeWidthNewAnimWidth + "px"
        });
    }
    $("#navbarSupportedContent").on("click", "li", function(e) {
        $('#navbarSupportedContent ul li').removeClass("active");
        $(this).addClass('active');
        var activeWidthNewAnimHeight = $(this).innerHeight();
        var activeWidthNewAnimWidth = $(this).innerWidth();
        var itemPosNewAnimTop = $(this).position();
        var itemPosNewAnimLeft = $(this).position();
        $(".hori-selector").css({
            "top": itemPosNewAnimTop.top + "px",
            "left": itemPosNewAnimLeft.left + "px",
            "height": activeWidthNewAnimHeight + "px",
            "width": activeWidthNewAnimWidth + "px"
        });
    });
    $(document).ready(function() { setTimeout(initNavbar); });
    $(window).on('resize', function() { setTimeout(initNavbar, 500); });
    $(".navbar-toggler").click(function() { $(".navbar-collapse").slideToggle(300); setTimeout(initNavbar); });
})();
</script>
<!-- ========== FIN NAVBAR ========== -->`
        },

        // ===== SIDEBAR TOGGLE (composant complet) =====
        {
            id: 'sidebar-toggle',
            name: 'Sidebar Toggle',
            icon: '📱',
            category: 'html',
            code: `<!-- ========== SIDEBAR TOGGLE ========== -->
<!-- Dependency: FontAwesome (ajouter dans <head>) -->
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css">

<!-- Styles -->
<style>
@import url("https://fonts.googleapis.com/css2?family=Rubik:wght@300;400;500;600;700&display=swap");
.btn-toggle-sidebar {
    padding: 10px 15px;
    background-color: #5a8dee;
    color: #fff;
    border: none;
    border-radius: 4px;
    cursor: pointer;
}
.btn-close-sidebar {
    padding: 5px 10px;
    background-color: #5a8dee;
    color: #fff;
    border: none;
    border-radius: 4px;
    cursor: pointer;
}
.sidebar {
    width: 280px;
    min-height: 100vh;
    box-shadow: 0px 4px 8px rgb(0 0 0 / 16%);
    background-color: #fff;
    position: fixed;
    top: 0;
    left: -100%;
    z-index: 1000;
    transition: 0.5s;
}
.sidebar.active { left: 0; }
.sd-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 15px;
    border-bottom: 1px solid #eee;
}
.sd-header h4 { margin: 0; }
.sidebar-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.4);
    transition: 0.5s;
    opacity: 0;
    visibility: hidden;
    z-index: 999;
}
.sidebar-overlay.active { opacity: 1; visibility: visible; }
.sd-body { padding: 15px; max-height: calc(100vh - 67px); overflow-x: hidden; }
.sd-body ul { display: block; width: 100%; margin: 0; padding: 0; }
.sd-body ul li { list-style: none; margin-bottom: 8px; }
.sd-body ul li .sd-link {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 10px 16px;
    color: #475f7b;
    background-color: #e5e8ec;
    border-radius: 4px;
    cursor: pointer;
    text-decoration: none;
    transition: 0.3s;
}
.sd-body ul li .sd-link:hover { background-color: #5a8dee; color: #fff; }
</style>

<!-- HTML -->
<button class="btn-toggle-sidebar" id="toggleSidebar">
    <i class="fa fa-bars"></i> Menu
</button>

<div class="sidebar" id="sidebar">
    <div class="sd-header">
        <h4>Menu</h4>
        <button class="btn-close-sidebar" id="closeSidebar">
            <i class="fa fa-times"></i>
        </button>
    </div>
    <div class="sd-body">
        <ul>
            <li><a class="sd-link" href="#"><i class="fa fa-home"></i>Accueil</a></li>
            <li><a class="sd-link" href="#"><i class="fa fa-user"></i>Profil</a></li>
            <li><a class="sd-link" href="#"><i class="fa fa-cog"></i>Parametres</a></li>
            <li><a class="sd-link" href="#"><i class="fa fa-envelope"></i>Messages</a></li>
            <li><a class="sd-link" href="#"><i class="fa fa-bell"></i>Notifications</a></li>
            <li><a class="sd-link" href="#"><i class="fa fa-sign-out-alt"></i>Deconnexion</a></li>
        </ul>
    </div>
</div>
<div class="sidebar-overlay" id="sidebarOverlay"></div>

<!-- Script -->
<script>
(function() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const toggleBtn = document.getElementById('toggleSidebar');
    const closeBtn = document.getElementById('closeSidebar');

    function openSidebar() {
        sidebar.classList.add('active');
        overlay.classList.add('active');
    }
    function closeSidebar() {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
    }

    if (toggleBtn) toggleBtn.addEventListener('click', openSidebar);
    if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
    if (overlay) overlay.addEventListener('click', closeSidebar);
})();
</script>
<!-- ========== FIN SIDEBAR ========== -->`
        }
    ];
}

// Sauvegarder les snippets dans localStorage
function saveSnippets() {
    try {
        localStorage.setItem(SNIPPETS_STORAGE_KEY, JSON.stringify(snippets));
    } catch (e) {
        console.error('Erreur sauvegarde snippets:', e);
    }
}

// Configurer le header de la section snippets
function setupSnippetsHeader() {
    const section = document.getElementById('snippetsSection');
    if (!section) return;

    const header = section.querySelector('.sidebar-header');
    if (!header) return;

    // Ajouter le bouton "+" pour nouveau snippet
    let actions = header.querySelector('.sidebar-actions');
    if (!actions) {
        actions = document.createElement('div');
        actions.className = 'sidebar-actions';
        header.insertBefore(actions, header.querySelector('.collapse-icon'));
    }

    actions.innerHTML = `
        <button class="icon-btn" id="btnNewSnippet" title="Nouveau bloc">+</button>
    `;

    document.getElementById('btnNewSnippet')?.addEventListener('click', (e) => {
        e.stopPropagation();
        showSnippetEditor();
    });
}

// Rendre la liste des snippets
function renderSnippetsList() {
    const container = document.getElementById('snippetsList');
    if (!container) return;

    if (snippets.length === 0) {
        container.innerHTML = `
            <div style="text-align:center;padding:20px;color:var(--text-muted);font-size:12px;">
                <p>Aucun bloc de code</p>
                <button class="btn secondary" id="btnAddFirstSnippet" style="margin-top:10px;padding:6px 12px;font-size:11px;">
                    + Ajouter un bloc
                </button>
            </div>
        `;
        document.getElementById('btnAddFirstSnippet')?.addEventListener('click', showSnippetEditor);
        return;
    }

    // Grouper par categorie
    const categories = {};
    for (const snippet of snippets) {
        const cat = snippet.category || 'other';
        if (!categories[cat]) categories[cat] = [];
        categories[cat].push(snippet);
    }

    let html = '';
    for (const [category, items] of Object.entries(categories)) {
        html += `<div class="snippet-category">
            <div class="snippet-category-title">${getCategoryLabel(category)}</div>`;

        for (const snippet of items) {
            html += `
                <div class="snippet-item" data-id="${snippet.id}" title="${snippet.name}">
                    <span class="snippet-icon">${snippet.icon || '📄'}</span>
                    <span class="snippet-name">${snippet.name}</span>
                    <span class="snippet-insert">Insert</span>
                </div>`;
        }
        html += '</div>';
    }

    container.innerHTML = html;

    // Event listeners
    container.querySelectorAll('.snippet-item').forEach(item => {
        // Clic gauche = inserer
        item.addEventListener('click', () => {
            const id = item.dataset.id;
            insertSnippet(id);
        });

        // Clic droit = menu contextuel
        item.addEventListener('contextmenu', async (e) => {
            e.preventDefault();
            const id = item.dataset.id;
            const action = await UI.showContextMenu(e, [
                { label: 'Inserer', action: 'insert', icon: '📋' },
                { label: 'Modifier', action: 'edit', icon: '✏️' },
                { divider: true },
                { label: 'Supprimer', action: 'delete', icon: '🗑️', danger: true }
            ]);

            switch (action) {
                case 'insert': insertSnippet(id); break;
                case 'edit': editSnippet(id); break;
                case 'delete': deleteSnippet(id); break;
            }
        });
    });
}

// Label pour les categories
function getCategoryLabel(category) {
    const labels = {
        html: '🟠 HTML',
        css: '🔵 CSS',
        js: '🟡 JavaScript',
        react: '⚛️ React',
        vue: '💚 Vue',
        php: '🐘 PHP',
        other: '📦 Autres'
    };
    return labels[category] || category;
}

// Afficher l'editeur de snippet (nouveau ou modification)
async function showSnippetEditor(existingSnippet = null) {
    const isEdit = !!existingSnippet;
    const title = isEdit ? '✏️ Modifier le bloc' : '➕ Nouveau bloc de code';

    const result = await UI.showModal(
        title,
        `
        <div style="display:flex;flex-direction:column;gap:12px;">
            <div>
                <label style="font-size:12px;color:var(--text-secondary);display:block;margin-bottom:4px;">Nom</label>
                <input type="text" class="modal-input" id="snippetName" placeholder="Ex: Navbar Bootstrap"
                    value="${existingSnippet?.name || ''}" style="margin-bottom:0;">
            </div>
            <div style="display:flex;gap:12px;">
                <div style="flex:1;">
                    <label style="font-size:12px;color:var(--text-secondary);display:block;margin-bottom:4px;">Categorie</label>
                    <select class="modal-input" id="snippetCategory" style="margin-bottom:0;">
                        <option value="html" ${existingSnippet?.category === 'html' ? 'selected' : ''}>HTML</option>
                        <option value="css" ${existingSnippet?.category === 'css' ? 'selected' : ''}>CSS</option>
                        <option value="js" ${existingSnippet?.category === 'js' ? 'selected' : ''}>JavaScript</option>
                        <option value="react" ${existingSnippet?.category === 'react' ? 'selected' : ''}>React</option>
                        <option value="vue" ${existingSnippet?.category === 'vue' ? 'selected' : ''}>Vue</option>
                        <option value="php" ${existingSnippet?.category === 'php' ? 'selected' : ''}>PHP</option>
                        <option value="other" ${existingSnippet?.category === 'other' ? 'selected' : ''}>Autre</option>
                    </select>
                </div>
                <div style="width:80px;">
                    <label style="font-size:12px;color:var(--text-secondary);display:block;margin-bottom:4px;">Icone</label>
                    <input type="text" class="modal-input" id="snippetIcon" placeholder="📄"
                        value="${existingSnippet?.icon || ''}" style="margin-bottom:0;text-align:center;">
                </div>
            </div>
            <div>
                <label style="font-size:12px;color:var(--text-secondary);display:block;margin-bottom:4px;">Code</label>
                <textarea class="modal-input" id="snippetCode" placeholder="Collez votre code HTML/CSS/JS ici..."
                    style="margin-bottom:0;min-height:200px;font-family:monospace;font-size:12px;resize:vertical;">${existingSnippet?.code || ''}</textarea>
            </div>
        </div>
        `,
        [
            { label: 'Annuler', action: 'cancel' },
            { label: isEdit ? 'Enregistrer' : 'Creer', action: 'confirm', primary: true }
        ]
    );

    if (result.action === 'confirm') {
        const name = document.getElementById('snippetName')?.value.trim();
        const category = document.getElementById('snippetCategory')?.value;
        const icon = document.getElementById('snippetIcon')?.value.trim() || '📄';
        const code = document.getElementById('snippetCode')?.value;

        if (!name) {
            UI.error('Le nom est requis');
            return;
        }
        if (!code) {
            UI.error('Le code est requis');
            return;
        }

        if (isEdit) {
            // Modifier
            existingSnippet.name = name;
            existingSnippet.category = category;
            existingSnippet.icon = icon;
            existingSnippet.code = code;
            UI.success('Bloc modifie');
        } else {
            // Creer
            const newSnippet = {
                id: generateId(),
                name,
                category,
                icon,
                code
            };
            snippets.push(newSnippet);
            UI.success('Bloc cree');
        }

        saveSnippets();
        renderSnippetsList();
    }
}

// Modifier un snippet
function editSnippet(id) {
    const snippet = snippets.find(s => s.id === id);
    if (snippet) {
        showSnippetEditor(snippet);
    }
}

// Supprimer un snippet
async function deleteSnippet(id) {
    const snippet = snippets.find(s => s.id === id);
    if (!snippet) return;

    if (await UI.confirm(`Supprimer "${snippet.name}" ?`)) {
        snippets = snippets.filter(s => s.id !== id);
        saveSnippets();
        renderSnippetsList();
        UI.success('Bloc supprime');
    }
}

// Inserer un snippet dans l'editeur
export function insertSnippet(id) {
    const snippet = snippets.find(s => s.id === id);
    if (!snippet) return;

    Editor.insertAtCursor(snippet.code);
    UI.success(`${snippet.name} insere`);
}

// Generer un ID unique
function generateId() {
    return 'snip_' + Math.random().toString(36).substring(2, 9);
}

// Ajouter un snippet programmatiquement
export function addSnippet(snippet) {
    if (!snippet.id) snippet.id = generateId();
    snippets.push(snippet);
    saveSnippets();
    renderSnippetsList();
}

// Obtenir tous les snippets
export function getSnippets() {
    return snippets;
}

// Importer des snippets (fusion)
export function importSnippets(newSnippets) {
    for (const snippet of newSnippets) {
        if (!snippet.id) snippet.id = generateId();
        // Eviter les doublons par nom
        if (!snippets.some(s => s.name === snippet.name)) {
            snippets.push(snippet);
        }
    }
    saveSnippets();
    renderSnippetsList();
    UI.success(`${newSnippets.length} bloc(s) importe(s)`);
}

// Exporter les snippets en JSON
export function exportSnippets() {
    const json = JSON.stringify(snippets, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nexuscode-snippets.json';
    a.click();
    URL.revokeObjectURL(url);
}

// Rechercher des snippets
export function searchSnippets(query) {
    const q = query.toLowerCase();
    return snippets.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
}
