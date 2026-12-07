# BC.GAME Banner 排版规范（工作流自动套用）

来源：Design Research · 字体测试 ·「Google Sans Flex · Typography Guidelines」（node 696:6226）

## 字体
- 全部文字使用 **Google Sans Flex**；GRAD 0、ROND 0、opsz 自动；标题大写、字距 0；放不下时缩小字号，不收紧字距。
- **Casino**：宽度 wdth 100
  - H1 标题：Black 900 · 128–160 px · 行距 90%
  - H2 副标题：ExtraBold 800 · 48–64 px · 行距 90%
- **Sports**：宽度 wdth 72（日期时间信息行用 wdth 100）
  - H1 标题：ExtraBold 800 · 120–160 px · 行距 80%
  - H2 对阵：ExtraBold 800 · 80–100 px · 行距 80%，“vs” 小写、字号 80%
  - 信息行（日期 / 时间）：ExtraBold 800 · wdth 100 · 36–64 px · 行距 100%
- 免责声明：Bold 700 · wdth 100 · 20–22 px · 大写（18+ | T&Cs apply | Gambleaware）
- 高亮只用品牌绿 #24EE89。

## BC Logo
- Sports：组件「BC.GAME Logo」（Layout=Horizontal, Theme=On Dark），276×61
  - 竖版 1080×1350：顶部居中，y 54
  - 横版 1600×900：左上 x 82、y 60
- Casino：组件「Base Logo/Horizontal Colorful」（Dark Mode=Yes），300×67
  - 横版 1600×900：左上 x 50、y 60
  - 竖版：顶部居中
- 其他尺寸按宽度等比缩放（横版以 1600、竖版以 1080 为基准）。

## 生成图版位
- 生成图里不放 BC 相关 Logo 与文字，可以有真实球队队徽；Logo 区与文字区保持干净（见工作流「版位」）。


## 文字角色与强调（工作流自动排版）

| 角色 | 卡片字段 | Casino | Sports |
| --- | --- | --- | --- |
| H1 主标题 | 主标题 | Black 900 · wdth 100 · 128–160px · 行距 90% | ExtraBold 800 · wdth 72 · 120–160px · 行距 80% |
| H2 副标题 / 对阵 | 副标题 | ExtraBold 800 · wdth 100 · 48–64px | ExtraBold 800 · wdth 72 · 80–100px，“vs” 小写 80% |
| 信息行（日期时间） | 信息行 | — | ExtraBold 800 · wdth 100 · 36–64px · 品牌绿 |
| 分类标签 | 分类标签 | ExtraBold 800 · wdth 100 · 40–48px · 品牌绿 | — |
| 免责声明 | 自动 | Bold 700 · wdth 100 · 22px · #B3BEC1 | Bold 700 · wdth 100 · 20px · #849194 |

- 全部大写、字距 0；放不下就缩小字号，不收紧字距。
- 强调只用品牌绿 #24EE89：Sports 有日期行时日期行就是强调；否则用卡片里「品牌绿突出的词」；都没有时对阵里的 “vs” 用绿色。
- 主标题折成两行时按词均分（例：CRASHX / IS LIVE）。
- 需求没给文案时，拆解会按需求写 2–4 个英文单词的短标题（不编造球队、日期、赔率、金额），可在卡片里直接改。

## 版面参考：Design Library（[Social] Design Library · Library 页）

- 每张海报合成时，从 Design Library 里自动挑最接近的 Banner 作版面参考：比例相同 → 同类（Sports / Bonus、Coco、周年等）→ 文案行（对阵、日期、分类标签、副标题）对得上 → 拆解时选的 T 编号优先。
- 照参考来的：BC Logo 的位置和大小、每行文字的先后顺序、对齐方式、相对字号、行间距，整组文字的锚点（底部版面贴底，左侧版面居中），免责声明位置。
- 不照参考来的：字体。库里的 Banner 多数还在用 Bebas / Averta，合成时一律换成《Google Sans Flex 字体规范》（Casino wdth 100，Sports wdth 72，强调只用品牌绿）。
- 因此不再直接复制版式组件（会把旧字体带进来）；版式库没比例相同的 Banner 时按字体规范默认排版。
- 版式目录缓存 6 小时；Design Library 新增或改了 Banner，在「提示词库 / 版式」里刷新即可。
