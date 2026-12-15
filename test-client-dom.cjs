const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: "http://localhost/",
  pretendToBeVisual: true,
});
global.window = dom.window;
global.document = dom.window.document;
global.navigator = dom.window.navigator;
global.HTMLElement = dom.window.HTMLElement;
global.Blob = dom.window.Blob;
global.URL = dom.window.URL;
global.IS_REACT_ACT_ENVIRONMENT = true;

const React = require("react");
const { createRoot } = require("react-dom/client");
const { act } = React;

let moduleExports = null;
global.window.__ModuleLoader__ = {
  load(definition) {
    moduleExports = definition.factory(require);
  },
};
eval(fs.readFileSync(path.join(__dirname, "client.js"), "utf8"));

const report = {
  ok: true,
  title: "测试命主 · 命理分析报告",
  meta: { generatedAt: new Date().toISOString(), gatewayVersion: "1.3.0" },
  charts: [
    {
      system: "bazi",
      provider: "taibu",
      engineVersion: "test",
      dataHash: "a".repeat(64),
      warnings: [],
      error: null,
    },
  ],
  completeness: { provided: ["bazi"], missing: ["ziwei"], warnings: [] },
  sections: [{ id: "bazi", title: "八字排盘", text: "测试章节正文" }],
  html: "<html><body>测试报告</body></html>",
  webUrl: "http://121.196.108.71/",
};

const responses = {
  "/dsh-destiny-compass/status": {
    ok: true,
    baseUrl: "http://121.196.108.71",
    health: { version: "1.3.0", enabledProviders: 11, imaConfigured: true },
    kb: { ocrAvailable: true },
  },
  "/dsh-destiny-compass/experts": {
    ok: true,
    experts: [
      { id: "xuanji-destiny-master", name: "玄机子", role: "命理术数", source: "WorkBuddy" },
      { id: "vedic-jyotish-master", name: "吠陀之眼", role: "印度占星", source: "WorkBuddy" },
      { id: "ziwei-doushu-master", name: "紫微斗数专家", role: "北派飞星", source: "SkillHub" },
    ],
  },
  "/dsh-destiny-compass/report": report,
};

global.fetch = dom.window.fetch = async (url) => {
  const key = String(url).split("?")[0];
  const data = responses[key];
  if (!data) throw new Error(`unexpected fetch ${url}`);
  return { ok: true, status: 200, json: async () => data };
};

(async () => {
  const tabs = [];
  moduleExports.apply({
    effect(fn) {
      return fn();
    },
    betterSidebar: {
      registerTab(descriptor) {
        tabs.push(descriptor);
        return () => {};
      },
    },
  });

  const container = document.getElementById("root");
  const root = createRoot(container);
  await act(async () => {
    root.render(React.createElement(tabs[0].component, {}));
  });
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });

  assert.ok(container.textContent.includes("命理罗盘 Lite"), "panel mounted");
  assert.ok(container.textContent.includes("v1.3.0"), "status loaded");
  assert.ok(container.textContent.includes("玄机子"), "experts loaded");

  const button = [...container.querySelectorAll("button")].find(
    (node) => node.textContent.trim() === "生成报告",
  );
  assert.ok(button, "generate button found");
  await act(async () => {
    button.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 30));
  });

  assert.ok(container.textContent.includes("测试命主"), "report title rendered");
  assert.ok(container.textContent.includes("测试章节正文"), "report section rendered");
  assert.ok(
    [...container.querySelectorAll("button")].some((node) => node.textContent === "下载 HTML"),
    "download button rendered",
  );

  const webLink = [...container.querySelectorAll("a")].find((node) => node.textContent === "打开网页版");
  assert.ok(webLink, "web link rendered");
  assert.equal(webLink.getAttribute("href"), "http://121.196.108.71/");

  await act(async () => {
    root.unmount();
  });

  console.log("test-client-dom: OK");
})();
