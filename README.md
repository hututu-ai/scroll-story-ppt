# Scroll Story PPT

> **做自媒体、录教程视频神器：把你的逐字稿丢给 AI，几分钟生成一份直接能录屏开讲的高颜值网页 PPT。**
>
> 不用熬夜做 PPT，不用挑模板、不用调排版——写好口播稿发给 AI，打开浏览器就能边切页边讲，讲到哪步亮哪步。

[![License: CC BY-NC-SA 4.0](https://img.shields.io/badge/License-CC%20BY--NC--SA%204.0-84cc16.svg)](./LICENSE)
[![在线体验](https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E8%AF%95%E7%8E%A9-4%E7%A7%8D%E6%BC%94%E7%A4%BA%E5%BD%A2%E6%80%81-c7e97a.svg)](https://hututu-ai.github.io/scroll-story-ppt/)

### 🎬 先看效果（点开直接体验）

- 👉 **[打开 4 种网页 PPT 在线试玩大厅](https://hututu-ai.github.io/scroll-story-ppt/)**
- 点开就能模拟录屏体验：[物理文件夹步进版（最推荐录教程）](https://hututu-ai.github.io/scroll-story-ppt/demo/index.html?mode=tab-deck) · [16:9 翻页 PPT 版](https://hututu-ai.github.io/scroll-story-ppt/demo/index.html?mode=slides) · [粗野图文长卷](https://hututu-ai.github.io/scroll-story-ppt/demo/index.html?mode=workbench-scroll) · [轻野图文长卷](https://hututu-ai.github.io/scroll-story-ppt/demo/index.html?mode=travel-scroll)

---

## 为什么做这个 Skill？

如果你平时做**知识分享、AI 教程、软件实操、干货口播或线上课程**，大概率踩过这些坑：
- 写完逐字稿还要花两三个小时做 PPT，做完还是像十年前的模板；
- 让 AI 帮你写网页 PPT，每次出来的风格都不一样，字一多就挤成一团、改两句台词版面就崩了；
- 录屏讲到某个工具还要自己去搜官网 Logo、到处截图贴进页面。

**`scroll-story-ppt` 就是为了让你“写完逐字稿，就能直接开录”：**

1. **给逐字稿就能出网页 PPT**：把你的视频口播稿、笔记或大纲发给 AI，它自动帮你拆章节、提炼金句、排好每一页，视觉始终高级统一，不靠抽盲盒。
2. **专为录屏讲解设计，节奏拿捏得很顺手**：像翻实体文件夹一样切章节，按键盘空格/方向键**讲到哪一条、画面才亮哪一条**，观众注意力完全跟着你走。
3. **讲到工具自动配真图，抽象概念直接联动「小黑配图 Skill」**：
   - 逐字稿里提到某款产品、网站或工具，自动去抓官方真实 Logo 和网页截图，不会胡乱生成假图标；
   - 需要概念插图时，直接搭配 **小黑配图 Skill（`ian-xiaohei-illustrations`）** 自动生成清爽的白底手绘插图（你也可以把小黑改造成自己的专属 IP 形象）。
4. **打开就能播，不挑电脑也不怕断网**：已经随包自带中文字体（思源黑体），不用额外装字体，Mac 和 Windows 双击网页就能全屏开录。

---

## 4 种演示形态，按你的视频类型随便选

同一份逐字稿，随时可以切换成下面任意一种形态：

| 演示形态 | 最适合拍什么 / 怎么用 | 实拍效果 |
| :--- | :--- | :---: |
| **文件夹步进版**<br>`tab-deck` ⭐ 录教程首选 | **干货口播、分步教程、软件/概念拆解视频**<br>顶部像文件夹标签一样切章节，按 `→` 或 `空格` 一条条把重点卡片亮出来，录屏讲解超有节奏感 | ![tab-deck](docs/previews/mode-tab-deck-cover.png) |
| **16:9 翻页 PPT 版**<br>`slides` | **全屏录屏、直播分享、公开课、路演汇报**<br>标准 16:9 画面，一屏一页、大字清晰，键盘左右翻页，适合大屏演示 | ![slides](docs/previews/mode-slides-cover.png) |
| **粗野图文长卷**<br>`workbench-scroll` | **AI 工具教程、实操拆解、展示提示词/步骤**<br>像桌面小窗口一样一节节排开，提示词和代码块带“一键复制”，观众跟着操作更方便 | ![workbench-scroll](docs/previews/mode-workbench-scroll.png) |
| **轻野图文长卷**<br>`travel-scroll` | **边滚屏边讲的长内容，或发网页链接给粉丝当笔记**<br>纸感清爽、自带时间线与章节目录，按 `M` 键可以把右侧目录收起，录屏画面干干净净 | ![travel-scroll](docs/previews/mode-travel-scroll.png) |

<details>
<summary>点这里看更多内页效果（深黑金句冲击屏 · 重点卡片布局 · 时间线步骤）</summary>

| 重点金句 / 大数字转场屏 | 重点放大卡片布局 | 流程时间线布局 |
| :---: | :---: | :---: |
| ![dark-statement](docs/previews/mode-tab-deck-dark.png) | ![bento](docs/previews/mode-tab-deck-bento.png) | ![sticky-timeline](docs/previews/mode-travel-timeline.png) |

</details>

---

## 3 步开始使用

### 第 1 步：装上这个 Skill

**一行命令安装**（兼容 Codex / Claude Code / Antigravity / Cursor）：

```bash
npx skills add hututu-ai/scroll-story-ppt
```

<details>
<summary>不想用命令行？点这里看手动下载安装方法</summary>

1. 点击本页面右上角绿色 `Code` → `Download ZIP` 下载并解压；
2. 把里面的 `skills/scroll-story-ppt` 文件夹复制到你的 AI 工具 skills 目录：
   - Codex：`~/.codex/skills/`
   - Claude Code / Antigravity / 通用：`~/.agents/skills/`（或 `~/.claude/skills/`）
3. 重启你的 AI 工具即可使用。

</details>

### 第 2 步：把逐字稿发给 AI（直接抄下面这几句话）

装好后，把你的视频逐字稿发给 AI，加上下面任意一句就行：

- **录教程 / 干货口播（最常用）**：
  > 用 `scroll-story-ppt` 把我下面这段视频逐字稿做成**文件夹步进网页 PPT**，我要录屏讲解。稿子里提到的工具自动帮我配官方 Logo 和网页截图，抽象概念用小黑配图 Skill（`ian-xiaohei-illustrations`）画插图。
- **想换成 16:9 翻页 PPT 或长卷给粉丝看**：
  > 内容不用改，帮我用 `scroll-story-ppt` 再出一版 **16:9 翻页 PPT**（或**轻野图文长卷 / 粗野图文长卷**）。
- **换成你自己的账号配色**：
  > 把这套网页 PPT 的主色换成我的品牌色 `#FF6B35`（换成你喜欢的颜色就行）。

### 第 3 步：打开网页，全屏开始录屏！

AI 会给你生成一个文件夹，双击里面的 **`index.html`** 就能在浏览器打开（断网也能用）：

- 按键盘 **`→`** 或 **`空格键`**：一步步把当前页的重点卡片亮出来，或者翻到下一页；
- 按键盘 **`←`**：退回上一步；
- 在长卷模式下按 **`M`** 键（或点右上角“收起”）：把右侧目录收起来，录屏画面更清爽；
- 想换配图或改几句台词？直接告诉 AI 改哪一页就行，版面不会乱。

---

## 搭配「小黑配图 Skill」自动画插图

为了让做出来的网页 PPT 更有辨识度，最推荐搭配 **小黑配图 Skill（`ian-xiaohei-illustrations`）** 一起使用：

1. **直接用小黑画风**：把 `ian-xiaohei-illustrations` 装在你的本地 skills 目录里。以后发逐字稿时，提到真实工具会自动抓官网 Logo/截图，讲到方法论、流程或抽象概念时会自动调用小黑 Skill 生成纯白底手绘插图，直接嵌进网页 PPT；
2. **想要自己的专属 IP？**：你也可以直接基于小黑 Skill 改一版自己的个人 IP 形象（把里面的角色设定换成你的专属形象），发逐字稿时顺手说一句用你改好的那个配图 Skill 即可。

---

<details>
<summary>给开发者 / 进阶玩家的说明（运行环境、数据结构与自动化能力）</summary>

- **运行环境**：
  - 生成离线 HTML 仅需 **Python 3.10+**（无第三方 pip 依赖）；
  - 自动抓取官方 Logo / 官网实景截屏（`fetch_visuals.mjs`）与无头 Chrome 自动验收（`--verify`）需要 **Node.js 22+** 及本机任意 Chromium 系浏览器（Chrome / Edge / Brave）。
- **核心架构**：
  - 数据与样式完全解耦（Data-Only）：所有内容集中在 `story.json`，支持一键通过 `--mode` 切换 `tab-deck` / `travel-scroll` / `workbench-scroll` / `slides`；
  - 前置文案与排版规则校验（`validate_story.py`）+ 后置多端无头 Chrome 渲染质检（`verify_render.mjs`）；
  - 内置离线思源黑体（`SourceHanSansCN-Regular.otf` + `SourceHanSansCN-Heavy.otf`，SIL OFL 1.1），跨平台离线零字体漂移。
- **命令行一键构建**：
  ```bash
  python3 skills/scroll-story-ppt/scripts/scaffold_story.py story.json --mode tab-deck --output ./my-deck --overwrite --verify
  ```
- 完整数据结构与组件文档见 [story-schema.md](skills/scroll-story-ppt/references/story-schema.md) 与 [content-and-layouts.md](skills/scroll-story-ppt/references/content-and-layouts.md)。

</details>

---

## 致谢与开源协议

- 本项目采用 **[CC BY-NC-SA 4.0](./LICENSE)**（署名-非商业性使用-相同方式共享）开源，欢迎个人学习、二次改造与分享，请勿直接倒卖商用。
- 内置离线字体 **Source Han Sans CN（思源黑体）** 遵循 **SIL Open Font License 1.1**，详见 [OFL-1.1.txt](skills/scroll-story-ppt/assets/starter/fonts/OFL-1.1.txt) 与 [NOTICE.md](./NOTICE.md)。
- 感谢 `@esther` 的组件分类启发，以及 `Ian 小黑` 中文正文配图方法论灵感。
