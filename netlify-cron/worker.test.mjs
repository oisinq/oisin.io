import test from "node:test";
import assert from "node:assert/strict";
import worker from "./worker.mjs";

test("send one build request and report failed hooks", async (t) => {
  const request = t.mock.method(globalThis, "fetch", async () => new Response());
  const run = (id) => worker.scheduled({ noRetry() {} }, { NETLIFY_BUILD_HOOK_ID: id });
  await assert.rejects(run(undefined), /NETLIFY_BUILD_HOOK_ID/);
  await assert.rejects(run("../invalid"), /invalid/);
  await run("example");
  assert.equal(request.mock.callCount(), 1);
  const [url, options] = request.mock.calls[0].arguments;
  assert.equal(url, "https://api.netlify.com/build_hooks/example");
  assert.equal(options.method, "POST");
  assert.equal(options.redirect, "error");
  request.mock.mockImplementation(async () => new Response(null, { status: 403 }));
  await assert.rejects(run("example"), /HTTP 403/);
});
