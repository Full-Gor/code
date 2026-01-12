// ============================================
// UTILS.JS - Fonctions utilitaires
// ============================================

export function debounce(fn, delay) {
    let timeoutId;
    return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn(...args), delay);
    };
}

export function throttle(fn, delay) {
    let lastCall = 0;
    return (...args) => {
        const now = Date.now();
        if (now - lastCall >= delay) {
            lastCall = now;
            fn(...args);
        }
    };
}

export function getFileExtension(filename) {
    const parts = filename.split('.');
    return parts.length > 1 ? parts.pop().toLowerCase() : '';
}

export function getFileIcon(filename) {
    const ext = getFileExtension(filename);
    const icons = {
        html: '🟠', htm: '🟠',
        css: '🔵', scss: '🟣', sass: '🟣', less: '🟣',
        js: '🟡', mjs: '🟡',
        jsx: '⚛️', tsx: '⚛️',
        ts: '🔷',
        json: '📋',
        php: '🐘',
        py: '🐍',
        md: '📝', markdown: '📝',
        sql: '🗃️',
        xml: '📰', svg: '🎨',
        yml: '⚙️', yaml: '⚙️',
        sh: '💻', bash: '💻', zsh: '💻',
        env: '🔐',
        gitignore: '📛',
        txt: '📄',
        log: '📜',
        vue: '💚',
        go: '🔵',
        rs: '🦀',
        java: '☕',
        c: '🔧', cpp: '🔧', h: '🔧',
        rb: '💎',
        swift: '🧡'
    };
    return icons[ext] || '📄';
}

export function getModeForFile(filename) {
    const ext = getFileExtension(filename);
    const modes = {
        html: 'htmlmixed', htm: 'htmlmixed',
        css: 'css', scss: 'text/x-scss', sass: 'sass', less: 'text/x-less',
        js: 'javascript', mjs: 'javascript',
        jsx: 'jsx',
        ts: { name: 'javascript', typescript: true },
        tsx: { name: 'jsx', typescript: true },
        json: { name: 'javascript', json: true },
        php: 'php',
        py: 'python',
        md: 'markdown', markdown: 'markdown',
        xml: 'xml', svg: 'xml',
        sql: 'sql',
        sh: 'shell', bash: 'shell', zsh: 'shell',
        yml: 'yaml', yaml: 'yaml',
        c: 'text/x-csrc',
        cpp: 'text/x-c++src',
        h: 'text/x-csrc',
        java: 'text/x-java',
        go: 'text/x-go',
        rs: 'text/x-rustsrc',
        rb: 'text/x-ruby'
    };
    return modes[ext] || 'text/plain';
}

export function getLanguageName(filename) {
    const ext = getFileExtension(filename);
    const names = {
        html: 'HTML', htm: 'HTML',
        css: 'CSS', scss: 'SCSS', sass: 'Sass', less: 'Less',
        js: 'JavaScript', mjs: 'JavaScript',
        jsx: 'JSX', tsx: 'TSX',
        ts: 'TypeScript',
        json: 'JSON',
        php: 'PHP',
        py: 'Python',
        md: 'Markdown', markdown: 'Markdown',
        xml: 'XML', svg: 'SVG',
        sql: 'SQL',
        sh: 'Shell', bash: 'Bash', zsh: 'Zsh',
        yml: 'YAML', yaml: 'YAML',
        txt: 'Text',
        c: 'C', cpp: 'C++', h: 'C Header',
        java: 'Java',
        go: 'Go',
        rs: 'Rust',
        rb: 'Ruby',
        swift: 'Swift',
        vue: 'Vue'
    };
    return names[ext] || 'Texte';
}

export function generateId() {
    return Math.random().toString(36).substring(2, 9);
}

export function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

export function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export function isImageFile(filename) {
    const ext = getFileExtension(filename);
    return ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'ico', 'bmp'].includes(ext);
}

export function isBinaryFile(filename) {
    const ext = getFileExtension(filename);
    const binaryExts = [
        'png', 'jpg', 'jpeg', 'gif', 'webp', 'ico', 'bmp',
        'pdf', 'zip', 'rar', 'tar', 'gz', '7z',
        'exe', 'dll', 'so', 'dylib',
        'mp3', 'mp4', 'wav', 'avi', 'mov', 'mkv',
        'ttf', 'otf', 'woff', 'woff2', 'eot'
    ];
    return binaryExts.includes(ext);
}
