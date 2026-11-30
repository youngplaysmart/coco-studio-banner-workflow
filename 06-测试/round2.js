const { boot, sleep } = require("./harness");
const out = []; const check = (name, ok, extra = "") => out.push((ok ? "PASS " : "FAIL ") + name + (extra ? " — " + extra : ""));
(async () => {
  let a = boot(); await sleep(300);
  a.set(a.d.getElementById("fileInput"), "https://www.figma.com/design/1uVH1nbU0gUdFxayxCm3ul/x");
  a.set(a.node("jira").querySelector('[data-key="key"]'), "BAD-1");
  a.ctl.jiraFail = { code: "tool_error", server: "Atlassian Rovo", message: "Issue does not exist" };
  await a.draft();
  a.ctl.jiraFail = null;
  a.set(a.node("jira").querySelector('[data-key="key"]'), "DEMO-2");
  await a.draft();
  check("修正工单号后再次运行能继续", a.node("jira").dataset.status === "done" && a.node("split").dataset.status === "done", a.st());
  check("拆出 2 条分支", a.d.querySelectorAll('.node[data-type="prompt"]').length === 2);
  // 重新拆解只剩 1 张
  a.ctl.banners = [{ name: "唯一", width: 1600, height: 900, title: "X", subtitle: "", prompt: "px" }];
  a.node("split").querySelector('.head .icon-btn').click(); await sleep(300);
  const orphanText = [...a.d.querySelectorAll('.node')].filter(n => /不在本次拆解/.test(n.textContent)).length;
  check("多余分支被标记（提示词/生图/合成 3 个节点）", orphanText === 3, `标记 ${orphanText}`);
  check("确认面板只计 1 张图", /确认并生成 1 张图/.test(a.go().textContent), a.go().textContent);
  await a.confirm();
  const gens = a.calls.filter(c => c.tool === "generate_image").length;
  check("确认后只为有效分支生图", gens === 1, `生图 ${gens} 次`);
  // 删除孤立分支
  const del = [...a.d.querySelectorAll('.node[data-type="prompt"] .chipbtn')].find(b => b.textContent === "删除这条分支");
  const before = a.nodes().length; del && del.click(); await sleep(50);
  check("一键删除孤立分支", a.nodes().length === before - 3, `${before}→${a.nodes().length}`);
  // 重新拆解回到 2 张：新分支出现且不与旧分支重叠
  a.ctl.banners = null;
  a.node("split").querySelector('.head .icon-btn').click(); await sleep(300);
  const ys = [...a.d.querySelectorAll('.node[data-type="image"]')].map(n => parseInt(n.style.top)).sort((x,y)=>x-y);
  check("重新拆解后分支数正确且间距足够", ys.length === 2 && ys[1] - ys[0] >= 560, ys.join(","));
  // 第一个分支的已生成结果变为需重跑
  check("提示词更新后下游标为需重跑", a.node("image").dataset.status === "stale", a.node("image").dataset.status);
  // 撤销能恢复删除
  check("页面无脚本错误", !a.errs.length, a.errs.join(";"));
  console.log(out.join("\n")); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
