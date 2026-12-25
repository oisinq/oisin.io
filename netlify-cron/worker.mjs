export default {
  async scheduled(event, env) {
    // A retry after a network timeout could start a second production build.
    event.noRetry();
    const id = env.NETLIFY_BUILD_HOOK_ID;
    if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
      throw new Error("Missing or invalid NETLIFY_BUILD_HOOK_ID");
    }

    const response = await fetch(`https://api.netlify.com/build_hooks/${id}`, {
      method: "POST",
      body: "{}",
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      throw new Error(`Netlify rejected build request (HTTP ${response.status})`);
    }
  },
};
