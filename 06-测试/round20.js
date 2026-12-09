// 整理卡片：按工单分行（新单在上），行距留足分组框；打开页面时有重叠会自动整理
const { JSDOM } = require("jsdom"); const fs = require("fs"); const path = require("path");
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const out = []; const check = (n, ok, x = "") => out.push((ok ? "PASS " : "FAIL ") + n + (x ? " — " + x : ""));
const N = (id, type, x, y, data = {}, extra = {}) => Object.assign({ id, type, x, y, name: type, data, status: "done" }, extra);
const state = { file: "", seq: 20, nodes: [
  N("b", "board", 0, 0),
  N("j1", "jira", 700, 0, { key: "B0B-574" }, { out: { key: "B0B-574", summary: "A", created: "2026-11-30T07:52:22.959+0000" } }),
  N("s1", "split", 1100, 0, {}, { status: "idle" }), N("p1", "prompt", 1500, 0, {}, { status: "idle" }), N("i1", "image", 1900, 0, {}, { status: "idle" }), N("c1", "compose", 2300, 0, {}, { status: "idle" }),
  N("j2", "jira", 700, 120, { key: "B0B-620" }, { out: { key: "B0B-620", summary: "B", created: "2026-12-08T03:00:00.000+0000" } }),
  N("s2", "split", 1100, 120, {}, { status: "idle" }), N("p2", "prompt", 1500, 120, {}, { status: "idle" }), N("p3", "prompt", 1500, 260, {}, { status: "idle" }),
  N("j3", "jira", 700, 200, { key: "B0B-581" }, { out: { key: "B0B-581", summary: "C", created: "2026-11-30T10:15:45.388+0000" } }),
], edges: [
  { id: "e1", from: "j1", to: "s1" }, { id: "e2", from: "s1", to: "p1" }, { id: "e3", from: "p1", to: "i1" }, { id: "e4", from: "i1", to: "c1" },
  { id: "e5", from: "j2", to: "s2" }, { id: "e6", from: "s2", to: "p2" }, { id: "e7", from: "s2", to: "p3" } ] };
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
  const size = (n) => n.type === "board" ? { w: 600, h: 700 } : { w: 340, h: 260 };
  const hit = (a, b) => a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2;
  const rect = (n) => ({ x1: n.x, y1: n.y, x2: n.x + size(n).w, y2: n.y + size(n).h });
  let ov = false; for (let i = 0; i < S.nodes.length; i++) for (let j = i + 1; j < S.nodes.length; j++) if (hit(rect(S.nodes[i]), rect(S.nodes[j]))) ov = true;
  check("打开页面发现重叠后自动整理：卡片互不重叠", !ov);
  check("工单按 Jira 日期新→旧、同日单号大→小排行", by("j2").y < by("j3").y && by("j3").y < by("j1").y, [by("j2").y, by("j3").y, by("j1").y].join(","));
  const frame = (ids) => { const ns = ids.map(by); return { x1: Math.min(...ns.map((n) => n.x)) - 24, y1: Math.min(...ns.map((n) => n.y)) - 64, x2: Math.max(...ns.map((n) => n.x + 340)) + 24, y2: Math.max(...ns.map((n) => n.y + 260)) + 24 }; };
  const f2 = frame(["j2", "s2", "p2", "p3"]), f3 = frame(["j3"]), f1 = frame(["j1", "s1", "p1", "i1", "c1"]);
  check("分组框（含标题栏）互不重叠", !hit(f2, f3) && !hit(f3, f1) && !hit(f2, f1));
  check("行内按流程从左到右", by("j1").x < by("s1").x && by("s1").x < by("p1").x && by("p1").x < by("i1").x && by("i1").x < by("c1").x);
  check("看板在最左边", by("b").x + 600 < Math.min(by("j1").x, by("j2").x, by("j3").x));
  check("页面无脚本错误", !errs.length, errs.join(";"));
  console.log(out.join("\n")); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
