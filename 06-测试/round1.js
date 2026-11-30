const { boot, sleep } = require("./harness");
const out = []; const check = (name, ok, extra = "") => out.push((ok ? "PASS " : "FAIL ") + name + (extra ? " — " + extra : ""));
(async () => {
  // B. Jira 报错后修正再跑
  let a = boot(); await sleep(300);
  a.set(a.d.getElementById("fileInput"), "https://www.figma.com/design/1uVH1nbU0gUdFxayxCm3ul/x");
  a.set(a.node("jira").querySelector('[data-key="key"]'), "BAD-1");
  a.ctl.jiraFail = { code: "tool_error", server: "Atlassian Rovo", message: "Issue does not exist" };
  await a.draft();
  check("Jira 报错显示在节点上", a.node("jira").dataset.status === "error" && /Issue does not exist/.test(a.node("jira").textContent));
  a.ctl.jiraFail = null;
  a.set(a.node("jira").querySelector('[data-key="key"]'), "DEMO-2");
  await a.draft();
  check("修正工单号后再次运行能继续", a.node("jira").dataset.status === "done", a.st());
  // needs_reauth 文案
  a.ctl.jiraFail = { code: "needs_reauth", server: "Atlassian Rovo", message: "" };
  a.node("jira").querySelector('.head .icon-btn').click(); await sleep(200);
  check("needs_reauth 提示重新连接", /重新连接 Atlassian Rovo/.test(a.node("jira").textContent));
  a.ctl.jiraFail = null; a.node("jira").querySelector('.head .icon-btn').click(); await sleep(200);
  // C. 重新拆解变少
  a.ctl.banners = [{ name: "唯一", width: 1600, height: 900, title: "X", subtitle: "", prompt: "px" }];
  a.node("split").querySelector('.head .icon-btn').click(); await sleep(300);
  const prompts = a.d.querySelectorAll('.node[data-type="prompt"]');
  check("重新拆解变少时，多余分支有标记或被移除", prompts.length === 1 || [...prompts].some(p => /不在本次拆解/.test(p.textContent)), `prompt 节点 ${prompts.length} 个`);
  // D. 生成 3 张第 2 张失败
  a.ctl.banners = null;
  let b = boot(); await sleep(300);
  b.set(b.d.getElementById("fileInput"), "1uVH1nbU0gUdFxayxCm3ulAAAA");
  b.set(b.node("jira").querySelector('[data-key="key"]'), "DEMO-3");
  await b.draft();
  b.set(b.node("image").querySelector('[data-key="count"]'), "3");
  b.ctl.genFailAt = 2;
  await b.confirm();
  const im = b.node("image");
  check("多张生成中途失败：已生成的保留且可见", im.dataset.status === "error" && im.querySelectorAll(".thumb").length === 1, `thumbs=${im.querySelectorAll(".thumb").length} status=${im.dataset.status}`);
  check("失败原因可读", /credits exhausted/.test(im.textContent));
  // E. 刷新后恢复
  await sleep(400);
  const c = boot({ storage: b.storage() }); await sleep(300);
  check("刷新后节点与缩略图恢复", c.nodes().length === b.nodes().length && c.d.querySelectorAll(".thumb img").length >= 1, `${c.nodes().length}/${b.nodes().length}`);
  check("刷新后 Figma 文件保留", c.d.getElementById("fileInput").value.length > 0);
  // G. Delete 删除选中节点
  const n0 = c.nodes().length; c.node("compose").dispatchEvent(new c.w.Event("pointerdown", { bubbles: true }));
  c.d.body.dispatchEvent(new c.w.KeyboardEvent("keydown", { key: "Delete", bubbles: true })); await sleep(50);
  check("选中节点按 Delete 删除", c.nodes().length === n0 - 1);
  // 布局：分支纵向间距是否足够容纳 4 张缩略图的生图节点
  const ys = [...b.d.querySelectorAll('.node[data-type="image"]')].map(n => parseInt(n.style.top));
  check("分支纵向间距 ≥ 560", ys.length < 2 || Math.abs(ys[1] - ys[0]) >= 560, `间距 ${ys[1]-ys[0]}`);
  // 生成调用参数
  const gen = b.calls.find(x => x.tool === "generate_image");
  check("生图尺寸不超过 2048", gen && gen.input.width <= 2048 && gen.input.height <= 2048, gen && `${gen.input.width}x${gen.input.height}`);
  check("页面无脚本错误", !a.errs.length && !b.errs.length && !c.errs.length, [...a.errs, ...b.errs, ...c.errs].join("; "));
  console.log(out.join("\n")); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
