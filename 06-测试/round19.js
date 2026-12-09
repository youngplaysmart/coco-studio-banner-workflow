const { JSDOM } = require("jsdom"); const fs = require("fs");
const fx = JSON.parse(fs.readFileSync(require("path").join(__dirname,"fixture.json"), "utf8"));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const out = []; const check = (n, ok, x = "") => out.push((ok ? "PASS " : "FAIL ") + n + (x ? " — " + x : ""));
const calls = [], samples = [];
const CAT = { fileKey: "DwOQaO0cWnPMjHAYqt1hga", at: Date.now(), items: [
  { key: "k1", id: "1:1", name: "SPORT 4:5", section: "SPORTS", w: 1080, h: 1350, texts: ["CHAMPIONS LEAGUE"], zones: { logo: [37, 4, 26, 5], text: [[28, 11, 45, 9], [0, 76, 100, 18]] }, layout: { logo: [37, 4, 26, 5], disc: { b: [35, 97, 31, 2] }, els: [{ role: "h1", b: [0, 63, 100, 15], al: "CENTER", fs: 118.5 }, { role: "matchup", b: [0, 81, 100, 6], al: "CENTER", fs: 92.6 }, { role: "info", b: [0, 90, 100, 4], al: "CENTER", fs: 59.3 }] } },
  { key: "k2", id: "1:2", name: "BONUS", section: "BONUS", w: 1600, h: 900, texts: ["FREE SPINS"], zones: { logo: [3, 7, 19, 7], text: [[3, 30, 52, 38]] }, layout: { logo: [3, 7, 19, 7], disc: { b: [3, 91, 23, 2] }, els: [{ role: "h1", b: [3, 30, 52, 32], al: "LEFT", fs: 100 }, { role: "tag", b: [3, 84, 29, 6], al: "LEFT", fs: 27 }] } },
  { key: "k3", id: "1:3", name: "SPORT 16:9", section: "SPORTS", w: 1600, h: 900, texts: ["A vs B"], zones: { logo: [41, 8, 19, 7], text: [[16, 73, 68, 15]] }, layout: { logo: [41, 8, 19, 7], disc: null, els: [{ role: "matchup", b: [16, 73, 68, 9], al: "CENTER", fs: 60 }] } } ] };
const dom = new JSDOM(fs.readFileSync(require("path").join(__dirname,"../01-工作流页面/banner-flow.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://claude.ai/x", beforeParse(w) {
  w.ResizeObserver = class { observe(){} unobserve(){} };
  w.localStorage.setItem("coco-lib-catalog-v4", JSON.stringify(CAT));
  const mcp = { callTool: async (s, t, input) => { calls.push({ t, input }); await sleep(4);
    if (t === "getAccessibleAtlassianResources") return { payload: [{ id: "cid", url: "https://x", scopes: ["read:jira-work"] }], content: [] };
    if (t === "atlassianUserInfo") return { payload: { account_id: "ME", name: "young" }, content: [] };
    if (t === "searchJiraIssuesUsingJql") return { payload: input.nextPageToken ? fx.p2 : fx.p1, content: [] };
    if (t === "getJiraIssue") return { payload: { key: input.issueIdOrKey, fields: Object.assign({ summary: "S", description: "D", attachment: [], status: { name: "待办" } }, input.fields.length === 2 ? { created: "2026-11-30T10:15:45.388+0000" } : {}) }, content: [] };
    if (t === "generate_image") return { payload: { nodeId: "9:" + calls.length }, content: [] };
    if (t === "use_figma") return { payload: { bannerId: "10:" + calls.length, width: 1080, height: 1350 }, content: [] };
    throw { code: "tool_error", message: t }; } };
  const sample = { limits: async () => ({ images: null }), json: async (txt) => { samples.push(txt); return { banners: [
    { name: "赛事竖版", width: 1080, height: 1350, title: "T", subtitle: "AJAYI • AINA / HULL CITY vs NOTTINGHAM FOREST / 2 DEC • 8:30 PM WAT / 18+ | T&Cs apply | Gamble responsibly", coco: false, template: "T1", zone: "P_BOTTOM", prompt: "Stadium night. No text, letters or numbers. Real team crests are allowed where relevant. No BC or BC.GAME logos, wordmarks or brand marks, no watermark." },
    { name: "活动横版", width: 1600, height: 900, title: "T2", subtitle: "", tag: "CASINO", category: "casino", coco: false, template: "", zone: "L_LEFT", prompt: "Casino glow." } ] }; } };
  const perms = { state: async () => "granted", request: async () => ({}), manage: async () => {} };
  w.claude = { use: async (n) => n === "mcp" ? mcp : n === "sample" ? sample : n === "permissions" ? perms : null };
} });
const w = dom.window, d = w.document; const errs = []; w.addEventListener("error", e => errs.push(e.message));
(async () => {
  await sleep(500);
  const fi = d.getElementById("fileInput"); fi.value = "https://www.figma.com/design/1uVH1nbU0gUdFxayxCm3ul/x"; fi.dispatchEvent(new w.Event("input"));
  d.querySelector('.node[data-type="board"] .tk .gen').click();
  for (let i = 0; i < 60 && calls.filter((c) => c.t === "use_figma" && /合成为 Banner/.test(c.input.description)).length < 2; i++) await sleep(200);
  const comps = calls.filter((c) => c.t === "use_figma" && /合成为 Banner/.test(c.input.description));
  const P = (c) => { const m = c.input.code.match(/const P = (\{[\s\S]*?\});\n/); try { return JSON.parse(m[1]); } catch (e) { return null; } };
  const meta = (c) => { const m = c.input.code.match(/const TICKET_META = (\{.*?\});/); try { return JSON.parse(m[1]); } catch (e) { return {}; } };
  const pv = comps.map(P).find((p) => p && p.width === 1080);
  check("旧卡片缺工单日期：合成前去 Jira 补，行名带日期", comps.length && meta(comps[0]).date === "2026-11-30", JSON.stringify(comps[0] && meta(comps[0])));
  check("补日期只查一次", calls.filter((c) => c.t === "getJiraIssue" && c.input.fields.length === 2).length === 1);
  check("副标题里的对阵、日期、人名拆开归位", pv && pv.subtitle === "HULL CITY vs NOTTINGHAM FOREST" && pv.info === "2 DEC • 8:30 PM WAT" && pv.sub2 === "AJAYI • AINA", JSON.stringify(pv && { s: pv.subtitle, i: pv.info, x: pv.sub2 }));
  check("免责声明不会进文案（Banner 自带）", pv && !/18\+|Gamble/i.test([pv.title, pv.subtitle, pv.info, pv.sub2].join(" ")));
  check("合成代码有补充说明行", comps.length && /补充说明（可编辑）/.test(comps[0].input.code));
  check("页面无脚本错误", !errs.length, errs.join(";"));
  console.log(out.join("\n")); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
