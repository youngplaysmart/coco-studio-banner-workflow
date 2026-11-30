const { boot, sleep } = require("./harness");
const out = []; const check = (name, ok, extra = "") => out.push((ok ? "PASS " : "FAIL ") + name + (extra ? " — " + extra : ""));
(async () => {
  const a = boot(); await sleep(300);
  a.set(a.d.getElementById("fileInput"), "not a link");
  check("无效 Figma 链接被标红", a.d.getElementById("fileInput").getAttribute("aria-invalid") === "true");
  check("确认面板显示 Figma 文件未设置", /Figma 文件未设置/.test(a.d.getElementById("confirm").textContent));
  a.set(a.d.getElementById("fileInput"), "https://www.figma.com/design/1uVH1nbU0gUdFxayxCm3ul/x?node-id=1-2");
  a.set(a.node("jira").querySelector('[data-key="key"]'), "https://x.atlassian.net/browse/b0b-526");
  await a.draft();
  const gj = a.calls.find(c => c.tool === "getJiraIssue");
  check("小写工单号也能识别", a.node("jira").dataset.status === "done" && gj && gj.input.issueIdOrKey === "DEMO-526", gj ? gj.input.issueIdOrKey : a.node("jira").textContent.slice(0, 80));
  // 正在运行时点击
  a.ctl.banners = null;
  const imgNode = a.node("image");
  if (imgNode) {
    a.set(imgNode.querySelector('[data-key="count"]'), "2");
    check("改张数后确认面板计数更新", /确认并生成 3 张图/.test(a.go().textContent), a.go().textContent);
    a.go().click(); await sleep(5);
    a.node("jira").querySelector('.head .icon-btn').click(); await sleep(5);
    check("运行中再点运行会提示", /正在运行其他节点/.test(a.d.getElementById("toast").textContent));
    await sleep(600);
  } else check("拆解后存在生图节点", false);
  // 提示词库
  const p = a.node("prompt");
  [...p.querySelectorAll(".chipbtn")].find(b => b.textContent === "保存为常用").click(); await sleep(20);
  const lib = JSON.parse(a.w.localStorage.getItem("coco-prompt-library-v1") || "[]");
  check("保存为常用写入提示词库", lib.length === 1);
  const p2 = a.d.querySelectorAll('.node[data-type="prompt"]')[1];
  p2.dispatchEvent(new a.w.Event("pointerdown", { bubbles: true }));
  a.d.getElementById("libBtn").click(); await sleep(20);
  [...a.d.querySelectorAll("#lib .chipbtn")].find(b => b.textContent === "使用").click(); await sleep(20);
  check("提示词库替换到选中节点", p2.querySelector('[data-key="prompt"]').value === lib[0].prompt);
  // 撤销替换
  a.d.getElementById("undoBtn").click(); await sleep(30);
  const p2b = a.d.querySelectorAll('.node[data-type="prompt"]')[1];
  check("撤销能恢复替换前的提示词", p2b && p2b.querySelector('[data-key="prompt"]').value !== lib[0].prompt);
  // 无 sample 时的降级
  const b = boot(); await sleep(300);
  b.w.claude = { use: async () => null };
  check("页面无脚本错误", !a.errs.length && !b.errs.length, [...a.errs, ...b.errs].join(";"));
  console.log(out.join("\n")); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
