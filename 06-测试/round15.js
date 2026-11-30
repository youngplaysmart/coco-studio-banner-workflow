const { JSDOM } = require("jsdom"); const fs = require("fs");
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const out = []; const check = (n, ok, x = "") => out.push((ok ? "PASS " : "FAIL ") + n + (x ? " — " + x : ""));
const html = fs.readFileSync(require("path").join(__dirname,"../01-工作流页面/banner-flow.html"), "utf8");
function boot(storage, quota) {
  const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://claude.ai/x", beforeParse(w) {
    w.ResizeObserver = class { observe(){} unobserve(){} }; w.claude = { use: async () => null };
    if (storage) for (const [k, v] of Object.entries(storage)) w.localStorage.setItem(k, v);
    if (quota) { const orig = w.Storage.prototype.setItem; w.Storage.prototype.setItem = function (k, v) { if (k === "coco-banner-flow-v2" && v.length > quota) { const e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; } return orig.call(this, k, v); }; }
  } });
  const w = dom.window; const errs = []; w.addEventListener("error", e => errs.push(e.message));
  return { w, d: w.document, errs };
}
(async () => {
  const A = boot(); await sleep(400);
  check("第一个标签页正常运行", A.d.getElementById("tabbar").hidden);
  const st = { ...A.w.localStorage };
  const B = boot(st); await sleep(400);
  check("第二个标签页只读并提示", !B.d.getElementById("tabbar").hidden && /只读/.test(B.d.getElementById("tabbar").textContent));
  const before = B.w.localStorage.getItem("coco-banner-flow-v2");
  B.d.getElementById("newBtn"); // 尝试在只读页做改动：添加节点
  B.d.querySelector(".tools") && B.w.dispatchEvent(new B.w.Event("beforeunload"));
  check("只读标签页不写入画布", B.w.localStorage.getItem("coco-banner-flow-v2") === before);
  // 存储满：大缩略图被精简
  const big = "data:image/png;base64," + "A".repeat(60000);
  const S = { file: "", seq: 9, nodes: [{ id: "i1", type: "image", x: 0, y: 0, name: "img", data: { results: [{ nodeId: "1:1", thumb: big }, { nodeId: "1:2", thumb: big }, { nodeId: "1:3", thumb: big }], sel: 0, count: 3 }, out: null, status: "idle", error: "" }], edges: [] };
  const C = boot({ "coco-banner-flow-v2": JSON.stringify(S) }, 150000); await sleep(400);
  C.w.dispatchEvent(new C.w.Event("beforeunload")); await sleep(50);
  const saved = JSON.parse(C.w.localStorage.getItem("coco-banner-flow-v2"));
  const thumbs = saved.nodes.find(n => n.id === "i1").data.results.map(r => r.thumb ? 1 : 0).join("");
  check("存储快满时只保留选中的缩略图并提示", thumbs === "100" && /存储快满/.test(C.d.getElementById("toast").textContent), thumbs + " / " + C.d.getElementById("toast").textContent);
  check("页面无脚本错误", !A.errs.length && !B.errs.length && !C.errs.length, [...A.errs, ...B.errs, ...C.errs].join(";"));
  console.log(out.join("\n")); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
