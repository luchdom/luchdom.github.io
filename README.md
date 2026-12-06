# luchdom.com

Lucas Domingues’s engineering portfolio. GitHub Pages serves the built homepage,
About, Contact, Privacy and custom 404 pages from the repository root.

## Build and preview

Install the build dependency, build the page, and start the preview.

```sh
npm ci
npm run build
npm run preview
```

Open <http://localhost:4173/> on the Mac. On a phone connected to the same
Wi-Fi, use the network address printed by the preview command. Rebuild after
an edit and refresh the same address. Set `PORT` to choose a different port
or `HOST=127.0.0.1` for a loopback-only preview.

The live `index.html` references cacheable styles, scripts, fonts, images, and
the resume PDF. The hero image and its main font load first. The scroll
sequence requests each background as the visitor approaches its chapter.

The same build produces [portfolio-standalone.html](portfolio-standalone.html),
a single HTML file with the artwork, fonts, animation, and Resume PDF. The
fixed **Resume** link opens the PDF in a new tab on the live site and in the
standalone file.
Links to the public reading pages, articles, repositories, and profiles need an
internet connection.

## Editing

- [Page content and accessible case studies](src/index.html)
- [Shared typography, colors, links, metrics, repository rows, and disclosure controls](assets/portfolio/site.css)
- [Page layouts and chapter backgrounds](assets/portfolio/chapters.css)
- [Reader and phone illustrations](assets/portfolio/device.css)
- [Native scroll choreography](assets/portfolio/story.js)
- [Shared reading layout](src/pages/layout.html) and [reading page styles](assets/portfolio/reading.css)
- [Guide for agents](llms.txt), [Markdown profile](index.md), and [404 guide](404.md)

Edit the About, Contact, Privacy and 404 fragments in `src/pages/`, then run
`npm run build`. The preview and GitHub Pages serve a custom HTML 404 for
unknown paths. Markdown readers can open `/index.md` and `/404.md` directly.

The development [component catalogue](src/design-system/index.html) is available
at <http://localhost:4173/design-system/> while the preview is running. Use it to
check typography, keyboard focus, the repository row, evidence links, and the
release disclosure at desktop and phone widths. GitHub Pages excludes the
catalogue, alternate drafts in `src/`, and build scripts.

The experience section uses a single screen that changes from reader to phone
as the document scrolls. Reduced motion, short viewports, and browsers with
JavaScript disabled get four in-flow case studies with stills and source links.

## Previous homepage

The [previous homepage](src/previous-site/index.html) and its original assets
are archived under `src/previous-site/`. The files match the production
deployment at `d6c0edc`. Open the archived HTML directly to view it.
GitHub Pages excludes the entire `src/` directory from the public site.

## Image sources

The Nubank case studies use the building photograph from
[TI Inside](https://tiinside.com.br/wp-content/uploads/2024/03/Nubank-predio-jpg.webp)
and the office exterior from
[Suno](https://files.sunoresearch.com.br/n/uploads/2026/12/Nubank-office-2-1-scaled-1-jpg.webp).
The psiu screenshot comes from the
[psiu repository](https://github.com/luchdom/psiu/blob/main/docs/images/psiu-workspace.png).
The Software Factory dashboard preview uses the repository’s
[desktop artwork](https://github.com/luchdom/software-factory/blob/dbc6d8f9804851e8e89eae4ab73dc6e3fa07bad9/docs/images/software-factory-overview.webp)
and [mobile artwork](https://github.com/luchdom/software-factory/blob/dbc6d8f9804851e8e89eae4ab73dc6e3fa07bad9/docs/images/software-factory-overview-mobile.webp).
