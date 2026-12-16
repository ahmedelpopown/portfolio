# Ahmed Abdeldaym portfolio source

This folder contains the editable Next.js app. GitHub Pages serves the static build in the repository root, so changes under `source/` alone do not update the live site.

Build from this directory with Node.js 22:

```sh
npm ci
NEXT_PUBLIC_BASE_PATH=/portfolio NEXT_PUBLIC_SITE_URL=https://ahmedelpopown.github.io/portfolio/ npm run build
```

To prepare a Pages deployment from the repository root, sync `source/out/` to the root while keeping `source/`, `.git/`, and `.nojekyll`:

```sh
rsync -a --delete --exclude=.git --exclude=.nojekyll --exclude=source source/out/ ./
```

Projects and their links are in `lib/content.ts`. Work layout and scroll behavior are in `components/Work.module.css` and `components/Work.tsx`.
