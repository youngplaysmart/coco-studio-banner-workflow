// 顶端对齐：看板和第一行工单顶边对齐；打开页面时卡片之间空出一大段也会自动整理
const { JSDOM } = require("jsdom"); const fs = require("fs"); const path = require("path");
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const out = []; const check = (n, ok, x = "") => out.push((ok ? "PASS " : "FAIL ") + n + (x ? " — " + x : ""));
const N = (id, type, x, y, data = {}, extra = {}) => Object.assign({ id, type, x, y, name: type, data, status: "done" }, extra);
const state = { file: "", seq: 20, nodes: [
  N("b", "board", 0, 0),
  N("j1", "jira", 900, 12000, { key: "B0B-574" }, { out: { key: "B0B-574", summary: "A", created: "2026-11-30T07:52:22.959+0000" } }),
  N("c1", "compose", 1400, 12000, {}, { status: "done", out: { bannerId: "1:1" } }),
  N("j2", "jira", 900, 6000, { key: "B0B-620" }, { out: { key: "B0B-620", summary: "B", created: "2026-12-08T03:00:00.000+0000" } }),
  N("s2", "split", 1400, 6000, {}, { status: "idle" }),
  N("j3", "jira", 900, 9000, { key: "B0B-581" }, { out: { key: "B0B-581", summary: "C", created: "2026-11-30T10:15:45.388+0000" } }),
], edges: [ { id: "e1", from: "j1", to: "c1" }, { id: "e2", from: "j2", to: "s2" } ] };
const dom = new JSDOM(fs.readFileSync(path.join(__dirname, "../01-工作流页面/banner-flow.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://claude.ai/x", beforeParse(w) {
  w.ResizeObserver = class { observe(){} unobserve(){} };
  Object.defineProperty(w.HTMLElement.prototype, "offsetWidth", { get() { return this.classList && this.classList.contains("node") ? (this.dataset.type === "board" ? 600 : 340) : 0; } });
  Object.defineProperty(w.HTMLElement.prototype, "offsetHeight", { get() { return this.classList && this.classList.contains("node") ? (this.dataset.type === "board" ? 700 : 260) : 0; } });
  w.localStorage.setItem("coco-banner-flow-v2", JSON.stringify(state));
} });
const w = dom.window; const errs = []; w.addEventListener("error", e => errs.push(e.message));
(async () => {
  await sleep(600);
  const S = JSON.parse(w.localStorage.getItem("coco-banner-flow-v2"));
  const by = (id) => S.nodes.find((n) => n.id === id);
  check("打开时发现大段空白，自动整理", by("j2").y < 2000, JSON.stringify(S.nodes.map((n) => [n.id, n.x, n.y])));
  check("看板顶边和第一行工单卡片顶边对齐", by("b").y === Math.min(by("j1").y, by("j2").y, by("j3").y));
  const ys = ["j2", "j3", "j1"].map((k) => by(k).y);
  check("工单从上往下紧挨着排，新单在上", ys[0] < ys[1] && ys[1] < ys[2] && ys[2] - ys[0] < 2500, ys.join(","));
  check("页面无脚本错误", !errs.length, errs.join(";"));
  console.log(out.join("\n")); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
