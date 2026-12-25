# oisin.io

This is my personal website and blog. It's built using 11ty and TailwindCSS.

Based off the [eleventy-base-blog](https://github.com/11ty/eleventy-base-blog) template, with lots of custom styling.

## Development

Use Node.js 22 (see `.nvmrc`). Run `npm ci`, then `npm start` and open
the local URL printed by Eleventy. Tailwind runs after each build.

Netlify runs `npm run build` and publishes `_site/`.

Set `LASTFM_API_KEY` in your environment to include the weekly album list.
Without a key the homepage omits that section.
