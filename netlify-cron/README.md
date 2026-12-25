# Daily oisin.io rebuild

Cloudflare runs the scheduled handler at 05:45 UTC. It requests a Netlify
production build so Eleventy can refresh the Last.fm albums. A successful
request means Netlify accepted the hook. Check Netlify Deploys for the result.

Use Node 24 in this directory. Run `npm ci`, `npm test` and
`npm run deploy -- --dry-run` before deploying with `npm run deploy`.

Configure the encrypted Worker secret `NETLIFY_BUILD_HOOK_ID` with the last
path segment of the Netlify build hook for oisin.io's production branch.
Keep the hook URL and ID out of version control. The Worker has no HTTP route.
To rebuild manually, trigger a production deploy in Netlify.

Netlify builds the website separately. Deploy changes to this Worker manually
from this directory. The website build does not install these dependencies.
