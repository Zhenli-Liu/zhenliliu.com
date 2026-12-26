# Zhenli Liu · Portfolio

可独立部署的静态个人作品集。入口为 `index.html`。

## 页面与链接

- 全站跳转链接在默认、悬停、聚焦和访问后都不加下划线。使用颜色或箭头标识链接，保留键盘焦点框。
- 案例和设计手记的章节直接从标题开始。目录负责分组和编号，标题上方不再单列编号、分类或日期。

## 设计系统审计

[2026-12-26 审计基线与复测步骤](docs/design-system-audit.md)记录了双语页面实测、组件差异和修复顺序。在仓库根目录运行 `python3 scripts/audit-design.py` 查看当前清单，添加 `--details` 可定位样式来源。审计只读。同步和构建时会检查样式链接、文档引用、重复的全局字号与间距定义，以及六组导航文字的明暗对比度。浅底 Works 和 Interests 保留原品牌色，已知低对比度会提示警告，低于原有基线仍会阻止构建。

审计会检查重复加载的样式和组件缺少的依赖。`no_direct_link` 只统计没有根页面直接引用的样式，`unreferenced_styles` 还会排除嵌入阅读器及动态组件加载的文件。删除样式前仍需核对脚本引用。案例、手记与 About 的排版写入 CSS，构建时检查页面是否重新出现内联样式。

## 设计系统更新记录

在 `design-system.html#changelog` 新增版本时，沿用上一条的标题结构，填写日期、提交短哈希和本次实际使用的模型。模型名称保留原文，字段标签使用「模型」和「Model」。同一版本使用多个模型时逐一列出。

## 本地预览

在此文件夹运行：

```sh
python3 -m http.server 4321 --bind 127.0.0.1
```

浏览器打开 http://127.0.0.1:4321/。

## Cloudflare Pages

在 GitHub 仓库的根目录构建。框架选 None，构建命令为 `python3 scripts/build-pages.py`，输出目录为 `dist`。使用 Python 3 标准库和 Git 即可。

发布脚本从 Git 跟踪的文件中选择页面、样式、脚本和静态资源。每次构建前会执行下方的一致性检查。新增资源目录时，同步更新发布范围。

九号项目使用公开版 `assets/ninebot/practices.html`。逐张确认可公开的研究图版另存到 `assets/ninebot/images/reviewed/`。本地预览可用 `?lang=zh&view=public#aesthetics` 核对公开版。未审阅图版、附件、浏览器配置和本地工具不进入发布目录。请勿直接上传整个工作目录。

## 维护共享设计

| 修改目标 | 编辑入口 | 同步范围 |
| --- | --- | --- |
| 项目与开发手记 | [content/projects/](content/projects/) | 首页卡片、案例角色、设计系统示例和搜索 |
| 页头与导航对比度 | `templates/site-header*.html`、`nav-contrast.js` | 共享页头和脚本缓存版本 |
| 章节目录与文档侧栏 | `design-tokens.css`、`section-navigation.css` | 案例与设计系统共用的间距 |
| 双语案例（Tate Date、Boeing、YourServe、Volvo、Bosch、IASDR） | 各案例 HTML、`case-grid.css` | 以 Tate Date 为参考，其他双语面板案例加入 `adopters`。同步时核对目录锚点、双语标题层级、图版顺序、尺寸与图注结构 |
| 交互案例与设计手记（ÆFFECT、Segway、Portfolio Journal） | 各案例 HTML、`case-grid.css`、`aeffect.css`、`journal.css` 和 `portfolio-journal.css` | 文件名加入 `interactive`，章节使用 `case-interactive`，标题和图注用 `data-en` 与 `data-zh` 原位切换。同步检查目录、双语标注和图片尺寸，预览时检查翻页和图表选择状态 |
| 工作与教育内容 | [content/experiences.json](content/experiences.json) | About 履历摘要、案例链接、设计系统示例和搜索 |
| 研究方法与思考主题 | [content/topics.json](content/topics.json) | 双语关键词与公开章节之间的关联 |
| About 经历样式 | `about.css`、`accordion.css`、`accordion.js` | 工作与教育使用 `data-accordion`，行距和分隔线随日期列宽调整 |
| 品牌符号 | `brand.css` | 手记与设计系统按同一顺序排列五个符号。两处脚本从计算样式读取旋转角度 |
| 页脚 | `site-footer.css` | 统一维护联系区域、品牌光效和底栏 |
| 案例布局规范 | `patterns/case-study-layout.json`、`templates/case-layout-map.html`、`design-tokens.css` | 设计系统的布局说明和变量表 |
| 首页画廊与按钮示例 | `project-gallery.css`、`featured-works.js` | 精选作品、更多项目、设计系统的按钮与间距示例 |
| 卡片与间距示例 | `index.html`、`tate.html` | 设计系统内嵌的真实页面片段 |
| 搜索 | 公开页面标题、章节和 `scripts/sync-search.py` | `search-index.js` |

画廊翻页容器的 `data-gallery-for` 指向滚动区的唯一 ID。每张卡片用 `h3` 提供圆点的双语名称。共享脚本创建箭头和圆点，页面只负责排布。修改后在 `design-system.html?lang=zh#buttons` 试用翻页、显示尺寸和页头示例的明暗切换，再对照首页两组画廊。

从仓库根目录运行 `python3 scripts/sync-site.py`，检查改动后将源文件和生成文件一起提交。
运行 `python3 scripts/sync-site.py --check` 只检查，不改写文件。发布前会运行同一检查，发现差异时会停止构建。

## Phase 5 · Content System

每个项目的文件名对应页面名，例如 [volvo.json](content/projects/volvo.json) 对应 Volvo 案例。首页决定卡片顺序，About 决定履历顺序，章节目录提供章节名与链接。项目正文、图版、标题断行和经历详情仍在 HTML 中编辑。

| 想修改的内容 | 修改位置与同步规则 |
| --- | --- |
| 作品卡片与案例署名 | 项目中的 \`card_title\`、\`year\`、\`role\`。英文标题也用于有文字的卡片图片说明。开发手记没有角色署名。 |
| 搜索里的项目名称与关键词 | \`context\` 提供搜索结果中的项目简称，\`aliases\` 为跨章节别名，\`search_terms\` 为项目关键词，\`chapter_terms\` 按章节 ID 补充关键词。 |
| 工作或教育经历 | \`experiences.json\` 的键对应 About 的 \`experience-<键>\`。用 \`period\`、\`title\`、\`subtitle\` 维护年份和两行文字。工作条目的 \`project\` 指向项目文件名，项目角色和履历职位分别编辑。搜索默认使用机构名称，可用 \`search_label\` 提供简称。 |
| 研究方法与思考主题 | \`topics.json\` 中的 \`kind\` 为 \`method\` 或 \`reflection\`，\`label\` 提供中英文名称，\`sources\` 只接受现有公开章节。每次新增关联都需核对原文。 |

例如，Volvo 和 Bosch 都在项目中做过可用性测试。在 \`usability-testing\` 的 \`sources\` 中维护两个章节，站内搜索「可用性测试」和「Usability testing」都能跳到这两段原文。搜索「沃尔沃 可用性测试」可以限定项目。思考主题沿用相同方式，主题名称用于检索，观点以所链接的正文为准。

### 如何更新

1. 修改 JSON，双语字段同时填写 \`en\` 和 \`zh\`，使用纯文本和四位年份。新项目先建立同名页面、首页卡片和章节目录，按上表接入布局规范。新经历要在 About 对应分组中放入带稳定 ID 的条目。
2. 运行 \`python3 scripts/sync-site.py\`，检查 \`git diff\`，将内容源和生成结果一起提交。直接修改生成的标签会在下次同步时被覆盖。
3. 运行 \`python3 scripts/sync-site.py --check\` 和 \`python3 scripts/test-content.py\`。后者使用临时副本测试修改、失效链接、缺失翻译和重复同步。

只提交可公开的内容。浏览器直接读取 HTML 和搜索索引，发布目录不复制 \`content/\`。仓库中的源文件仍可能公开。正文、加密回顾和研究附件不自动进入搜索。

## Interests 年度回顾

原件保存在网站目录之外。网页版本保存在 `assets/review-24.enc`，包含原件之外的补充内容。更换密码时，在装有 pdfplumber 和 cryptography 的本地 Python 环境中运行 `python3 scripts/lock-review.py`，按提示输入当前密码和新密码，保留完整网页版本。发布构建只复制密文，不需要密码或上述依赖。已分发的旧副本仍可用旧密码打开。
