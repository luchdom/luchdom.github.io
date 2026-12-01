# luchdom.com

Personal vCard site for Lucas Domingues, served by GitHub Pages.

## Development

Edit the readable source at `src/index.html`. Keep alternate drafts in `src/`.
GitHub Pages builds the repository root with `_config.yml`, which excludes
`src/` and development files.

Run these commands to build the minified homepage.

```sh
npm ci
npm run build
```

The generated `index.html` is committed intentionally so GitHub Pages can serve it as a static file.
