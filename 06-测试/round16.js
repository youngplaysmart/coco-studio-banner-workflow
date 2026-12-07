const { JSDOM } = require("jsdom"); const fs = require("fs");
const fx = JSON.parse(fs.readFileSync(require("path").join(__dirname,"fixture.json"), "utf8"));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const out = []; const check = (n, ok, x = "") => out.push((ok ? "PASS " : "FAIL ") + n + (x ? " — " + x : ""));
const calls = [], samples = [];
const CAT = { fileKey: "DwOQaO0cWnPMjHAYqt1hga", at: Date.now(), items: [
  { key: "k1", id: "1:1", name: "SPORT 4:5", section: "SPORTS", w: 1080, h: 1350, texts: ["CHAMPIONS LEAGUE"], zones: { logo: [37, 4, 26, 5], text: [[28, 11, 45, 9], [0, 76, 100, 18]] } },
  { key: "k2", id: "1:2", name: "BONUS", section: "BONUS", w: 1600, h: 900, texts: ["FREE SPINS"], zones: { logo: [3, 7, 19, 7], text: [[3, 30, 52, 38]] } } ] };
const dom = new JSDOM(fs.readFileSync(require("path").join(__dirname,"../01-工作流页面/banner-flow.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://claude.ai/x", beforeParse(w) {
  w.ResizeObserver = class { observe(){} unobserve(){} };
  w.localStorage.setItem("coco-lib-catalog-v4", JSON.stringify(CAT));
  const mcp = { callTool: async (s, t, input) => { calls.push({ t, input }); await sleep(4);
    if (t === "getAccessibleAtlassianResources") return { payload: [{ id: "cid", url: "https://x", scopes: ["read:jira-work"] }], content: [] };
    if (t === "atlassianUserInfo") return { payload: { account_id: "ME", name: "young" }, content: [] };
    if (t === "searchJiraIssuesUsingJql") return { payload: input.nextPageToken ? fx.p2 : fx.p1, content: [] };
    if (t === "getJiraIssue") return { payload: { key: input.issueIdOrKey, fields: { summary: "S", description: "D", attachment: [], status: { name: "待办" } } }, content: [] };
    if (t === "generate_image") return { payload: { nodeId: "9:" + calls.length }, content: [] };
    if (t === "use_figma") return { payload: { bannerId: "10:" + calls.length, width: 1080, height: 1350 }, content: [] };
    throw { code: "tool_error", message: t }; } };
  const sample = { limits: async () => ({ images: null }), json: async (txt) => { samples.push(txt); return { banners: [
    { name: "赛事竖版", width: 1080, height: 1350, title: "T", subtitle: "", coco: false, template: "T1", zone: "P_BOTTOM", prompt: "Stadium night. No text, letters or numbers. Real team crests are allowed where relevant. No BC or BC.GAME logos, wordmarks or brand marks, no watermark." },
    { name: "活动横版", width: 1600, height: 900, title: "T2", subtitle: "", coco: false, template: "", zone: "L_LEFT", prompt: "Casino glow." } ] }; } };
  const perms = { state: async () => "granted", request: async () => ({}), manage: async () => {} };
  w.claude = { use: async (n) => n === "mcp" ? mcp : n === "sample" ? sample : n === "permissions" ? perms : null };
} });
const w = dom.window, d = w.document; const errs = []; w.addEventListener("error", e => errs.push(e.message));
(async () => {
  await sleep(500);
  const fi = d.getElementById("fileInput"); fi.value = "https://www.figma.com/design/1uVH1nbU0gUdFxayxCm3ul/x"; fi.dispatchEvent(new w.Event("input"));
  d.querySelector('.node[data-type="board"] .tk .gen').click(); await sleep(900);
  const sp = samples[0] || "";
  check("拆解规则：允许球队队徽、禁止 BC 相关 Logo", /真实球队的队徽/.test(sp) && /BC \/ BC\.GAME/.test(sp));
  check("拆解规则：带上版式库的版位结论与每个版式的文字区", /竖版 Logo 在顶部居中/.test(sp) && /文字区 x 28–73%, y 11–20% \+ x 0–100%, y 76–94%/.test(sp), sp.match(/T1 \|[^\n]*/) && sp.match(/T1 \|[^\n]*/)[0]);
  const gens = calls.filter(c => c.t === "generate_image").map(c => c.input.prompt);
  const g1 = gens.find(g => /Stadium/.test(g)), g2 = gens.find(g => /Casino/.test(g));
  check("用了版式：按版式真实位置预留 Logo 与上下两个文字区，主体放在中间", g1 && /x 37–63%, y 4–9% completely empty/.test(g1) && /x 28–73%, y 11–20%/.test(g1) && /x 0–100%, y 76–94%/.test(g1) && /band between y 22% and y 74%/.test(g1), g1 && g1.slice(-400));
  check("没用版式：横版活动类左侧留给文字，主体放右侧", g2 && /x 0–56%, y 18–100%/.test(g2) && /right side \(x 58–100%\)/.test(g2), g2 && g2.slice(-300));
  check("提示词卡片显示版位说明", /版位预留/.test(d.querySelector('.node[data-type="prompt"] .tplpick .tplnote:last-child, .node[data-type="prompt"]').textContent));
  check("页面无脚本错误", !errs.length, errs.join(";"));
  console.log(out.join("\n")); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
