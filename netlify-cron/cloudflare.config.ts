import { bindings, defineConfig, triggers } from "cf/config";

export default defineConfig({
  worker: {
    name: "oisin-io-netlify-cron",
    entrypoint: "./worker.mjs",
    compatibilityDate: "2026-12-17",
    workersDev: false,
    previewUrls: false,
    env: { NETLIFY_BUILD_HOOK_ID: bindings.secret() },
    triggers: [triggers.scheduled({ schedule: "45 5 * * *" })],
  },
});
