# Scroll Story PPT

> **一份 `story.json`，零漂移稳定输出 4 种高审美 Lime Brutalism 网页演示（轻野长卷 / 粗野工作台 / 16:9 翻页 PPT / 物理文件夹步进演示），支持逐字稿双轨自动配图、内置离线思源黑体、零外部依赖双击即开。**

[![License: CC BY-NC-SA 4.0](https://img.shields.io/badge/License-CC%20BY--NC--SA%204.0-84cc16.svg)](./LICENSE)
[![Fonts: Source Han Sans CN](https://img.shields.io/badge/Offline%20Fonts-Source%20Han%20Sans%20CN-141414.svg)](./skills/scroll-story-ppt/assets/starter/fonts/OFL-1.1.txt)
[![Modes: 4 Locked](https://img.shields.io/badge/Modes-4%20Locked-c7e97a.svg)](./skills/scroll-story-ppt/references/mode-routing.md)
[![Verify: Headless Chrome CDP](https://img.shields.io/badge/QA%20Gate-Auto%20Verify-000000.svg)](./skills/scroll-story-ppt/scripts/verify_render.mjs)

### 🌐 在线体验（GitHub Pages）

- 👉 **[打开 4 模式交互体验大厅](https://hututu-ai.github.io/scroll-story-ppt/)**
- 直接体验单模式：[物理文件夹步进 `tab-deck`](https://hututu-ai.github.io/scroll-story-ppt/demo/index.html?mode=tab-deck) · [轻野长卷 `travel-scroll`](https://hututu-ai.github.io/scroll-story-ppt/demo/index.html?mode=travel-scroll) · [粗野工作台 `workbench-scroll`](https://hututu-ai.github.io/scroll-story-ppt/demo/index.html?mode=workbench-scroll) · [16:9 翻页 `slides`](https://hututu-ai.github.io/scroll-story-ppt/demo/index.html?mode=slides)

---

## 为什么做这个 Skill？

用 AI 做网页 PPT 最让人崩溃的不是“不会写”，而是**每次效果都不一样、经常翻车**：配色漂移、标题最后留一两个孤字、手机端文字裁切、16:9 舞台竖向溢出、每次改两句文案又得重调半天 CSS。

`scroll-story-ppt` 用工程化彻底解决稳定性与审美上限问题：

1. **数据样式彻底解耦（Data-Only）**：AI 永远只写结构化 `story.json`，绝不临场手改 CSS/HTML，每次产出 100% 稳定复现。
2. **一份数据 · 四种锁定形态**：改一个 `--mode` 参数即可把同一篇内容变成**轻野长卷、粗野工作台、16:9 左右翻页 PPT、物理文件夹步进演示**。
3. **内置离线思源黑体（不妥协的跨平台字感）**：随 Skill 内置思源黑体 Regular + Heavy（SIL OFL 1.1），配合 `Space Grotesk` 海报数字、收紧 `-0.03em` 大标题与克制宋体导语，Mac / Windows 断网双击 `index.html` 观感一致。
4. **逐字稿双轨自动配图**：
   - **轨道 1（真实工具/产品）**：`scripts/fetch_visuals.mjs` 自动抓取官方 SVG/PNG Logo 与 2× Retina 官网实景截屏，绝不捏造假 Logo；
   - **轨道 2（抽象概念插画）**：原生委派给你已安装的任意配图 Skill（如 `ian-xiaohei-illustrations` 或你自己的个人 IP 配图 Skill）。
5. **双道自动质检闸门**：前置 `validate_story.py`（拦孤字、超长正文、深黑卡片超额、破图）+ 后置 `verify_render.mjs`（零依赖无头 Chrome 实测 1440 / 1366 / 1080 / 390 四端，检出越界、裁切、图文重叠与暗底对比度故障）。

---

## 四种锁定模式预览

| 模式 | 适用场景 | 视觉预览 |
| :--- | :--- | :---: |
| **`tab-deck`**<br>物理文件夹步进演示 | **录屏口播、分步教程、软件与概念拆解视频**<br>物理吊挂文件夹 + 叠纸厚度边 + 顶部索引签无缝融入白纸；`→` / `Space` 逐张揭晓右侧卡片或横向流程 | ![tab-deck](docs/previews/mode-tab-deck-cover.png) |
| **`travel-scroll`**<br>轻野长卷（外硬内轻） | **产品介绍、长文发布、作品集、方法论专栏**<br>暖纸底 + 外层硬框内层轻卡 + 宋体导语 + 桌面左侧粘性时间线 + 可按 `M` 折叠的右侧目录 | ![travel-scroll](docs/previews/mode-travel-scroll.png) |
| **`workbench-scroll`**<br>粗野工作台长卷 | **工具教程、搭建日志、流程拆解、技术分享**<br>点阵蓝图桌面 + 独立悬浮的三圆点模块化窗口 + 黄色图注条 + `#000` 底部状态栏 + 可收起目录 | ![workbench-scroll](docs/previews/mode-workbench-scroll.png) |
| **`slides`**<br>16:9 左右翻页 PPT | **现场演讲、比赛路演、讲师控节奏汇报**<br>纯净 16:9 舞台；长列表与模块自动拆续页；暗黑宣言屏全幅切换黑曜石底 | ![slides](docs/previews/mode-slides-dark.png) |

<details>
<summary>查看更多内页版式截图（暗黑 4× 宣言屏 · 4 卡不对称 Bento · 粘性双栏时间线）</summary>

| 文件夹内暗黑锚点宣言屏 | 4 卡不对称 Bento 步进揭晓 | 轻野长卷左侧粘性时间线 |
| :---: | :---: | :---: |
| ![dark-statement](docs/previews/mode-tab-deck-dark.png) | ![bento](docs/previews/mode-tab-deck-bento.png) | ![sticky-timeline](docs/previews/mode-travel-timeline.png) |

</details>

---

## 一分钟安装

### 方式 1：一行命令（推荐，兼容 Codex / Claude Code / Antigravity / Cursor）

```bash
npx skills add hututu-ai/scroll-story-ppt
```

### 方式 2：Git 克隆手动安装

```bash
git clone https://github.com/hututu-ai/scroll-story-ppt.git

# 安装到 Codex
cp -R scroll-story-ppt/skills/scroll-story-ppt ~/.codex/skills/

# 或安装到 Claude Code / Antigravity / 通用 Agent 目录
cp -R scroll-story-ppt/skills/scroll-story-ppt ~/.agents/skills/
```

### 方式 3：小白零命令行安装
1. 点击右侧 **Releases**（或顶部 `Code → Download ZIP`）下载压缩包并解压；
2. 把里面的 `skills/scroll-story-ppt` 文件夹拖进 `~/.codex/skills/`（或 `~/.agents/skills/` / `~/.claude/skills/`）；
3. 重启你的 AI 工具即可直接触发。

---

## 开箱即用示范指令（直接复制）

- **逐字稿 → 录屏文件夹演示（带双轨自动配图）**：
  > 用 `scroll-story-ppt` 把下面这段口播逐字稿整理成 `tab-deck` 物理文件夹步进演示。里面提到的工具自动抓取官方 Logo 和官网截图，抽象概念调用我的配图 Skill 生成纯白底手绘图，最后执行 `--verify` 验收并给我成品路径。
- **长文 / 教程 → 轻野或粗野长卷**：
  > 用 `scroll-story-ppt` 把这篇教程做成 `workbench-scroll` 粗野工作台长卷（或 `travel-scroll` 轻野长卷），按「痛点对比 → 拆解面板 → 暗黑核心宣言 → 流程 → 不对称 Bento」安排节奏。
- **同一份演示一键换模式**：
  > 保留刚才的 `story.json` 内容不变，帮我额外构建一份 `slides` 16:9 左右翻页 PPT 版本并完成自动验收。

### 命令行一键构建与验收

```bash
python3 skills/scroll-story-ppt/scripts/scaffold_story.py \
  story.json \
  --mode tab-deck \
  --output ./my-deck \
  --overwrite \
  --verify
```

---

## 三分钟个性化定制

1. **换成你的品牌主色**：在 `story.json` 的 `meta` 里加一行 `"primary": "#你的六位色号"`，整套深浅色阶与高亮色自动同步派生。
2. **接入你自己的 IP 配图 Skill**：把你自己的个人 IP 配图 Skill（或 `ian-xiaohei-illustrations`）装在本地 skills 目录，在指令里提一句 Skill 名称，`scroll-story-ppt` 就会直接委派给它生图，绝不覆盖你的画风。
3. **支持 10 种布局 + 9 种语义模块**：详见 [story-schema.md](skills/scroll-story-ppt/references/story-schema.md) 与 [content-and-layouts.md](skills/scroll-story-ppt/references/content-and-layouts.md)。

---

## 运行环境说明

- **生成成品（必需）**：仅需 **Python 3.10+**（零第三方 pip 包依赖，完全离线可用）。
- **自动抓取 Logo/截屏（`fetch_visuals.mjs`）与自动验收（`--verify`）**：需要 **Node.js 22+** 及本机任意 Chromium 系浏览器（Chrome / Chromium / Edge / Brave）。如环境暂未安装 Node/Chrome，去掉 `--verify` 参数仍可稳定生成离线 HTML。

---

## 致谢与开源协议

- 本项目主体采用 **[CC BY-NC-SA 4.0](./LICENSE)**（署名-非商业性使用-相同方式共享）开源，欢迎个人学习、二次改造与开源分享，请勿直接倒卖商用。
- 内置离线字体 **Source Han Sans CN（思源黑体）** 遵循 **SIL Open Font License 1.1**，详见 [OFL-1.1.txt](skills/scroll-story-ppt/assets/starter/fonts/OFL-1.1.txt) 与 [NOTICE.md](./NOTICE.md)。
- 感谢 `@esther` 的组件分类体系启发，以及 `Ian 小黑` 中文正文配图方法论灵感。
