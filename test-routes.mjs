import assert from "node:assert/strict";
import { Readable } from "node:stream";
import { apply } from "./index.mjs";

const routes = new Map();
const tools = [];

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
  inject(names, callback) {
    if (!names.includes("webServer")) return;
    callback({
      webServer: {
        register({ path, handler }) {
          routes.set(path, handler);
          return () => {};
        },
      },
      effect(fn) {
        return fn();
      },
    });
  },
  logger: { info() {}, warn() {} },
};

apply(ctx, { baseUrl: process.env.DESTINY_COMPASS_URL ?? "http://121.196.108.71", timeoutMs: 60000 });

assert.deepEqual(
  tools.map((tool) => tool.name),
  ["destiny_report", "destiny_kb_search", "destiny_experts", "destiny_status"],
  "four tools registered",
);
assert.deepEqual(
  [...routes.keys()],
  [
    "/dsh-destiny-compass/status",
    "/dsh-destiny-compass/experts",
    "/dsh-destiny-compass/kb",
    "/dsh-destiny-compass/report",
    "/dsh-destiny-compass/config",
  ],
  "five routes registered",
);

function makeRequest(method, url, body, headers = {}) {
  const req = Readable.from(body ? [Buffer.from(JSON.stringify(body))] : []);
  req.method = method;
  req.url = url;
  req.headers = body ? { "content-type": "application/json", ...headers } : headers;
  return req;
}

function makeResponse() {
  return {
    status: 0,
    headers: {},
    body: "",
    writeHead(status, headers) {
      this.status = status;
      this.headers = headers;
    },
    end(payload) {
      this.body = payload;
    },
    json() {
      return JSON.parse(this.body);
    },
  };
}

async function call(path, method, url, body, headers) {
  const handler = routes.get(path);
  assert.ok(handler, `missing route ${path}`);
  const req = makeRequest(method, url, body, headers);
  const res = makeResponse();
  await handler(req, res);
  return { status: res.status, data: res.json() };
}

// The config route never touches the network.
const config = await call("/dsh-destiny-compass/config", "GET", "/dsh-destiny-compass/config");
assert.equal(config.status, 200);
assert.match(config.data.baseUrl, /^https?:\/\//);

// Input validation happens before any upstream call.
const noJson = await call("/dsh-destiny-compass/report", "POST", "/dsh-destiny-compass/report", { a: 1 }, { "content-type": "text/plain" });
assert.equal(noJson.status, 415, "non-JSON content type rejected");
assert.equal(noJson.data.error.code, "E_HTTP_415");

const emptyQuery = await call("/dsh-destiny-compass/kb", "POST", "/dsh-destiny-compass/kb", { query: "  " });
assert.equal(emptyQuery.status, 400);
assert.equal(emptyQuery.data.error.code, "E_INPUT");

// Tool-level validation never hits the network either.
const reportTool = tools.find((tool) => tool.name === "destiny_report");
await assert.rejects(() => reportTool.execute({ date: "1990-02-30" }), /不是有效日期/);
await assert.rejects(() => reportTool.execute({ date: "1990-06-15", time: "25:99" }), /time 必须是 HH:mm/);
await assert.rejects(() => reportTool.execute({ date: "1990-06-15", systems: ["nope"] }), /未知体系/);
await assert.rejects(() => reportTool.execute({ date: "1990-06-15", latitude: 123 }), /latitude/);
await assert.rejects(() => reportTool.execute({ date: "1990-06-15", longitude: 999 }), /longitude/);

const kbTool = tools.find((tool) => tool.name === "destiny_kb_search");
await assert.rejects(() => kbTool.execute({ query: "" }), /query 不能为空/);

console.log("test-routes: OK");

if (process.env.DESTINY_LIVE === "1") {
  const status = await call("/dsh-destiny-compass/status", "GET", "/dsh-destiny-compass/status");
  assert.equal(status.status, 200);
  assert.equal(status.data.ok, true);
  assert.ok(status.data.health && typeof status.data.health === "object");

  const experts = await call("/dsh-destiny-compass/experts", "GET", "/dsh-destiny-compass/experts");
  assert.equal(experts.status, 200);
  assert.ok(experts.data.experts.length >= 3);

  const expert = await call("/dsh-destiny-compass/experts", "GET", "/dsh-destiny-compass/experts?id=ziwei-doushu-master");
  assert.equal(expert.status, 200);
  assert.ok(expert.data.expert.system.length > 100);

  const kb = await call("/dsh-destiny-compass/kb", "POST", "/dsh-destiny-compass/kb", { query: "盲派做功", limit: 2 });
  assert.equal(kb.status, 200);
  assert.ok(kb.data.items.length >= 1);

  const report = await call("/dsh-destiny-compass/report", "POST", "/dsh-destiny-compass/report", {
    mode: "natal",
    subject: {
      name: "测试",
      gender: "male",
      birth: {
        date: "1990-06-15",
        time: "12:00",
        timezone: "Asia/Shanghai",
        longitude: 116.4,
        latitude: 39.9,
        gender: "male",
        calendar: "solar",
        unknownTime: false,
        locationName: "北京",
      },
    },
    systems: ["bazi", "ziwei", "western"],
    options: { crosscheck: true, includeRemote: false },
  });
  assert.equal(report.status, 200);
  assert.equal(report.data.ok, true);
  assert.ok(report.data.sections.length >= 3);
  assert.ok(report.data.html.length > 1000);

  console.log("test-routes (live): OK");
} else {
  console.log("test-routes: live checks skipped (set DESTINY_LIVE=1 to run against the service)");
}
