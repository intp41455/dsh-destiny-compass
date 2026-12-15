const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

let moduleExports = null;
global.window = {
  __ModuleLoader__: {
    load(definition) {
      moduleExports = definition.factory(require);
    },
  },
};

const source = fs.readFileSync(path.join(__dirname, "client.js"), "utf8");
eval(source);

const tabs = [];
const ctx = {
  effect(fn) {
    return fn();
  },
  betterSidebar: {
    registerTab(descriptor) {
      tabs.push(descriptor);
      return () => {};
    },
  },
};

moduleExports.apply(ctx);
assert.deepEqual(moduleExports.inject, ["betterSidebar"]);
assert.equal(tabs.length, 1);
assert.equal(tabs[0].id, "destiny-compass");
assert.equal(tabs[0].title, "命理罗盘");

const html = renderToStaticMarkup(React.createElement(tabs[0].component, {}));
assert.ok(html.includes("命理罗盘 Lite"), "renders title");
assert.ok(html.includes("出生日期"), "renders birth date field");
assert.ok(html.includes("生成报告"), "renders generate button");
assert.ok(html.includes("知识库检索"), "renders knowledge base card");
assert.ok(html.includes("专家人设"), "renders experts card");
assert.ok(html.length > 1000, "renders a non-trivial panel");

console.log("test-client: OK");
