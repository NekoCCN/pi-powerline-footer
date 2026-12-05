import assert from "node:assert/strict";
import test from "node:test";
import { setImmediate } from "node:timers/promises";
import { SessionUsageCache } from "../token-stats.ts";

function assistant(output: number) {
  return { type: "message", message: { role: "assistant", usage: { input: 2, output, cacheRead: 0, cacheWrite: 0, cost: { total: 0 } } } };
}

function deferredEntries() {
  let resolve!: (entries: unknown[]) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<unknown[]>((res, rej) => { resolve = res; reject = rej; });
  Object.defineProperty(promise, "length", {
    get() { throw new Error("Session read must be awaited"); },
  });
  return { promise, resolve, reject };
}

test("OmO footer renders synchronously and publishes only the current leaf's session stats", async () => {
  const cache = new SessionUsageCache();
  const requests = new Map<string, ReturnType<typeof deferredEntries>>();
  let leaf = "a";
  let redraws = 0;
  const provider = {
    getLeafId: () => leaf,
    getEntryCount: () => 2,
    getUsageTotals: () => ({}),
    getBranch: async () => [],
    getEntries() {
      const request = deferredEntries();
      requests.set(leaf, request);
      return request.promise;
    },
  };
  const redraw = () => { redraws++; };
  assert.equal(cache.get(provider, redraw).output, 0);
  leaf = "b";
  assert.equal(cache.get(provider, redraw).output, 0);
  const pending = requests.get("b")!;
  cache.get(provider, redraw);
  assert.equal(requests.get("b"), pending, "renders share a single read for the same leaf");
  pending.resolve([assistant(4)]);
  requests.get("a")!.resolve([assistant(9)]);
  await setImmediate();
  assert.equal(cache.get(provider, redraw).output, 4);
  assert.equal(redraws, 1);

  leaf = "c";
  cache.get(provider, redraw);
  cache.reset();
  requests.get("c")!.reject(new Error("session closed"));
  await setImmediate();
  assert.equal(redraws, 1);
});
