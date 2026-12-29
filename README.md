# Pine · Hexo Theme

**简体中文** | [English](README.en.md)

<img src="source/pine.svg" width="72" alt="Pine logo">

Pine 是一套偏向文档阅读体验的 Hexo 主题，包含松林主视觉、个人主页、全部展开的博客概览、分类树、一键展开与折叠、章节目录、浅色/深色模式、全文搜索、代码复制、项目、归档、友链、关于、文章分享和可选评论/留言板/阅读量。 另有 [Pine for Hugo](https://github.com/dreamay/hugo-theme-pine)。


### 1.3.10 细节修复

分类与标签按名称排序（中文按站点语言排序）；文章元信息与标签分行，RSS 链接在页脚技术信息旁独立留出间距；限定元信息样式作用范围，修复代码语法高亮冲突，并刷新样式缓存。无新增依赖。

### 1.3.9 阅读与导航体验

顶栏提供全局搜索入口，复用已有全文索引；加载中不误报空结果。手机端主导航进入带关闭按钮和遮罩的抽屉，文章页可打开独立本文目录。最近更新包含最新置顶文章；卡片优先使用 description，无则自动截取。页脚 RSS 链接指向站点的原生文章摘要订阅（Hugo 首页 RSS 可按站点输出配置关闭）。阅读时长为估算；更新时间仅在明确的 updated 或 lastmod 晚于发布日期时显示。

## 官方文档 / Official documentation

[Pine 官方文档](https://pine-docs.mxsong.com/) · 简体中文、繁體中文、English

提供快速上手、安装与配置、文章写作、主题功能、部署、升级和常见问题说明。

Explore the multilingual installation, configuration, writing, deployment, upgrade, and troubleshooting guides.

## 在线演示

[体验 Pine 主题 · 松果博客 Hexo 版](https://hexo.mxsong.com/)

可查看主页、博客目录、项目展示、归档和文章阅读样式。

## 作者的其他项目

Pine 由 MXSONG 开发。这里是作者的公开作品，欢迎体验：

- [星梦账单 · DreamBill](https://dreambill.mxsong.com/)：iOS 个人记账、资产管理、离线小票识别与待办工具。
- [KnoFlow · 知行台](https://github.com/dreamay/KnoFlow)：支持 macOS 的本地个人效率与知识工作台。
- [yuque2obsidian](https://github.com/dreamay/yuque2obsidian)：语雀知识库迁移 Obsidian Markdown 的工具。
- [星木评测](https://jichang.mxsong.com/)：跨境网络服务评测、参数对比与选型参考。

这些链接也是项目卡片的配置示例。主题默认项目列表为空，安装者可以在自己的 `_config.pine.yml` 中自由添加、替换或删除项目。例如：

```yaml
projects:
  - name: 星梦账单 · DreamBill
    description: iOS 个人记账与生活记录应用
    url: https://dreambill.mxsong.com/
    intro_url: /projects/dreambill/ # optional
    tags: [iOS, SwiftData, iCloud]
  - name: KnoFlow · 知行台
    description: 支持 macOS 的个人工作台
    url: https://github.com/dreamay/KnoFlow
    tags: [Python, AI, macOS]
  - name: yuque2obsidian
    description: 语雀笔记迁移工具
    url: https://github.com/dreamay/yuque2obsidian
    tags: [Python, Obsidian]
  - name: 星木评测
    description: 跨境网络服务对比与选型参考
    url: https://jichang.mxsong.com/
    tags: [网络技术, 评测]
```

项目按配置中排列的顺序显示，宽屏三列、较窄屏幕两列、手机单列。每个项目可选 `intro_url`（例如 `/projects/dreambill/` 或 HTTPS 外链），填写后在原有“查看项目”左侧增加独立“项目简介”链接；未填写或链接无效时保持原卡片样式。站内链接相对于 Hexo 的站点根路径（子目录部署自动补齐前缀）。站内简介可放入 `source/projects/dreambill/index.md`，写入 `title: DreamBill 项目简介` 的 YAML front matter 和正文，不需要配置 permalink；它是独立页面，不进入博客文章列表或全文搜索索引。

## 安装

在已初始化的 Hexo 站点目录执行：

```bash
git clone https://github.com/dreamay/hexo-theme-pine.git themes/pine
npm ci --prefix themes/pine
npm install hexo-renderer-ejs
```

在站点根目录的 _config.yml 设置：

```yaml
theme: pine
language: zh-CN
```

使用 Node.js 22+，推荐 Hexo 8.x。复制主题的 _config.yml 到站点根目录 _config.pine.yml，修改个人简介、logo、favicon、主页背景图、项目和友链。左上角站名始终读取站点根配置中的 title。文章仍放在 source/_posts/，统一用 Markdown 管理。

```bash
npx hexo clean
npx hexo generate
npx hexo server
```

主页 /，博客 /blog/，项目 /projects/，归档 /archive/，友链 /links/，关于 /about/。旧文章永久链接跳到 Pine 的 /blog/slug/ 阅读页。部署时上传 public 目录。

## 回到顶部

页面向下滚动后，右下角显示回到顶部按钮。支持手机、键盘和系统减少动态效果设置，界面标签跟随 Hexo 语言。默认启用，可在站点的 _config.pine.yml 设置 `back_to_top: false` 关闭。

## 浅色 / 深色模式

顶部导航栏最右端独立的月亮 / 太阳按钮可在浅色和深色之间切换，首次访问默认浅色。选择保存在浏览器的本地存储中，同一域名的页面会记住该选择，无需登录；不同备用域名的偏好相互独立。主题界面、文章代码、表格、搜索结果、标签、评论与留言板会跟随切换，图片和图表保持原色以便阅读。若希望固定浅色主题，在站点的 `_config.pine.yml` 中设置 `color_mode: false`。

## 整栏目录收起与展开

桌面端博客、文章、标签、归档和独立阅读页的左侧“博客目录”标题旁的整栏目录按钮可收起或展开整列分类目录，首次访问默认展开。收起后左侧保留窄栏展开按钮并腾出阅读空间；宽屏文章右侧章节目录仍保留。浏览器会记住同一域名的选择（无需登录），移动端继续使用原有菜单按钮，且不会更改桌面端偏好。按钮可通过键盘操作，名称支持简体中文、繁体中文和英文。

## 博客全文搜索

博客左侧目录的搜索框支持文章标题、正文及代码关键词，中英文均可检索，支持空格分隔的多个关键词（全部匹配），标题命中优先，并显示命中摘要。输入关键词时按需加载 Hexo 构建生成的 `pine-search.json`，检索在浏览器内完成，无需服务器或第三方搜索服务。索引仅包含已生成的公开文章标题、分类、链接和渲染文本，不读取或发布原始 Markdown、草稿、站点配置或私有维护文档。文章可通过 front matter `search: false` 排除全文索引；其原有目录标题仍可见。网络错误时自动回退到标题检索；清空关键词后恢复原先的分类目录。若只需标题检索，可在 `_config.pine.yml` 设置 `search_full_text: false`。

## 可选评论与阅读量

默认关闭，不会自动接入第三方统计或评论，也不含任何现有博客的账号配置。若需要 Giscus，请自行创建公开评论仓库，启用 Discussions，安装 Giscus 应用，并从 https://giscus.app/ 获取仓库 ID 与分类 ID，写入 _config.pine.yml 的 comments。允许访客登录后留言。

关于页也支持独立留言板。已有可用的 Giscus 评论配置后，在站点的 `_config.pine.yml` 中设置：

```yaml
guestbook:
  enable: true
```

留言板默认关闭；开启后出现在“关于”页底部，复用配置的评论仓库、分类和 GitHub 登录方式。留言板使用固定的独立讨论标识 `pine-guestbook:about`，不同站点域名读取同一条讨论，且不会与文章评论合并。不要将该标识作为文章 slug。留言显示及审核由 Giscus 和 GitHub Discussions 管理，发布留言需访客登录 GitHub，不是匿名表单。

在 `_config.pine.yml` 中可独立开启文章阅读量和全站访问量（PV），两项均默认关闭：

```yaml
pageview:
  enable: true       # 文章阅读量
  site_enable: true  # 页脚全站访问量
```

两项同时开启时，一次上报返回两种真实计数；普通页面仅在全站访问量开启时统计，404 和跳转页不统计。使用兼容不蒜子的 `https://bsz.iirose.cn/api` 服务，发送当前页面的域名和路径（不含查询参数、锚点，且不发送凭据），不同访问域名独立统计。该第三方服务无长期 SLA，失败时仅尝试读回既有数据，仍不可用则显示“暂不可用”，不重复上报、不伪造数字，无需提供密钥。两项均关闭时不发送计数请求。

## 设计

主题采用自行编写的布局、CSS、SVG 和前端交互；专注文档阅读体验，独立运行于 Hexo，不要求安装任何其他主题。主题源码不包含博客文章、个人评论或登录凭据。

首页置顶文章由 pinned_articles（文章 slug 按顺序列出）设置，也可在文章 front matter 中使用 pin: true 或 pin: 10；数字越大越优先。

当前稳定版本为 1.3.10。采用 MIT 许可证，详见 [LICENSE](LICENSE)。独立主题的代码采用 MIT；作者项目和演示博客的内容不因主题许可证而被重新授权。

## 主页个人卡片

在 _config.pine.yml 的 profile 中设置 enable: true，avatar 为图片路径，bio 为一句简介，contacts 为 name / url 列表（支持网页和 mailto）。留空的联系方式不会展示；默认不启用。头像留空时使用 Pine 标志。

主页置顶和最近更新的展示上限可通过 pinned_limit 和 recent_limit 设置为 3～6，默认均为 6。实际文章不足时按实际数量展示。

友链支持可选 icon 字段（网站 favicon 或本地图片），例如在 friends 的每个 name / url / description 项目中加入 icon；未设置时显示名称首字。友链为紧凑卡片，技术资源独立使用三列布局。

归档页自动在时间归档前列出主页同一组置顶文章，其他文章按年份及日期排列，不重复展示。

分类默认按站点语言的名称顺序排列（简体中文按拼音，未分类置后），分类内文章按发布时间倒序；可通过 `group_order` 和 `article_order` 指定优先顺序。

可选支持 article_order、featured_labels、project_categories、projects_title、projects_intro、about_title、about_intro、about_custom_layout、profile.hero_eyebrow 和 profile.hero_status。legacy_routes 开启后兼容旧 /knowledge/ 地址。未关闭索引时自动生成 sitemap.xml 和 robots.txt。无标题文章、文章标签、Markdown 摘要分隔符与 photos 图集均支持；自定义独立页面使用统一阅读布局。

## 1.0.0 更新

- 完善独立页面、摘要分隔符与重复文章标识处理。
- 改进移动端表格阅读、导航键盘操作及分享/复制反馈。
- 为页面生成摘要元信息，保留已有文章路径与规范网址。
- 完善公开主题配置及安装说明。


## Markdown 扩展与主题目录

支持标准 Markdown、GFM 表格、任务列表、代码块、图片、脚注、KaTeX 公式和 Mermaid 图表（Hexo 默认 Marked 渲染器）。公式及图表所需资源仅在使用这些语法的页面生成；Mermaid 浏览器渲染失败时保留原代码。可通过 `markdown.footnotes`、`markdown.math`、`markdown.mermaid` 关闭对应扩展。其他 Markdown 插件的专属语法需按其文档配置。

- `layout/`：EJS 页面布局与公共组件
- `languages/`：主题界面翻译
- `scripts/`：生成器、链接兼容、Markdown 扩展
- `source/css/`、`source/js/`、`source/images/`：样式、交互与图标
- 站点自己的 Markdown 在站点 `source/_posts/`，最终部署仅需要 `public/`。


## 1.2.0：文章标签

在 Markdown front matter 中使用 `tags: [数据库, 性能优化]`。标签与分类独立，同一文章可有多个标签。顶部“标签”菜单、博客概览、侧边目录可进入 `/tags/`，并点击标签查看全部相关文章。文章标题下的标签可直接点击；标签页面生成静态 HTML，自动包含在站点地图。原有分类导航与其他主菜单不变，标签菜单位于博客之后；汇总页桌面三列、窄屏两列卡片布局。

- `tag_nav: false` 仅隐藏顶部标签菜单；`tag_pages: false` 关闭标签汇总及详情页；`article_tags: false` 隐藏文章标签。
- `tag_exclude: [yuque]` 可隐藏内部或导入标记；默认不过滤任何标签。

## 1.3.0：界面多语言 / Interface languages

Pine 内置简体中文、繁体中文和英文。编辑 **站点根目录**的 `_config.yml`，任选一种：

```yaml
language: zh-CN  # 简体中文
# language: zh-TW  # 繁體中文
# language: en     # English
```

修改后重新执行 `npx hexo clean && npx hexo generate`。常见别名如 `en-US`、`zh-Hant`、`zh-HK` 自动对应内置语言；未知语言默认回退到简体中文，也可指定 Hexo 的语言优先列表（如 `language: [en, zh-CN]`）。
导航、目录、置顶、标签、归档、搜索、分享、代码复制、阅读量提示、评论和 404 页面统一使用 `languages/` 中的翻译。站点名称、文章内容、分类和标签名称、个人简介及其他自定义配置**保留原文**，不会自动翻译。若要让主页标题、项目标题等使用主题翻译，请将相应自定义配置留空。

Pine supports Simplified Chinese (`zh-CN`), Traditional Chinese (`zh-TW`) and English (`en`) using Hexo's site-level `language` setting. Rebuild after changing it. Interface labels are localized; your posts, categories, tags, site title and custom content are preserved as written. Extend the locale catalogues in `languages/` to contribute translations.


**可选页脚版权：** 在站点的 `_config.pine.yml` 中配置 `footer_copyright` 为自己的版权文本，可选 `footer_copyright_url`（HTTP(S) 链接）。两者默认关闭；链接为空或无效时仅显示文本。
