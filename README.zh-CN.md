<p align="center">
  <img src="assets/cover.png" alt="RingDot — 自带拖尾圆环的自定义鼠标光标" width="100%">
</p>

<p align="center">
  <strong>自带拖尾圆环的光标 —— 还有一颗知道你指着哪里的悬停圆点。</strong><br>
  零依赖的自定义鼠标光标组件：箭头 + 拖尾圆环 + 悬停圆点 + 文本输入回退 + 磁吸按钮。
</p>

<p align="center">
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-1234C8?style=flat-square"></a>
  <img alt="dependencies" src="https://img.shields.io/badge/dependencies-0-1234C8?style=flat-square">
  <img alt="size" src="https://img.shields.io/badge/size-~14%20KB-1234C8?style=flat-square">
  <img alt="build" src="https://img.shields.io/badge/build-none-1234C8?style=flat-square">
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="https://413026596-tech.github.io/ringdot/"><b>▶ Live demo</b></a> · <a href="#快速接入">快速接入</a> · <a href="#选项">选项</a> · <a href="#api">API</a>
</p>

![RingDot 演示：滑过按钮、输入框与磁吸按钮](assets/demo.gif)

---

## 它和别的光标库有什么不同

大多数自定义光标库是粒子玩具。RingDot 相反——它是一套产品级站点敢上线的光标：**默认安静、交互时精确，并且永远不打扰打字。**

- **箭头 → 圆环 → 圆点**：箭头跟随指针；悬停可交互元素时箭头淡出，出现 32px 圆环（0.4 阻尼跟随）+ 中心圆点；按下圆环缩到 0.86。
- **把光标还给输入框**：悬停文本类 `input`、`textarea`、`contenteditable` 时自定义光标淡出，系统文本光标回来——不与选区打架。
- **磁吸按钮**：带 `data-magnet` 的元素在指针于内部移动时朝指针方向倾斜（0.12x / 0.18y），移出归位。
- **触屏与无障碍安全**：只在 `(pointer: fine)` 且未开启 `prefers-reduced-motion: reduce` 时启用；原生光标只在脚本真正挂载后才隐藏——脚本挂了页面也照常可用。
- **零依赖、无构建**：一行 `<script>`。样式自动注入（也可以自带 `ringdot.css`）。
- **运行时换肤**：`RingDot.setOptions({ color, ringSize, dotSize, follow, magnet, disabled })`——圆环的透明色由单个十六进制色自动推导。

<table>
<tr>
<td width="50%"><img src="assets/demo-light.png" alt="RingDot 演示 · 浅色"></td>
<td width="50%"><img src="assets/demo-dark.png" alt="RingDot 演示 · 深色"></td>
</tr>
</table>

## 快速接入

把 `ringdot.js`（或整个 `ringdot/` 目录）拷进项目，在 `</body>` 前加一行：

```html
<script src="ringdot.js"></script>
```

或走 jsDelivr：

```html
<script src="https://cdn.jsdelivr.net/gh/413026596-tech/ringdot@v1.0.0/ringdot.js"></script>
```

完成：脚本自动注入样式、创建 `#ringdot`，并在桌面端开始跟随指针。

### 配置

引入前挂 `window.RingDotConfig`：

```html
<script>
  window.RingDotConfig = { color: "#F97316", magnet: false };
</script>
<script src="ringdot.js"></script>
```

或手动初始化（关闭自动初始化）：

```html
<script>window.RingDotConfig = { autoInit: false };</script>
<script src="ringdot.js"></script>
<script>
  RingDot.init({ color: "#059669", follow: 0.5 });
</script>
```

### 用自己的样式表（可选）

适合严格 CSP 或偏好独立 CSS 文件的场景：

```html
<link rel="stylesheet" href="ringdot.css">
<script>
  window.RingDotConfig = { injectStyle: false };
</script>
<script src="ringdot.js"></script>
```

CSP 禁内联样式时传 nonce：`window.RingDotConfig = { styleNonce: "…" }`。

## 选项

| 选项 | 默认 | 说明 |
|---|---|---|
| `color` | `"#1234C8"` | 主色：箭头与圆点填充；圆环 45% / 60% / 6% 透明色由它推导（支持 `#rgb` / `#rrggbb`） |
| `arrowStroke` | `"#FFFFFF"` | 箭头描边色 |
| `ringSize` | `32` | 悬停圆环直径（px） |
| `dotSize` | `8` | 悬停圆点直径（px） |
| `arrowSize` | `18` | 箭头尺寸（px） |
| `follow` | `0.4` | 圆环跟随阻尼（0–1，越大越跟手；1 = 与指针同速） |
| `zIndex` | `2147483000` | 层级，默认压过多数弹窗库 |
| `hoverSelector` | 见源码 | 触发悬停态的选择器 |
| `fieldSelector` | 见源码 | 文本输入判定：匹配时隐藏自定义光标、还原系统光标 |
| `magnet` | `true` | 是否启用 `[data-magnet]` 磁吸 |
| `magnetSelector` | `"[data-magnet]"` | 磁吸元素选择器 |
| `magnetX` / `magnetY` | `0.12` / `0.18` | 磁吸系数（偏移 = 指针到中心距离 × 系数） |
| `injectStyle` | `true` | 是否由 JS 注入 `<style>`（用 `ringdot.css` 时设 `false`） |
| `styleNonce` | `""` | 注入 `<style>` 的 CSP nonce |
| `autoInit` | `true` | 加载后是否自动初始化 |
| `disabled` | `false` | 临时关闭（恢复原生光标） |

默认 `hoverSelector`：

```css
a, button, [role="button"], [role="switch"], [role="tab"], [role="radio"],
[role="checkbox"], [role="option"], .chip, label, select, input, textarea,
summary, [data-cursor="hover"]
```

## API

```js
RingDot.setOptions({ color: "#059669", ringSize: 40, dotSize: 10, magnet: false });
RingDot.refresh();   // 动态插入新节点（SPA 路由 / 异步列表）后，重新绑定磁吸元素
RingDot.destroy();   // 完整卸载：监听、DOM、注入的 style，恢复原生光标
RingDot.init(opts);  // 手动初始化 / 重新初始化
```

- `setOptions` 即时生效：选择器改动在下一次指针事件生效；磁吸相关选项会重新绑定；`disabled: true` 立即卸载。`injectStyle` 只在 `init` 时读取
- `RingDot.version`、`RingDot.defaults` 只读

### 数据属性

| 属性 | 效果 |
|---|---|
| `data-magnet` | 指针在元素内移动时朝指针倾斜，移出归位 |
| `data-cursor="hover"` | 让任意元素（卡片、瓦片…）强制触发悬停圆环，不改它自己的样式 |

## 行为与保证

- **只在精准指针启用**：`(pointer: fine)` 且非 `prefers-reduced-motion: reduce`；两个媒体查询都在监听——插拔鼠标 / 切换系统偏好会自动挂载或卸载
- **触屏不接管**：`pointerType === "touch"` 的事件全部忽略，移动端保持原生体验
- **原生光标不会丢**：`cursor: none` 绑定在 `html.ringdot-on` 上，而该类在组件挂载成功后才加；脚本报错 / 被禁 / `disabled: true` → 原生光标照常
- **输入框优先**：文本类 input / textarea / contenteditable 交还系统光标；滑杆 / 复选 / 单选仍使用悬停圆环
- **不挡页面**：浮层 `pointer-events: none` + `aria-hidden="true"`
- **单例**：脚本重复加载自动忽略（`window.RingDot.__ringdot`）

## 浏览器

近两年的 Chrome / Edge / Safari / Firefox。用到 Pointer Events、CSS 变量、`calc()`；无需构建与 polyfill。

## 文件

| 文件 | 用途 |
|---|---|
| `ringdot.js` | 全部组件：样式 + DOM + 行为 + API（约 14 KB，未压缩） |
| `ringdot.css` | 可选外链样式，与 JS 内注入的逐字节一致 |
| `demo.html` | 独立演示页——控件、输入框、磁吸按钮、实时换肤，双击即可打开 |
| `index.html` | GitHub Pages 入口——跳转到 `demo.html` |
| `assets/` | 封面图、演示 GIF、截图 |
| `README.md` | English README |
| `CHANGELOG.md` | 更新记录 |
| `LICENSE` | MIT |

## 本地看 Demo

```bash
git clone https://github.com/413026596-tech/ringdot.git
cd ringdot
# 直接用浏览器打开 demo.html —— 不需要服务器或构建
```

## 来源

RingDot 提取自个人作品集站点的自定义光标——箭头图形、0.4 阻尼拖尾圆环、悬停圆点、文本输入回退与 `[data-magnet]` 磁吸按钮均来自那里；为复用做了加固：`ringdot-*` 类前缀、可配颜色与尺寸、带护栏的挂载、完整卸载 API 与一轮行为测试。

如果帮你省了一个下午，欢迎点颗星。

## License

[MIT](LICENSE) © Chris You
