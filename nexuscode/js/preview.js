// ============================================
// PREVIEW.JS - Preview live + drag & drop
// ============================================

import * as FileSystem from './fileSystem.js';
import * as Editor from './editor.js';
import { debounce } from './utils.js';

let isPreviewOpen = false;
let isDragMode = false;
let autoRefresh = true;

// Toggle le panel de preview
export function togglePreview() {
    const panel = document.getElementById('previewPanel');
    const resize = document.getElementById('previewResize');
    const btn = document.getElementById('btnGoLive');

    if (!panel) return;

    isPreviewOpen = !isPreviewOpen;

    if (isPreviewOpen) {
        panel.classList.remove('hidden');
        resize.classList.remove('hidden');
        btn.classList.add('active');
        btn.textContent = '■ Stop';
        refresh();
    } else {
        panel.classList.add('hidden');
        resize.classList.add('hidden');
        btn.classList.remove('active');
        btn.textContent = '▶ Go Live';
    }
}

// Verifier si le preview est ouvert
export function isOpen() {
    return isPreviewOpen;
}

// Rafraichir le preview
export function refresh() {
    if (!isPreviewOpen) return;

    const iframe = document.getElementById('previewFrame');
    if (!iframe) return;

    // D'abord essayer le fichier actuellement ouvert dans l'editeur
    const currentFile = Editor.getCurrentFile();
    let htmlFile = null;

    if (currentFile && currentFile.name.endsWith('.html')) {
        htmlFile = currentFile;
    } else {
        // Sinon chercher le fichier HTML principal
        htmlFile = FileSystem.findMainHtmlFile();
    }

    if (!htmlFile) {
        iframe.srcdoc = `
            <html>
                <body style="font-family: sans-serif; padding: 40px; text-align: center; color: #666; background: #1a1a24;">
                    <h2 style="color: #00f0ff;">Aucun fichier HTML</h2>
                    <p style="color: #888;">Ouvrez ou creez un fichier .html pour voir le preview</p>
                </body>
            </html>
        `;
        return;
    }

    // S'assurer qu'on a le contenu a jour de l'editeur
    if (currentFile === htmlFile) {
        htmlFile.content = Editor.getContent();
    }

    // Construire le HTML avec les CSS et JS inlines
    let html = htmlFile.content || '';

    // Remplacer les liens CSS par le contenu inline
    const cssFiles = FileSystem.findCssFiles();
    for (const cssFile of cssFiles) {
        const linkPattern = new RegExp(`<link[^>]*href=["'][^"']*${cssFile.name}["'][^>]*>`, 'gi');
        html = html.replace(linkPattern, `<style>/* ${cssFile.name} */\n${cssFile.content}\n</style>`);
    }

    // Remplacer les scripts JS par le contenu inline
    const jsFiles = FileSystem.findJsFiles();
    for (const jsFile of jsFiles) {
        const scriptPattern = new RegExp(`<script[^>]*src=["'][^"']*${jsFile.name}["'][^>]*></script>`, 'gi');
        html = html.replace(scriptPattern, `<script>/* ${jsFile.name} */\n${jsFile.content}\n</script>`);
    }

    // Ajouter un script pour le mode drag & drop si actif
    if (isDragMode) {
        html = html.replace('</body>', `
            <script>
                (function() {
                    let selected = null;
                    let offsetX, offsetY;

                    document.body.style.cursor = 'move';

                    document.addEventListener('mousedown', (e) => {
                        if (e.target !== document.body && e.target !== document.documentElement) {
                            selected = e.target;
                            selected.style.position = 'relative';
                            selected.style.outline = '2px dashed #00f0ff';
                            const rect = selected.getBoundingClientRect();
                            offsetX = e.clientX - rect.left;
                            offsetY = e.clientY - rect.top;
                        }
                    });

                    document.addEventListener('mousemove', (e) => {
                        if (selected) {
                            selected.style.left = (e.clientX - offsetX) + 'px';
                            selected.style.top = (e.clientY - offsetY) + 'px';
                        }
                    });

                    document.addEventListener('mouseup', () => {
                        if (selected) {
                            selected.style.outline = '';
                        }
                        selected = null;
                    });
                })();
            </script>
        </body>`);
    }

    iframe.srcdoc = html;
}

// Rafraichir avec debounce pour le live reload
export const debouncedRefresh = debounce(refresh, 500);

// Toggle le mode drag & drop
export function toggleDragMode() {
    isDragMode = !isDragMode;

    const btn = document.getElementById('btnDragMode');
    if (btn) {
        btn.style.background = isDragMode ? 'var(--accent-cyan)' : '';
        btn.style.color = isDragMode ? 'var(--bg-primary)' : '';
    }

    refresh();
}

// Ouvrir dans un nouvel onglet
export function openInNewTab() {
    const htmlFile = FileSystem.findMainHtmlFile();
    if (!htmlFile) return;

    // Construire le HTML complet
    let html = htmlFile.content;

    const cssFiles = FileSystem.findCssFiles();
    for (const cssFile of cssFiles) {
        const linkPattern = new RegExp(`<link[^>]*href=["'][^"']*${cssFile.name}["'][^>]*>`, 'gi');
        html = html.replace(linkPattern, `<style>/* ${cssFile.name} */\n${cssFile.content}\n</style>`);
    }

    const jsFiles = FileSystem.findJsFiles();
    for (const jsFile of jsFiles) {
        const scriptPattern = new RegExp(`<script[^>]*src=["'][^"']*${jsFile.name}["'][^>]*></script>`, 'gi');
        html = html.replace(scriptPattern, `<script>/* ${jsFile.name} */\n${jsFile.content}\n</script>`);
    }

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
}

// Initialiser le listener pour l'auto-refresh
export function initDragDropListener() {
    // Ecouter les changements de l'editeur pour auto-refresh
    Editor.onChange((file) => {
        if (autoRefresh && isPreviewOpen) {
            // Verifier si c'est un fichier pertinent pour le preview
            if (file.name.endsWith('.html') || file.name.endsWith('.css') || file.name.endsWith('.js')) {
                debouncedRefresh();
            }
        }
    });

    // Setup resize handle
    const resize = document.getElementById('previewResize');
    const panel = document.getElementById('previewPanel');

    if (resize && panel) {
        let isResizing = false;

        resize.addEventListener('mousedown', () => {
            isResizing = true;
            resize.classList.add('active');
            document.body.style.cursor = 'col-resize';
        });

        document.addEventListener('mousemove', (e) => {
            if (!isResizing) return;

            const containerWidth = document.querySelector('.main-content').offsetWidth;
            const newWidth = containerWidth - e.clientX;
            panel.style.width = Math.max(300, Math.min(containerWidth * 0.7, newWidth)) + 'px';
        });

        document.addEventListener('mouseup', () => {
            if (isResizing) {
                isResizing = false;
                resize.classList.remove('active');
                document.body.style.cursor = '';
            }
        });
    }
}

// Activer/desactiver l'auto-refresh
export function setAutoRefresh(enabled) {
    autoRefresh = enabled;
}

// Obtenir le contenu du preview
export function getPreviewContent() {
    const iframe = document.getElementById('previewFrame');
    return iframe?.srcdoc || '';
}
