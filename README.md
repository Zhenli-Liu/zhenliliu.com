# Zhenli Liu · Portfolio

可独立部署的静态个人作品集。入口为 `index.html`。

## 页面与链接

- 全站跳转链接在默认、悬停、聚焦和访问后都不加下划线。使用颜色或箭头标识链接，保留键盘焦点框。
- 案例和设计手记的章节直接从标题开始。目录负责分组和编号，标题上方不再单列编号、分类或日期。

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
| 页头与导航对比度 | `templates/site-header*.html`、`nav-contrast.js` | 共享页头和脚本缓存版本 |
| 章节目录与文档侧栏 | `design-tokens.css`、`section-navigation.css` | 案例与设计系统共用的间距 |
| 案例布局规范 | `patterns/case-study-layout.json`、`templates/case-layout-map.html`、`design-tokens.css` | 设计系统的布局说明和变量表 |
| 卡片与间距示例 | `index.html`、`tate.html` | 设计系统内嵌的真实页面片段 |
| 搜索 | 公开页面标题、章节和 `scripts/sync-search.py` | `search-index.js` |

从仓库根目录运行 `python3 scripts/sync-site.py`，检查改动后将源文件和生成文件一起提交。
运行 `python3 scripts/sync-site.py --check` 只检查，不改写文件。发布前会运行同一检查，发现差异时会停止构建。
