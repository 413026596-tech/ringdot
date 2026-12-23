/*!
 * RingDot v1.0.0 — 自定义鼠标光标组件
 * 箭头 + 拖尾圆环 + 悬停圆点 + 文本输入回退 + 磁吸按钮
 * 提取自个人作品集，零依赖、无需构建。直接引入即可使用：
 *   <script src="cursor.js"></script>
 * 引入前可设置 window.RingDotConfig = { color: "#1234C8", magnet: true };
 * 详细选项与用法见 README.md
 */
(function (global) {
  "use strict";
  if (global.RingDot && global.RingDot.__ringdot) return;

  var VERSION = "1.0.0";
  var STYLE_ID = "ringdot-style";
  var ROOT_ID = "ringdot";

  var DEFAULTS = {
    color: "#1234C8",
    arrowStroke: "#FFFFFF",
    ringSize: 32,
    dotSize: 8,
    arrowSize: 18,
    follow: 0.4,
    zIndex: 2147483000,
    hoverSelector: 'a,button,[role="button"],[role="switch"],[role="tab"],[role="radio"],[role="checkbox"],[role="option"],.chip,label,select,input,textarea,summary,[data-cursor="hover"]',
    fieldSelector: 'textarea,[contenteditable=""],[contenteditable="true"],input:not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="color"]):not([type="file"])',
    magnet: true,
    magnetSelector: "[data-magnet]",
    magnetX: 0.12,
    magnetY: 0.18,
    injectStyle: true,
    styleNonce: "",
    autoInit: true,
    disabled: false
  };

  var CSS = `
html.ringdot-on, html.ringdot-on body, html.ringdot-on body *{cursor:none}
html.ringdot-on textarea, html.ringdot-on [contenteditable=""], html.ringdot-on [contenteditable="true"],
html.ringdot-on input:not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="color"]):not([type="file"]){cursor:text}
.ringdot{
  --ringdot-color:#1234C8;--ringdot-ring-size:32px;--ringdot-dot-size:8px;--ringdot-arrow-size:18px;--ringdot-z:2147483000;
  --ringdot-ease:cubic-bezier(.22,1,.36,1);--ringdot-snap:cubic-bezier(.22,.61,.36,1);
  --ringdot-ring-color:rgba(18,52,200,.45);--ringdot-ring-hover-color:rgba(18,52,200,.6);--ringdot-ring-bg:rgba(18,52,200,.06);
  position:fixed;top:0;left:0;z-index:var(--ringdot-z);pointer-events:none;display:none;
  opacity:0;transition:opacity .3s var(--ringdot-ease);
}
html.ringdot-on .ringdot{display:block}
.ringdot.is-visible{opacity:1}
.ringdot.is-hidden{opacity:0}
.ringdot-arrow{position:fixed;top:0;left:0;width:var(--ringdot-arrow-size);height:var(--ringdot-arrow-size);margin:-2px 0 0 -2px;color:var(--ringdot-color);will-change:transform}
.ringdot-arrow svg{display:block;width:100%;height:100%;transition:opacity .25s var(--ringdot-ease),transform .25s var(--ringdot-ease);transform-origin:6px 6px}
.ringdot.is-hover .ringdot-arrow svg{opacity:0;transform:scale(.4)}
.ringdot-ring{position:fixed;top:0;left:0;will-change:transform}
.ringdot-ring-circle{
  width:var(--ringdot-ring-size);height:var(--ringdot-ring-size);
  margin:calc(var(--ringdot-ring-size) * -0.5) 0 0 calc(var(--ringdot-ring-size) * -0.5);
  border-radius:999px;border:1.5px solid var(--ringdot-ring-color);opacity:0;transform:scale(.5);
  transition:width .3s var(--ringdot-snap),height .3s var(--ringdot-snap),margin .3s var(--ringdot-snap),background-color .25s var(--ringdot-ease),border-color .25s var(--ringdot-ease),opacity .25s var(--ringdot-ease),transform .3s var(--ringdot-snap);
}
.ringdot.is-hover .ringdot-ring-circle{opacity:1;transform:scale(1);background:var(--ringdot-ring-bg);border-color:var(--ringdot-ring-hover-color)}
.ringdot.is-down .ringdot-ring-circle{transform:scale(.86)}
.ringdot-dot{
  position:fixed;top:0;left:0;width:var(--ringdot-dot-size);height:var(--ringdot-dot-size);
  margin:calc(var(--ringdot-dot-size) * -0.5) 0 0 calc(var(--ringdot-dot-size) * -0.5);
  border-radius:999px;background:var(--ringdot-color);opacity:0;transition:opacity .25s var(--ringdot-ease);will-change:transform;
}
.ringdot.is-hover .ringdot-dot{opacity:1}
@media (prefers-reduced-motion: reduce){
  .ringdot-arrow svg,.ringdot-ring-circle,.ringdot-dot{transition:none}
}
`;

  var MARKUP =
    '<span class="ringdot-arrow"><svg viewBox="0 0 18 18" fill="none" aria-hidden="true">' +
      '<path d="M2.5 2 L15.5 8.6 L9.8 10.2 L7.4 15.8 Z" fill="currentColor" stroke="#FFFFFF" stroke-width="1.1" stroke-linejoin="round"></path>' +
    "</svg></span>" +
    '<div class="ringdot-ring"><div class="ringdot-ring-circle"></div></div>' +
    '<div class="ringdot-dot"></div>';

  var mqFine = global.matchMedia ? global.matchMedia("(pointer: fine)") : null;
  var mqReduce = global.matchMedia ? global.matchMedia("(prefers-reduced-motion: reduce)") : null;

  var state = {
    opts: null,
    root: null, arrow: null, ring: null, dot: null, arrowPath: null,
    running: false, raf: 0,
    px: -100, py: -100, rx: -100, ry: -100, seen: false, lastT: 0,
    cleanups: [], mqCleanups: [], magnetCleanups: [],
    styleInjected: false, inited: false
  };

  /* ---------- 颜色工具 ---------- */
  function parseHex(c) {
    var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(c || "").trim());
    if (!m) return null;
    var h = m[1];
    if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function rgba(c, a) {
    var p = parseHex(c);
    return p ? "rgba(" + p[0] + "," + p[1] + "," + p[2] + "," + a + ")" : c;
  }

  /* ---------- 环境 ---------- */
  function enabled() {
    var o = state.opts;
    return !!o && !o.disabled && !!(mqFine && mqFine.matches) && !(mqReduce && mqReduce.matches);
  }
  function on(target, type, fn, opt) {
    target.addEventListener(type, fn, opt || false);
    state.cleanups.push(function () { target.removeEventListener(type, fn, opt || false); });
  }
  function runCleanups(list) {
    while (list.length) { try { list.pop()(); } catch (e) { /* noop */ } }
  }
  function onMq(mq, fn) {
    if (!mq) return;
    if (mq.addEventListener) {
      mq.addEventListener("change", fn);
      state.mqCleanups.push(function () { mq.removeEventListener("change", fn); });
    } else if (mq.addListener) {
      mq.addListener(fn);
      state.mqCleanups.push(function () { mq.removeListener(fn); });
    }
  }

  /* ---------- 样式与节点 ---------- */
  function ensureStyle(o) {
    if (!o.injectStyle) return;
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = CSS;
    if (o.styleNonce) st.setAttribute("nonce", o.styleNonce);
    (document.head || document.documentElement).appendChild(st);
    state.styleInjected = true;
  }
  function ensureRoot() {
    var root = document.getElementById(ROOT_ID);
    if (!root) {
      root = document.createElement("div");
      root.id = ROOT_ID;
      root.className = "ringdot";
      root.setAttribute("aria-hidden", "true");
      root.innerHTML = MARKUP;
      document.body.appendChild(root);
    }
    state.root = root;
    state.arrow = root.querySelector(".ringdot-arrow");
    state.ring = root.querySelector(".ringdot-ring");
    state.dot = root.querySelector(".ringdot-dot");
    state.arrowPath = root.querySelector(".ringdot-arrow path");
  }
  function applyVars() {
    var o = state.opts, r = state.root;
    if (!o || !r) return;
    r.style.setProperty("--ringdot-color", o.color);
    r.style.setProperty("--ringdot-ring-color", rgba(o.color, 0.45));
    r.style.setProperty("--ringdot-ring-hover-color", rgba(o.color, 0.6));
    r.style.setProperty("--ringdot-ring-bg", rgba(o.color, 0.06));
    r.style.setProperty("--ringdot-ring-size", (+o.ringSize || 32) + "px");
    r.style.setProperty("--ringdot-dot-size", (+o.dotSize || 8) + "px");
    r.style.setProperty("--ringdot-arrow-size", (+o.arrowSize || 18) + "px");
    r.style.setProperty("--ringdot-z", String(o.zIndex));
    if (state.arrowPath) state.arrowPath.style.stroke = o.arrowStroke || "#FFFFFF";
  }

  /* ---------- 渲染循环 ---------- */
  function loop(t) {
    if (!state.running) return;
    var dt = state.lastT ? Math.min(64, t - state.lastT) : 16.7;
    state.lastT = t;
    var follow = Number(state.opts.follow);
    if (!(follow > 0)) follow = 0.4;
    if (follow > 1) follow = 1;
    var k = 1 - Math.pow(1 - follow, dt / 16.7);
    state.rx += (state.px - state.rx) * k;
    state.ry += (state.py - state.ry) * k;
    state.arrow.style.transform = "translate(" + state.px + "px," + state.py + "px)";
    state.dot.style.transform = "translate(" + state.px + "px," + state.py + "px)";
    state.ring.style.transform = "translate(" + state.rx.toFixed(1) + "px," + state.ry.toFixed(1) + "px)";
    state.raf = global.requestAnimationFrame(loop);
  }

  /* ---------- 指针事件 ---------- */
  function onMove(e) {
    if (e.pointerType === "touch") return;
    state.px = e.clientX;
    state.py = e.clientY;
    if (!state.seen) {
      state.seen = true;
      state.rx = state.px;
      state.ry = state.py;
      state.lastT = 0;
      state.root.classList.add("is-visible");
      state.raf = global.requestAnimationFrame(loop);
    }
  }
  function onOver(e) {
    if (e.pointerType === "touch") return;
    var t = e.target;
    if (!t || !t.closest) return;
    var o = state.opts;
    var hover = t.closest(o.hoverSelector);
    var field = t.closest(o.fieldSelector);
    state.root.classList.toggle("is-hidden", !!field);
    state.root.classList.toggle("is-hover", !!hover && !field);
  }
  function onDown(e) {
    if (e.pointerType === "touch") return;
    state.root.classList.add("is-down");
  }
  function onUp() {
    state.root.classList.remove("is-down");
  }
  function onLeaveDoc() {
    state.root.classList.remove("is-visible");
  }
  function onEnterDoc() {
    if (state.seen) state.root.classList.add("is-visible");
  }

  /* ---------- 磁吸按钮 ---------- */
  function unbindMagnets() {
    runCleanups(state.magnetCleanups);
  }
  function bindMagnets() {
    unbindMagnets();
    var o = state.opts;
    if (!o || !o.magnet || !document.querySelectorAll) return;
    var els = document.querySelectorAll(o.magnetSelector);
    var mx = Number(o.magnetX) || 0.12, my = Number(o.magnetY) || 0.18;
    Array.prototype.forEach.call(els, function (el) {
      function move(e) {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        var r = el.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = "translate(" + (dx * mx) + "px," + (dy * my) + "px)";
      }
      function reset() { el.style.transform = ""; }
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", reset);
      el.addEventListener("blur", reset);
      state.magnetCleanups.push(function () {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", reset);
        el.removeEventListener("blur", reset);
        el.style.transform = "";
      });
    });
  }

  /* ---------- 挂载 / 卸载 ---------- */
  function mount() {
    if (state.running || !document.body) return;
    ensureStyle(state.opts);
    ensureRoot();
    applyVars();
    state.running = true;
    state.seen = false;
    state.lastT = 0;
    state.px = state.py = state.rx = state.ry = -100;
    state.root.classList.remove("is-visible", "is-hover", "is-hidden", "is-down");
    document.documentElement.classList.add("ringdot-on");

    on(document, "pointermove", onMove);
    on(document, "pointerover", onOver);
    on(document, "pointerdown", onDown);
    on(document, "pointerup", onUp);
    on(document, "pointercancel", onUp);
    on(document.documentElement, "mouseleave", onLeaveDoc);
    on(document.documentElement, "mouseenter", onEnterDoc);
    bindMagnets();
  }
  function unmount() {
    if (!state.running) return;
    state.running = false;
    if (state.raf) { global.cancelAnimationFrame(state.raf); state.raf = 0; }
    runCleanups(state.cleanups);
    unbindMagnets();
    if (state.root) state.root.classList.remove("is-visible", "is-hover", "is-hidden", "is-down");
    document.documentElement.classList.remove("ringdot-on");
  }
  function sync() {
    if (!state.opts) return;
    if (enabled()) mount(); else unmount();
  }

  /* ---------- 公开 API ---------- */
  function init(userOpts) {
    var cfg = global.RingDotConfig || {};
    var merged = {}, k;
    function merge(src) {
      if (!src) return;
      for (k in src) if (Object.prototype.hasOwnProperty.call(src, k)) merged[k] = src[k];
    }
    merge(DEFAULTS); merge(cfg); merge(userOpts);
    if (state.inited) unmount();
    state.opts = merged;
    if (!state.inited) {
      state.inited = true;
      onMq(mqFine, sync);
      onMq(mqReduce, sync);
    }
    if (document.body) sync();
    else document.addEventListener("DOMContentLoaded", function onReady() {
      document.removeEventListener("DOMContentLoaded", onReady);
      sync();
    });
    return api;
  }

  function destroy() {
    unmount();
    runCleanups(state.mqCleanups);
    if (state.styleInjected) {
      var st = document.getElementById(STYLE_ID);
      if (st && st.parentNode) st.parentNode.removeChild(st);
      state.styleInjected = false;
    }
    if (state.root && state.root.parentNode) state.root.parentNode.removeChild(state.root);
    state.root = state.arrow = state.ring = state.dot = state.arrowPath = null;
    state.opts = null;
    state.inited = false;
    state.seen = false;
    return api;
  }

  function setOptions(partial) {
    if (!state.opts || !partial) return api;
    for (var k in partial) if (Object.prototype.hasOwnProperty.call(partial, k)) state.opts[k] = partial[k];
    if (state.root) applyVars();
    if (state.running && ("magnet" in partial || "magnetSelector" in partial || "magnetX" in partial || "magnetY" in partial)) {
      bindMagnets();
    }
    sync();
    return api;
  }

  /* 动态插入的新内容（如 SPA 路由、异步列表）加载后调用，重新绑定磁吸元素 */
  function refresh() {
    if (state.running) bindMagnets();
    return api;
  }

  var api = {
    __ringdot: VERSION,
    version: VERSION,
    init: init,
    destroy: destroy,
    setOptions: setOptions,
    refresh: refresh,
    defaults: DEFAULTS
  };
  global.RingDot = api;

  function boot() {
    var cfg = global.RingDotConfig || {};
    if (cfg.autoInit === false) return;
    if (!state.inited) init();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})(typeof window !== "undefined" ? window : this);
