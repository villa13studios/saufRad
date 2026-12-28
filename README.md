# saufRad

Spinning wheel for picking the next drinking game. React + Vite web app.

The entries of the wheel are managed on the settings page and stored in local storage under
`saufRad.entries`:

```json
[{ "id": 1, "name": "Bierpong", "active": true }]
```

While spinning, the wheel ticks and, on Android, vibrates. A short fanfare announces the result. The
sound is generated in `src/feedback.js`. Sound and vibration can be turned off together on the
settings page, which is stored under `saufRad.sound`.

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

Set the repository's **Settings → Pages → Build and deployment → Source** to
**GitHub Actions**. Pushes to `main` then build and deploy the app automatically.
The deployment can also be started manually from the Actions tab.
