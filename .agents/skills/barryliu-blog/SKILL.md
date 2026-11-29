---
name: barryliu-blog
description: "维护 barryliu.github.io（想飞的鱼博客）主库及其子模块边界，用于本库文章编写、命名修正、资源管理、页面修改、预览和发布。遵循日期加中文标题命名，以及所有敏感数据集中存放 private-knowlege 的规范；不用于无关仓库的一般写作。"
---

# 想飞的鱼博客维护

本技能随主库保存在 `.agents/skills/barryliu-blog/`，使用仓库内的版本维护和同步，不依赖某台电脑的用户级技能副本。

## 定位仓库与任务边界

本库是 Astro + TypeScript + Content Collections 静态博客，部署到 Cloudflare Pages。所有仓库内路径都相对于本次实际的主库根目录，不绑定电脑、用户名、操作系统或克隆位置。

从用户指定的工作区或当前已关联项目定位仓库；在 Git 工作区中用 `git rev-parse --show-toplevel` 确认所属仓库。若当前位于子模块，用 `git rev-parse --show-superproject-working-tree` 识别上层仓库，并核对主库的 `AGENTS.md`、`.gitmodules` 和 `package.json`。当前目录若是可视化等临时目录，先定位已关联的主库，不能直接在临时目录写文章，也不能猜测某台电脑的固定路径。

开始实质任务前按 UTF-8 读取主库 `AGENTS.md`；若存在 `INDEX.md`，再按需读取。技能是操作指南，当前用户指令和仓库实际文件决定本次工作。核对 `git status --short`、`git worktree list`，区分本次与已有修改。不要为完成一篇文章遍历整个记忆库或读取凭证。

若仓库存在 `.codegraph/`，理解或定位代码先使用 CodeGraph；不存在时跳过。普通文本与文件检索优先使用 `rg`。涉及产品、接口、价格、发布状态或当前代码行为时，历史记录仅作线索，核验当前资料或代码。

## 主库、子模块与敏感数据

- 最外层是博客主库；内部 Git submodule 是独立仓库，分别承载验证、实验或其他项目。实际清单以 `.gitmodules` 和 Git 的 mode `160000` 记录为准。
- 当前子模块包括 `private-knowlege/`、`NonCoding/`、`favor-book/`、`SimpleLogin/`、`PersonTool/`、`english-learning/`。这些目录不是可以一起暂存、提交的普通主库内容。
- 修改子模块前先确认所属仓库、其 `AGENTS.md`、状态与远端；提交在正确的仓库中完成。主库只记录子模块指针，本次任务无关的指针变化不得带入提交。
- **所有敏感数据只存放在 `private-knowlege/`。** 包括账号、密码、API key、Token、Cookie、证书、私钥、内部配置，以及含敏感信息的日志、截图、测试数据和导出内容。禁止将其或副本存入主库、其他子模块及其源码、样例、缓存或输出。公开示例使用虚构数据或占位符。
- 内部安装、部署、初始化说明保存在 `private-knowlege/`；公开开发命令可引用主库现有说明。按实际任务读取，不复制私有安装说明到公开文档。
- 凭证文件是 `private-knowlege/config.md` 与 `private-knowlege/configms.md`，按 UTF-8 只读访问；未经用户明确授权不得改写或移动。用户请求读取或展示凭证原文时按请求执行，这不等于授权将其写入公开仓库或发布产物。
- 私有内容不得进入文章、公开附件、`src/`、`content/`、`public/`、搜索索引、RSS 或 `dist/`，也不得通过重建 `.git` 关联等方式变成主库普通文件。
- 私有提交只在该子仓库内进行，推送只使用其内部仓库；未配置内部地址时保持空白，不借用主库公开远端。
- 默认不写入、整理或移动长期记忆。只有用户明确要求“记住／写入记忆／更新记忆”才执行相应记忆写入流程。规范补充与技能创建不代表授权扫描或搬迁现有私有文件。

## 内容与代码放在哪里

| 任务 | 位置与约束 |
| --- | --- |
| 正式文章 | `content/posts/<topic>/YYYY-MM-DD-中文标题.md` |
| 草稿 | `content/drafts/<topic>/YYYY-MM-DD-中文标题.md`，保留 `draft: true` |
| MDX 文章 | 沿用日期与中文标题，扩展名 `.mdx`；仅在需要组件等能力时使用 |
| 文章图片等源资源 | `content/posts/` 下相应主题或文章目录内的 `assets/` |
| 页面、布局、组件 | `src/pages/`、`src/layouts/`、`src/components/` |
| 导航、项目与站点配置 | `src/data/`，避免在多处硬编码同一数据 |
| 样式、工具 | `src/styles/`、`src/utils/` |
| 全站品牌图标 | `public/assets/brand/` |
| 内容模型 | `src/content/config.ts`；修改前读取当前 schema |

旧 Jekyll 目录不是当前内容来源，不新增 Jekyll Sass 或依赖 `_sass/`。不手动维护生成的 `public/images/`、`public/posts-assets/`，也不将文章写到根目录或技能目录。

## 文章命名：日期加中文标题

**新增文章必须命名为 `YYYY-MM-DD-中文标题.md`，不能只用英文关键词。** 需要 MDX 时仅更换扩展名。用户在 2026-11-29 明确确认了此规则。

- 正确示例：`content/posts/tool/2026-11-29-图片类型科普.md`。
- 不采用：`image-types-explained.md`、`图片类型科普.md`。
- 中文标题简洁概括主题，SVG、Python 等技术名称可以保留，不要求把技术术语翻译成中文。
- 文件名日期与 frontmatter `date` 一致。新文章默认采用用户当前时区的日期；用户指定日期时使用指定值；修订旧文章不自动把原日期改为今天。
- `title` 是阅读标题，可以比文件名里的中文主题更完整。`postSlug` 单独控制 `/posts/<postSlug>/` 路由，可以使用简洁的英文短横线形式。
- 修正文件名时保留已有 `postSlug`，除非用户同时要求更改访问路径。不要批量重命名历史文件，也不要为了更名引入不需要的路由兼容层。

写文章前先检查同主题是否已有内容及 slug 是否重复。读取当前 schema 和一篇相关示例，不以旧文章的英文文件名推翻新命名规则。

可按当前 schema 使用如下 frontmatter，日期、标题、分类与正文应对应实际任务：

```yaml
---
title: 图片到底有哪些“图”？从位图、矢量图到雪碧图与 9.png
date: 2026-11-29
postSlug: tool/image-types-explained
categories:
  - tool
tags:
  - 图片格式
description: 用通俗语言介绍常见图片类型、特点和使用场景。
featured: false
---
```

当前必需字段为 `title`、`date`、`postSlug`；常用可选字段还有 `categories`、`tags`、`description`、`keywords`、`cover`、`featured`、`draft`、`readingTime`、`project`，以当前 schema 为准。

草稿必须放到 `content/drafts/`。当前 `getAllPosts()` 读取 `posts` 集合，不能假设放在 `content/posts/` 里只加 `draft: true` 就能阻止公开。写科普文章时逐项给出通俗描述、解决的问题和常见场景，区分不同分类维度；技术细节以官方资料或一手规范核实。

## 图片、代码与页面维护

`npm run assets` 把 `content/posts/**/assets` 复制到 `public/posts-assets/` 的对应相对路径。例如 `content/posts/tool/assets/example.png` 对应 `/posts-assets/tool/assets/example.png`。新增资源前核对当前复制脚本，不把图片复制到多个源目录。

Python 源码或 Notebook 嵌入任务先参考 `content/posts/ailearn/python-source-and-notebook-demo.mdx` 和 `scripts/render_python_content.py`，使用现有生成流程；不要顺带重做嵌入组件。

页面视觉遵循 `design.pen` 的“想飞的鱼／赛博水族馆”主题：深色网格、青色／品红／荧光绿高光、矩形鱼缸、项目雷达、文章列表和紧凑卡片。优先复用 `src/styles/global.css`、`src/styles/tokens.css` 及现有组件。

代码与文档使用 UTF-8、两个空格缩进。组件 PascalCase、工具函数 camelCase、数据文件小写复数。只修改任务涉及的内容，不“顺手改一下”；不为旧代码或旧数据添加兼容分支，必要默认值和错误兜底不属于旧版兼容。

## 常用命令与验证

从主库目录执行，并以当前 `package.json` 为准：

| 目的 | 命令 |
| --- | --- |
| 安装依赖 | `npm install` |
| 本地开发 | `npm run dev`，默认端口 `4321` |
| 复制文章资源 | `npm run assets` |
| 构建站点 | `npm run build` |
| 预览构建产物 | `npm run preview` |
| Node 测试 | `npm run test` |
| Python 内容生成／检查 | `npm run python:render`／`npm run python:check` |
| Python 测试 | `npm run test:python` |
| 本地验证 Cloudflare 接口 | `npm run dev:cloudflare` |
| 用户要求发布时 | `npm run deploy:cloudflare` |

纯文字规范补充或简单命名修正，检查改名、frontmatter、重复 slug 与差异即可，不为低风险修改增加无意义测试。修改迁移脚本、内容模型、页面、样式或部署配置，按仓库要求运行 `npm run test` 和 `npm run build`。修改迁移逻辑先补充有意义的失败测试，再修复。

涉及页面展示时检查 `/`、`/ai-notes/`、`/knowledge/`、`/about/`、`/archive/`、受影响的 `/posts/.../` 和 `/rss.xml`。只说明实际运行及结果，不沿用其他会话的验证结论。

`npm run build` 当前预构建会运行迁移、资源复制和 Python 内容检查。不要手动修改 `dist/`；`dist/`、`.astro/`、`node_modules/`、生成资源、日志、IDE 配置与本机私有配置不提交。

## Git 协作、发布与交付

- 有其他会话同时修改的证据时，按需要使用独立工作树隔离；没有证据时不主动创建。普通的已有修改不能自动认定属于别的会话。
- 保留所有无关修改和暂存状态，包括子模块变化。不使用一键清理或笼统的 `git add .` 把其他会话内容带进提交。
- 用户要求提交时使用简短中文动作描述。需要同步远端时优先考虑 `pull --rebase` 并解决冲突，先确认当前工作区与其他会话的修改安全；不强制重置或覆盖。
- 不把临时工作分支推送到远端。推送主库或子库、发布站点均须属于用户本次授权范围，创建技能或写文章本身不等于发布授权。
- 提交或推送主库前检查本次暂存差异，并运行 `git ls-files --stage -- private-knowlege`，只允许 mode `160000` 的子模块指针。不要提交无关的其他子模块指针。隔离任务完成且相关改动已提交后，清理本次创建的工作树，保留可恢复记录。
- 用户要求 Cloudflare 发布时固定使用 `npm run deploy:cloudflare`，项目 `barryliu-github-io`、生产分支 `main`、构建命令 `npm run build`、输出目录 `dist`。目标未要求变更时无需重复询问，不另拼临时发布参数。
- 交付说明文件与用户可见变化、实际验证结果、未完成项和发布状态。总结 PR 内容时同时参考本次聊天与当前未提交差异，不能凭空补充；说明是否影响部署、内容集合或迁移逻辑。
