import assert from "node:assert/strict";
import { apply } from "./index.mjs";

const tools = [];
const logs = [];
const ctx = {
  effect(fn) {
    return fn();
  },
  tools: {
    register(definition) {
      tools.push(definition);
      return () => {};
    },
  },
  logger: {
    info(message) {
      logs.push(message);
    },
    warn() {},
  },
};

apply(ctx, { baseUrl: process.env.DESTINY_COMPASS_URL ?? "http://121.196.108.71", timeoutMs: 60000 });
assert.equal(tools.length, 4);
assert.ok(logs.some((line) => line.includes("4 tools registered")));

if (process.env.DESTINY_LIVE !== "1") {
  console.log("test-standalone: registration OK; live checks skipped (set DESTINY_LIVE=1)");
  process.exit(0);
}

const byName = Object.fromEntries(tools.map((tool) => [tool.name, tool]));

const status = await byName.destiny_status.execute({});
assert.equal(status.ok, true);
assert.ok(byName.destiny_status.output.render({}, status)[0].text.includes("命理罗盘服务状态"));

const experts = await byName.destiny_experts.execute({});
assert.ok(experts.experts.length >= 3);

const expert = await byName.destiny_experts.execute({ id: "xuanji-destiny-master" });
assert.ok(expert.expert.system.length > 100);
await assert.rejects(() => byName.destiny_experts.execute({ id: "nope" }), /未找到专家/);

const kb = await byName.destiny_kb_search.execute({ query: "盲派做功", limit: 2 });
assert.ok(kb.items.length >= 1);
assert.ok(kb.items[0].text.length > 0);

const report = await byName.destiny_report.execute({
  date: "1990-06-15",
  time: "12:00",
  gender: "male",
  systems: ["bazi", "ziwei", "western"],
  crosscheck: true,
  includeRemote: false,
  saveHtml: false,
});
assert.equal(report.ok, true);
assert.ok(report.sections.length >= 3);
assert.ok(report.sections.some((section) => section.text.length > 50));
assert.equal(report.htmlPath, null);

const one = await byName.destiny_report.execute({
  date: "1990-06-15",
  systems: ["bazi"],
  section: "bazi",
  saveHtml: false,
});
assert.equal(one.sections.length, 1);
assert.equal(one.sections[0].id, "bazi");

console.log("test-standalone: OK");
