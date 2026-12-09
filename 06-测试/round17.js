// 合并页面 + 按月份分组：每个月一个分区，工单行「日期 · 单号 · 标题」放在对应月份里；行内成品在左、生图过程在右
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
run({ date: "2026-12-05", title: "又一单" }, 'putColumn(ticketSection(page,"B0B-590","成品"),[node("FRAME","o3",500,500)]);restack(page);');
const months = page.children.filter((n) => /^\d{4}-\d{2} · /.test(n.name)).sort((x, y) => x.y - y.y);
check("按月份分区，新月份在上", months.map((m) => m.name).join(" | ") === "2026-12 · 2026年12月（2 单） | 2026-11 · 2026年11月（2 单）", months.map((m) => m.name).join(" | "));
const ord = (x, y) => x.y - y.y || x.x - y.x;
const dec = months[0].children.sort(ord), nov = months[1].children.sort(ord);
check("新工单行名带日期和标题", dec.some((r) => r.name === "2026-12-03 · B0B-580 · 新单"));
check("月内按日期新→旧", dec.map((r) => r.name.match(/B0B-\d+/)[0]).join() === "B0B-590,B0B-580" && nov.map((r) => r.name.match(/B0B-\d+/)[0]).join() === "B0B-563,B0B-560", dec.concat(nov).map((r) => r.name).join(" | "));
const r580 = dec.find((r) => /B0B-580/.test(r.name)); const fin = r580.children.find((c) => c.name.startsWith("成品")), proc = r580.children.find((c) => c.name.startsWith("生图过程"));
check("行内成品在左、生图过程在右", fin && proc && fin.x < proc.x);
check("分区名带数量", fin.name === "成品（1）" && proc.name === "生图过程（1）");
const r560 = nov.find((r) => /B0B-560/.test(r.name));
check("旧格式分区并入行并改名", r560 && r560.children.some((c) => c.name === "成品（1）") && !page.children.includes(legacy));
const n563 = nov.find((r) => /B0B-563/.test(r.name)), n560 = nov.find((r) => /B0B-560/.test(r.name));
check("同一批（同一天）的单横排一行，单号大的在左", n563.y === n560.y && n563.x + n563.width < n560.x, [n563.x, n563.y, n560.x, n560.y].join(","));
check("不同日期上下排", dec.find((r) => /B0B-590/.test(r.name)).y < dec.find((r) => /B0B-580/.test(r.name)).y);
check("月份分区互不重叠", months[0].y + months[0].height <= months[1].y);
check("不是工单的分区排在最后", misc.y >= months[1].y + months[1].height);
check("Coco 母版不动", coco.x === 0 && coco.y === 0);
console.log(out.join("\n"));
