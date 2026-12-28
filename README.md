# saufRad

Spinning wheel for picking the next drinking game. React + Vite web app.

The entries of the wheel are managed on the settings page and stored in local storage under
`saufRad.entries`:

```json
[{ "id": 1, "name": "Bierpong", "active": true }]
```

## Development

```bash
npm install
npm run dev
```

- `npm run build` - production build into `dist/`
- `npm run lint` - lint with Oxlint
- `npm run preview` - serve the production build locally

## Icons and font

Icons come from [Lucide](https://lucide.dev/icons) (`lucide-react`), the font is
[Poppins](https://fonts.google.com/specimen/Poppins). Their licenses are published with the app
in `public/licenses/`.

## Deploy to GitHub Pages

```bash
npm run deploy
```

Builds the app and publishes `dist/` to the `gh-pages` branch.
