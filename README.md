# prajvalstudio.com

Every page is built from `apps.json` by one script. There is nothing to install: you only need Node 18 or newer.

```
node build.mjs                 # rebuild every page
python3 -m http.server 8000    # preview at http://localhost:8000 (or double-click preview.command)
```

Do not edit the built `.html` pages by hand, because the next build replaces them. The three redirects in the root (`privacy.html`, `delete-account.html`, `pocket-lighthouse-privacy.html`), `parcel-loop/settings.json` and `moto-mischief/rules.json` (when ads may come in the game) are not touched by the build.

## Add an app

1. Put its icon and pictures in `assets/`. Use a square icon of at least 256 px.
2. Write its privacy policy in `src/pages/<slug>/privacy.html`. Copy an existing one to start.
3. Add an entry to `apps.json`:

```json
{
  "slug": "my-app",
  "name": "My App",
  "kind": "tool",
  "status": "soon",
  "package": "com.prajval.myapp",
  "icon": "/assets/my-app-icon.png",
  "line": "One or two sentences on what it does.",
  "features": [["Short title", "One sentence."]],
  "screen": "/assets/my-app/screen.jpg",
  "screenshots": [["/assets/my-app/shot-1.jpg", "What the picture shows."]],
  "pages": [["Privacy policy", "privacy.html"]]
}
```

4. Run `node build.mjs`. It stops and tells you if something is missing.

The app then has a card on the home page, its own page at `/my-app/`, a line on the developer page and links in the footer.

| Field | What it does |
| --- | --- |
| `kind` | `tool` or `game`, used by the filter |
| `status` | `soon`, `testing-soon`, `testing` or `live`. This changes the label and the main button everywhere. `live` links to Google Play |
| `screen` | One phone screenshot without a border. It appears inside the phone on the app's page |
| `wide` | `true` for an app that is held sideways. The phone lies down and the pictures are wide |
| `hidden` | `true` leaves the app out of the site while you prepare it. Its policies are still built, at their own address |
| `test` | The words for a tester page at `/<slug>/test.html`. Needed for the two testing statuses. Copy one from Parcel Loop |

The order in `apps.json` is the order on the site. The first three apps with a screenshot appear at the top of the home page.

## Where things are

- `apps.json`: the apps
- `src/about.mjs`: the words on the developer page
- `src/pages/`: policies and other text pages
- `build.mjs`: page templates
- `assets/site.css`: all styles
