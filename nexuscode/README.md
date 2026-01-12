# NexusCode Editor

Editeur de code web moderne avec preview en temps reel, themes cyberpunk et design responsive.

## Fonctionnalites

- **Editeur de code** avec CodeMirror 5 (coloration syntaxique, autocompletion, pliage de code)
- **Live Preview** du HTML/CSS/JS en temps reel
- **Explorateur de fichiers** avec arborescence complete
- **Systeme d'onglets** pour editer plusieurs fichiers
- **Snippets pre-installes** (Navbar, Sidebar) a inserer dans vos pages
- **5 themes cyberpunk** : Cyberpunk 2077, Neon Genesis, Synthwave, Tokyo Night, Dracula
- **Integration GitHub** pour cloner et pusher des repos
- **Sauvegarde automatique** dans localStorage
- **Design responsive** adapte mobile/tablette/desktop

## Langages supportes

HTML, CSS, JavaScript, JSX, PHP, Python, Markdown, SQL, YAML, Shell, C/C++/Java

## Raccourcis clavier

| Raccourci | Action |
|-----------|--------|
| Ctrl+S | Sauvegarder |
| Ctrl+N | Nouveau fichier |
| Ctrl+O | Ouvrir fichier |
| Ctrl+W | Fermer onglet |
| Ctrl+B | Toggle sidebar |
| Ctrl+Shift+P | Toggle preview |
| Ctrl+Tab | Onglet suivant |
| Ctrl+G | Aller a la ligne |
| Ctrl+F | Rechercher |
| Ctrl+/ | Commenter/Decommenter |
| Alt+1-9 | Aller a l'onglet N |

## Installation

1. Cloner le repo
2. Ouvrir `index.html` dans un navigateur

Ou utiliser un serveur local :
```bash
python3 -m http.server 8080
```

## Structure du projet

```
nexuscode/
  index.html          # Page principale
  css/
    styles.css        # Styles + themes + responsive
  js/
    app.js            # Point d'entree, initialisation
    editor.js         # Gestion CodeMirror
    fileSystem.js     # Arborescence virtuelle
    tabs.js           # Gestion des onglets
    preview.js        # Live preview iframe
    snippets.js       # Blocs de code pre-faits
    shortcuts.js      # Raccourcis clavier
    github.js         # Integration GitHub API
    storage.js        # File System Access API
    ui.js             # Modals, notifications, menus
    utils.js          # Fonctions utilitaires
```

## Technologies

- CodeMirror 5
- JavaScript ES6 Modules
- CSS Custom Properties (themes)
- localStorage (persistance)
- File System Access API (optionnel)
- GitHub REST API

## Licence

MIT
