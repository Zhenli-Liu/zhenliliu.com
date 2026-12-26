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
| Tate Date 项目信息 | [content/projects/tate.json](content/projects/tate.json) | 首页卡片、案例角色、设计系统示例和搜索 |
| 页头与导航对比度 | `templates/site-header*.html`、`nav-contrast.js` | 共享页头和脚本缓存版本 |
| 章节目录与文档侧栏 | `design-tokens.css`、`section-navigation.css` | 案例与设计系统共用的间距 |
| 双语案例（Tate Date、Boeing、YourServe、Volvo、Bosch、IASDR） | 各案例 HTML、`case-grid.css` | 以 Tate Date 为参考，其他双语面板案例加入 `adopters`。同步时核对目录锚点、双语标题层级、图版顺序、尺寸与图注结构 |
| 交互案例与设计手记（ÆFFECT、Segway、Portfolio Journal） | 各案例 HTML、`case-grid.css`、`aeffect.css`、`journal.css` 和 `portfolio-journal.css` | 文件名加入 `interactive`，章节使用 `case-interactive`，标题和图注用 `data-en` 与 `data-zh` 原位切换。同步检查目录、双语标注和图片尺寸，预览时检查翻页和图表选择状态 |
| About 经历 | `about.css`、`accordion.css`、`accordion.js` | 工作与教育使用 `data-accordion`，行距和分隔线随日期列宽调整 |
| 品牌符号 | `brand.css` | 手记与设计系统按同一顺序排列五个符号。两处脚本从计算样式读取旋转角度 |
| 页脚 | `site-footer.css` | 统一维护联系区域、品牌光效和底栏 |
| 案例布局规范 | `patterns/case-study-layout.json`、`templates/case-layout-map.html`、`design-tokens.css` | 设计系统的布局说明和变量表 |
| 首页画廊与按钮示例 | `project-gallery.css`、`featured-works.js` | 精选作品、更多项目、设计系统的按钮与间距示例 |
| 卡片与间距示例 | `index.html`、`tate.html` | 设计系统内嵌的真实页面片段 |
| 搜索 | 公开页面标题、章节和 `scripts/sync-search.py` | `search-index.js` |

画廊翻页容器的 `data-gallery-for` 指向滚动区的唯一 ID。每张卡片用 `h3` 提供圆点的双语名称。共享脚本创建箭头和圆点，页面只负责排布。修改后在 `design-system.html?lang=zh#buttons` 试用翻页、显示尺寸和页头示例的明暗切换，再对照首页两组画廊。

从仓库根目录运行 `python3 scripts/sync-site.py`，检查改动后将源文件和生成文件一起提交。
运行 `python3 scripts/sync-site.py --check` 只检查，不改写文件。发布前会运行同一检查，发现差异时会停止构建。

## 内容管理试点

先用 Tate Date 验证重复信息的维护方式。编辑 [tate.json](content/projects/tate.json) 后运行
`python3 scripts/sync-site.py`，再用 `git diff` 检查实际变化。

| 字段 | 使用位置 |
| --- | --- |
| `card_title.en`、`card_title.zh` | 首页卡片、设计系统组件和排版示例、搜索结果。图片沿用英文替代文字 |
| `year` | 首页卡片和设计系统中的年份 |
| `role.en`、`role.zh` | 案例署名、排版和间距示例 |
| `search_terms` | 现有双语关键词搜索，不改变排序算法 |

只填写可公开的纯文本。四位年份用数字，双语字段需同时提供英文和中文。
案例正文、标题断行、图片裁切继续在相应 HTML 中维护。
试点只处理 Tate Date，其他项目仍沿用原有方式。
新字段需要在 `scripts/sync-projects.py` 中明确指定目标。范围由页面上的
`data-project`、`data-project-role`、`data-project-label` 标记和卡片链接确定。

浏览器读取生成好的 HTML 和搜索索引。构建不会把 `content/` 复制到 `dist/`，
但提交到仓库的源文件和输出到页面的文字都可能公开。

## Interests 年度回顾

原件保存在网站目录之外。网页版本保存在 `assets/review-24.enc`，包含原件之外的补充内容。更换密码时，在装有 pdfplumber 和 cryptography 的本地 Python 环境中运行 `python3 scripts/lock-review.py`，按提示输入当前密码和新密码，保留完整网页版本。发布构建只复制密文，不需要密码或上述依赖。已分发的旧副本仍可用旧密码打开。
