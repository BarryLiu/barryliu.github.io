# Repository Guidelines（仓库指南）

## 最高优先级：私有知识库绝不能提交到外层公开仓库

**`private-knowlege/` 是存放敏感内容的独立 Git submodule。绝对禁止将其中的文件正文、凭证、附件以及它们的副本或导出内容提交或推送到外层 GitHub 公开仓库。此规则适用于人工操作、脚本和所有 AI Agent。**

- 外层仓库只能记录 `.gitmodules` 配置和 `private-knowlege` 的 submodule 提交指针（Git mode 必须为 `160000`），不能追踪该目录下的任何具体文件。
- 私有文件只能在 `private-knowlege/` 子仓库内提交，并且只能推送到内部 Git 仓库。内部地址尚未配置时保持空白，禁止使用外层 GitHub `origin` 或其他公开仓库代替。
- 重要安装说明、环境部署与初始化步骤、内部服务配置，以及账号、密码、API key、Token、Cookie、证书、私钥等凭证，统一存放在 `private-knowlege/`。今后新增或更新这些内容时，必须在子仓库内操作，禁止写入外层公开仓库的文档、代码或附件。
- 重要安装说明位于 `private-knowlege/MAC_README.md`。
- 重要凭证现位于 `private-knowlege/config.md` 和 `private-knowlege/configms.md`；按 UTF-8 只读方式读取，未经用户明确授权不得改写或移动。
- 禁止移除或绕过子仓库的 `.git` 关联，将私有目录作为普通文件夹交给外层 Git 追踪；禁止将私有内容复制、合并或同步到外层被追踪的文件中。
- 公开站点的构建、资源复制、搜索索引和 RSS 不得读取或包含私有内容，也不得将私有内容写入 `src/`、`content/`、`public/` 或公开构建产物。
- 提交或推送外层仓库前，检查暂存差异和 `git ls-files --stage -- private-knowlege`，确认只有 mode `160000` 的子仓库指针，没有任何私有文件正文；发现越界时先修正，禁止继续提交或推送。

## 项目结构

本仓库当前主站是一个 **Astro + TypeScript + Content Collections** 静态博客，部署目标是 **Cloudflare Pages**。旧 Jekyll 文章和草稿已迁移到 Astro Content Collections，旧 Jekyll 目录结构不再作为内容来源。

Astro 入口在 `src/`：页面放在 `src/pages/`，布局放在 `src/layouts/`，组件放在 `src/components/`，站点数据放在 `src/data/`，通用样式放在 `src/styles/`，工具函数放在 `src/utils/`。正式文章位于 `content/posts/`，草稿位于 `content/drafts/`，内容集合 schema 在 `src/content/config.ts`。迁移脚本是 `scripts/migrate-posts.mjs`，静态资源复制脚本是 `scripts/copy-static-assets.mjs`。构建产物是 `dist/`，Astro 缓存是 `.astro/`，不要提交。

## 文件结构规范

新增页面优先放在 `src/pages/`，新增组件放在 `src/components/`，新增布局放在 `src/layouts/`。新增站点级数据优先放在 `src/data/`，不要把导航、项目列表、社交链接硬编码散落到多个页面里。新增正式文章写入 `content/posts/<topic>/title.md`，新增草稿写入 `content/drafts/<topic>/title.md` 并保留 `draft: true`。全站品牌图标放在 `public/assets/brand/`，构建前复制出来的 `public/images/`、`public/posts-assets/` 不要手动维护。

## 构建、测试和本地运行

- `npm install`：安装 Astro 和构建依赖。
- `npm run migrate`：兼容旧迁移入口；旧 Jekyll 目录不存在时返回 0，不覆盖现有 Astro 内容。
- `npm run assets`：从 `content/posts/**/assets` 复制文章静态资源到 `public/posts-assets/` 兼容路径，并复制根 `favicon.ico`。
- `npm run dev`：启动 Astro，本地访问 `http://localhost:4321`。
- `npm run build`：执行迁移、复制资源并构建 `dist/`。
- `npm run preview`：预览 `dist/`。
- `npm run dev:cloudflare`：先构建 `dist/`，再用 Wrangler Pages 本地预览 Cloudflare Functions 和 KV 绑定。
- `npm run deploy:cloudflare`：完成生产构建后，将 `dist/` 发布到 Cloudflare Pages 项目 `barryliu-github-io`；生产分支固定为 `main`。
- `npm run test`：运行 Node 内置测试，覆盖迁移和项目配置。
- `docker compose up`：用 Node 22 容器启动 Astro dev server。
- `docker compose run --rm astro npm run build`：在容器中执行完整构建。

Cloudflare Pages 配置：Build command 使用 `npm run build`，Build output directory 使用 `dist`，Node 版本建议 `22`。如使用 GitHub Actions 发布，需要配置 `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID` 和 `CLOUDFLARE_PROJECT_NAME`。文章访问量和赞/踩统计使用 Pages Function `functions/api/post-stats.ts` 与 KV 绑定 `POST_STATS`；Cloudflare 后台需要创建同名 KV namespace，并让 Pages 项目绑定为 `POST_STATS`。文章收藏使用 GitHub OAuth 登录和 Pages Function `/api/favorites`，收藏数据存入 KV 绑定 `POST_FAVORITES`；Cloudflare 后台需要创建同名 KV namespace，并配置环境变量/密钥 `GITHUB_OAUTH_CLIENT_ID`、`GITHUB_OAUTH_CLIENT_SECRET`、`AUTH_COOKIE_SECRET`。本地调试统计和收藏接口使用 `npm run dev:cloudflare`，接口路径是 `/api/post-stats`、`/api/favorites`、`/api/auth/me`。

发布约定：默认直接执行 `npm run deploy:cloudflare`，不要再临时拼接 Wrangler 发布参数。Cloudflare Pages 项目固定为 `barryliu-github-io`，生产分支固定为 `main`，不再使用 `master`。除非用户明确要求变更发布目标，否则无需重复询问项目名或生产分支。

## 编码和命名规范

TypeScript、Astro、Markdown、YAML、CSS 都使用 UTF-8。保持两个空格缩进。组件文件使用 PascalCase，例如 `CyberHero.astro`；工具函数使用 camelCase；数据文件使用小写复数名，例如 `projects.ts`。文章文件名使用短横线关键词，例如 `content/posts/skill/pyqt6-learn.md`。迁移脚本会把旧 Jekyll frontmatter 统一为 Astro Content Collections 可读格式。

## 主题设计规范

当前主题来源是 `design.pen` 的“想飞的鱼 / 赛博水族馆”设计系统。修改首页、导航、项目卡、文章卡、分类/标签、关于页、AI 笔记和知识库页面时，优先贴合设计稿中的深色网格背景、青色/品红/荧光绿高光、矩形全息鱼缸、项目雷达、文章列表和紧凑卡片结构。样式主入口是 `src/styles/global.css` 和 `src/styles/tokens.css`，组件内部可使用 scoped CSS。不要再新增 Jekyll Sass，也不要依赖 `_sass/`。

## 验证要求

修改迁移脚本、内容模型、页面、样式或部署配置后，至少运行 `npm run test` 和 `npm run build`。涉及页面展示时，还要本地打开或请求关键页面：`/`、`/ai-notes/`、`/knowledge/`、`/about/`、`/archive/`、任意一篇 `/posts/.../` 文章，以及 `rss.xml`。当前正式文章目标是 `content/posts/` 下 185 篇，草稿在 `content/drafts/` 下且不生成公开文章路由。不要提交 `dist/`、`.astro/`、`node_modules/`、复制生成的 `public/images/`、`public/posts-assets/`、日志、临时文件、IDE 配置或本机私有配置。

## 提交和 PR 规范

提交信息使用简短中文动作描述，例如：`迁移 Astro 博客`、`同步 Cloudflare 部署配置`、`优化赛博水族馆首页`。PR 内容需要说明：本次改了哪些页面/组件/脚本、是否改动部署配置、是否影响内容集合或迁移逻辑、是否已运行 `npm run test` 和 `npm run build`。视觉变化需要附截图或说明影响页面。涉及 Cloudflare 发布时，说明 Pages 项目名、构建命令和输出目录。

## 给 AI Agent 的特别说明

收到“总结需要提交 PR 的内容”这类请求时，必须同时参考当前 Git 未提交变更和本次 session 的聊天上下文。总结应包含：变更范围、主要文件、用户可见影响、验证结果、风险或未验证项。不要凭空补充没有在 diff 或聊天中出现的内容。修改迁移逻辑时，优先补充 `tests/*.test.mjs`，先看到测试失败，再实现修复。
