// 合并页面：每个工单一行「日期 · 单号 · 标题」，行内「成品」在左「生图过程」在右，按日期新→旧、单号大→小
const fs = require("fs"), path = require("path");
const s = fs.readFileSync(path.join(__dirname, "../01-工作流页面/banner-flow.html"), "utf8");
const a = s.indexOf("const PLACE_LIB = `"), b = s.indexOf("`;", a);
const lib = eval(s.slice(a + "const PLACE_LIB = ".length, b + 1));
const out = []; const check = (n, ok, x = "") => out.push((ok ? "PASS " : "FAIL ") + n + (x ? " — " + x : ""));
let id = 0;
function node(type, name, w = 100, h = 100) { return { id: "n" + (++id), type, name, x: 0, y: 0, width: w, height: h, children: [], parent: null,
  appendChild(c) { if (c.parent) c.parent.children.splice(c.parent.children.indexOf(c), 1); c.parent = this; this.children.push(c); },
  resizeWithoutConstraints(w, h) { this.width = w; this.height = h; }, remove() { this.parent.children.splice(this.parent.children.indexOf(this), 1); } }; }
const page = node("PAGE", "AI生成图片"); const figma = { createSection: () => node("SECTION", "") };
const coco = node("SECTION", "Coco 母版（工作流改图默认使用）"); page.appendChild(coco);
const misc = node("SECTION", "工作流资料与早期测试"); misc.x = 1557; misc.y = 5000; page.appendChild(misc);
const r563 = node("SECTION", "2026-11-23 · B0B-563 · 旧"); r563.x = 1557; page.appendChild(r563);
const legacy = node("SECTION", "B0B-560 · 成品（1 张）"); legacy.x = 1557; legacy.y = 3000; legacy.appendChild(node("FRAME", "old")); page.appendChild(legacy);
const run = (meta, code) => new Function("figma", "page", "node", "const TICKET_META=" + JSON.stringify(meta) + ";" + lib + code)(figma, page, node);
run({ date: "2026-12-03", title: "新单" }, 'putColumn(ticketSection(page,"B0B-580","生图过程"),[node("FRAME","img",1000,1300)]);putColumn(ticketSection(page,"B0B-580","成品"),[node("FRAME","out",1080,1350)]);restack(page);');
run({ date: "2026-11-23", title: "八" }, 'putColumn(ticketSection(page,"B0B-560","生图过程"),[node("FRAME","g",500,500)]);restack(page);');
const rows = page.children.filter((n) => /B0B-/.test(n.name)).sort((x, y) => x.y - y.y);
check("新工单行名带日期和标题", rows[0].name === "2026-12-03 · B0B-580 · 新单", rows[0].name);
check("按日期新→旧、同日单号大→小", rows.map((r) => r.name.match(/B0B-\d+/)[0]).join() === "B0B-580,B0B-563,B0B-560", rows.map((r) => r.name).join(" | "));
const r580 = rows[0]; const fin = r580.children.find((c) => c.name.startsWith("成品")), proc = r580.children.find((c) => c.name.startsWith("生图过程"));
check("行内成品在左、生图过程在右", fin && proc && fin.x < proc.x);
check("分区名带数量", fin.name === "成品（1）" && proc.name === "生图过程（1）");
const r560 = rows[2];
check("旧格式分区并入行并改名", r560.name.startsWith("2026-11-23 · B0B-560") && r560.children.some((c) => c.name === "成品（1）") && !page.children.includes(legacy), r560.name);
check("不是工单的分区排在最后", misc.y > Math.max(...rows.map((r) => r.y)));
check("Coco 母版不动", coco.x === 0 && coco.y === 0);
console.log(out.join("\n"));
