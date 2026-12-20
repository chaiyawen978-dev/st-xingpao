var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
(() => {
  "use strict";
  var xpRescue = function(e) {
    var msg = "星泡加载失败：" + (e && (e.message || e) || "未知错误");
    try {
      console.error("[星泡] 加载失败", e);
    } catch (x) {
    }
    var show = function() {
      try {
        if (window.toastr) window.toastr.error(msg, "", { timeOut: 1e4 });
        else alert(msg);
      } catch (x) {
      }
    };
    var add = function() {
      if (document.getElementById("xp-item")) return true;
      var menu = document.getElementById("extensionsMenu");
      if (!menu) return false;
      var it = document.createElement("div");
      it.id = "xp-item";
      it.className = "list-group-item flex-container flexGap5 interactable";
      it.title = "星泡";
      it.innerHTML = '<div class="fa-solid fa-comment-dots extensionsMenuExtensionButton"></div><span>星泡</span>';
      it.addEventListener("click", show);
      menu.appendChild(it);
      return true;
    };
    try {
      if (window.toastr) show();
    } catch (x) {
    }
    if (!add()) {
      var n = 0;
      var t = setInterval(function() {
        if (add() || ++n > 60) clearInterval(t);
      }, 1e3);
    }
  };
  try {
    let guessLang = function(c) {
      const t = [c && c.name, cdata(c).description, cdata(c).personality, cdata(c).scenario, c && c.description].join(" ");
      const R = [[/韩国|韓国|首尔|Korean|한국/i, "한국어"], [/法国|法籍|巴黎|French|Français/i, "Français"], [/日本|日籍|东京|東京|Japanese/i, "日本語"], [/德国|柏林|German|Deutsch/i, "Deutsch"], [/西班牙|Spanish|Español/i, "Español"], [/俄罗斯|莫斯科|Russian/i, "Русский"], [/意大利|Italian/i, "Italiano"], [/葡萄牙|巴西|Portuguese/i, "Português"], [/英国|美国|伦敦|纽约|English|American|British/i, "English"]];
      for (const [re, l] of R) if (re.test(t)) return l;
      return "中文";
    }, subscribe = function(av) {
      if (sub(av)) return sub(av);
      const c = charOf(av);
      const k = { id: av, remark: "", call: "", bg: "", since: Date.now(), wb: { book: boundBook(c), uids: null }, lang: guessLang(c), zhOnly: false, unread: 0, t: Date.now(), trOff: false };
      S.subs.unshift(k);
      S.msgs[av] = S.msgs[av] || [];
      save();
      return k;
    }, profiles = function() {
      try {
        const c = ctx();
        const cm = (c.extensionSettings || {}).connectionManager || {};
        return (cm.profiles || []).filter((p) => p && p.id).map((p) => ({ id: p.id, name: p.name || p.id, api: p.api || "", model: p.model || "" }));
      } catch (e) {
        return [];
      }
    }, cardParts = function(c) {
      const d = cdata(c);
      const t = String(d.description || c.description || "").trim();
      return t ? [["人设", t]] : [];
    }, historyFor = function(av, call) {
      const list = (S.msgs[av] || []).slice(-Number(S.api.ctx || 30));
      const nm = nameOf(av);
      const lines = list.map((m) => (m.r === "u" ? call : nm) + "：" + (m.q ? "（引用了「".concat(m.q.t, "」）") : "") + msgPlain(m).replace(/\n+/g, " / "));
      const last = list[list.length - 1];
      return (lines.length ? "【之前的私信记录】\n" + lines.join("\n") + "\n\n" : "") + (last && last.r === "u" ? "【现在】".concat(call, " 刚给你发了消息，回复 TA。") : lines.length ? "【现在】".concat(call, " 还没回，你接着主动发几条。") : "【现在】今天还没聊过，你先主动给 ".concat(call, " 发消息。")) + "\n只输出你要发的消息，每条一行。";
    }, splitReply = function(t, name, bi) {
      const out = [];
      String(t || "").replace(/<think>[\s\S]*?<\/think>/gi, "").split(/\n+/).forEach((raw) => {
        let line = raw.trim().replace(new RegExp("^(【你】|" + (name || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*[:：])"), "").replace(/^["“”]|["“”]$/g, "").trim();
        if (!line) return;
        const pv = out[out.length - 1];
        const tm = line.match(/^(?:翻译|中文|译)[:：]\s*(.+)$/);
        if (bi && tm && pv && !pv.tr) {
          pv.tr = tm[1].trim();
          return;
        }
        const i = line.indexOf("|||");
        let o = line, tr = "";
        if (i >= 0) {
          o = line.slice(0, i).trim();
          tr = line.slice(i + 3).trim();
        }
        const md = o.match(/^[\[【［(（]\s*(表情包?|贴纸|sticker|自拍|照片|图片)\s*[\]】］)）:：]?\s*(.*)$/i);
        if (md) {
          const desc = md[2].replace(/[\]】］)）]/g, "").trim().slice(0, 40);
          if (/表情|贴纸|sticker/i.test(md[1])) out.push({ k: "stk", n: hash(desc || "x") % STK_N, desc, t: "[表情包]" });
          else out.push({ k: "img", desc, t: "[自拍]" });
          return;
        }
        if (!bi) tr = "";
        if (bi && !tr && isZh(o) && pv && !pv.tr && !isZh(pv.t)) {
          pv.tr = o;
          return;
        }
        if (o) out.push({ t: o, tr });
      });
      return out.slice(0, 8);
    }, ensureCSS = function() {
      if (D.getElementById("xp-style")) return;
      const st = D.createElement("style");
      st.id = "xp-style";
      st.textContent = XP_CSS;
      (D.head || D.documentElement).appendChild(st);
    }, isolate = function(el) {
      ["click", "dblclick", "contextmenu", "mousedown", "mouseup", "touchstart", "touchmove", "touchend", "pointerdown", "keydown", "wheel"].forEach((t) => el.addEventListener(t, (e) => e.stopPropagation(), t.indexOf("touch") === 0 || t === "wheel" ? { passive: true } : false));
    }, tapFallback = function(host, sel) {
      let tap = null;
      host.addEventListener("touchstart", (e) => {
        const t = e.touches[0];
        tap = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, el: e.target, t: Date.now() } : null;
      }, { passive: true, capture: true });
      host.addEventListener("touchmove", (e) => {
        const t = e.touches[0];
        if (tap && t && Math.abs(t.clientX - tap.x) + Math.abs(t.clientY - tap.y) > 10) tap = null;
      }, { passive: true, capture: true });
      host.addEventListener("touchcancel", () => {
        tap = null;
      }, { passive: true, capture: true });
      host.addEventListener("touchend", () => {
        const tg = tap && Date.now() - tap.t < 450 && tap.el;
        const tp = tap;
        tap = null;
        if (!tg || !tg.closest) return;
        const b = tg.closest(sel);
        if (!b || !host.contains(b) || b.disabled) return;
        let got = false;
        const on = () => {
          got = true;
        };
        host.addEventListener("click", on, true);
        setTimeout(() => {
          host.removeEventListener("click", on, true);
          if (!got && D.body.contains(b)) {
            tapSent = { t: Date.now(), x: tp.x, y: tp.y };
            try {
              b.click();
            } catch (e) {
            }
          }
        }, 400);
      }, { passive: true, capture: true });
      host.addEventListener("click", (e) => {
        if (e.isTrusted && tapSent && Date.now() - tapSent.t < 1500 && Math.abs(e.clientX - tapSent.x) + Math.abs(e.clientY - tapSent.y) < 30) {
          tapSent = null;
          e.stopPropagation();
          e.preventDefault();
        }
      }, true);
    }, setVH = function() {
      try {
        D.documentElement.style.setProperty("--xp-vh", W.innerHeight * 0.01 + "px");
      } catch (e) {
      }
    }, ensureRoot = function() {
      ensureCSS();
      if (root && root.isConnected) return root;
      root = D.createElement("div");
      root.id = "xp-root";
      try {
        const f = D.createElement("div");
        f.style.cssText = "display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden";
        f.appendChild(D.createElement("div"));
        f.appendChild(D.createElement("div"));
        D.body.appendChild(f);
        const ok = f.scrollHeight === 1;
        f.remove();
        if (!ok) root.classList.add("xp-nogap");
      } catch (e) {
      }
      root.innerHTML = '<div class="xp-app"></div>';
      D.body.appendChild(root);
      isolate(root);
      tapFallback(root, "button, [data-act], [data-tab], [data-chat], [data-pf], .xp-li, label, input[type=checkbox]");
      setVH();
      W.addEventListener("resize", setVH);
      root.addEventListener("click", (e) => {
        const a = e.target.closest && e.target.closest("[data-act]");
        if (!a || a.closest(".xp-sheet")) return;
        const v = top() && top().v;
        if (a.dataset.act === "back" && v !== "buy") {
          e.stopPropagation();
          pop();
        } else if (a.classList.contains("xp-close")) {
          e.stopPropagation();
          closeApp();
        }
      }, true);
      return root;
    }, openApp = function() {
      try {
        openApp0();
      } catch (e) {
        try {
          alert("星泡打不开：" + (e && e.message || e));
        } catch (x) {
        }
      }
    }, openApp0 = function() {
      try {
        const c = ctx();
        const ch = c.characterId != null && c.characters ? c.characters[c.characterId] : null;
        if (ch && ch.avatar && !sub(ch.avatar)) subscribe(ch.avatar);
      } catch (e) {
      }
      ensureRoot();
      root.classList.toggle("xp-night", !!S.night);
      root.classList.toggle("xp-purple", S.theme === "purple");
      root.classList.add("on");
      if (!stack.length) stack = [{ v: "home" }];
      render();
      if (!hist) {
        try {
          history.pushState({ xp: 1 }, "");
          hist = true;
        } catch (e) {
        }
      }
    }, closeApp = function() {
      if (root) {
        root.classList.remove("on");
        const sh = root.querySelector(".xp-sheet");
        if (sh) sh.remove();
      }
      if (hist) {
        hist = false;
        try {
          if (history.state && history.state.xp) history.back();
        } catch (e) {
        }
      }
    }, editDlg = function(title, val, cb) {
      const n = D.createElement("div");
      n.className = "xp-sheet xp-dlgw";
      n.innerHTML = '<div class="xp-dlg"><b>'.concat(esc(title), '</b><textarea rows="5">').concat(esc(val), '</textarea><p>外语原文和翻译用 ||| 隔开</p><div class="xp-dlgb"><button type="button" data-d="0">取消</button><button type="button" data-d="1">保存</button></div></div>');
      root.appendChild(n);
      const ta = n.querySelector("textarea");
      ta.focus();
      n.addEventListener("click", (e) => {
        const b = e.target.closest("[data-d]");
        if (e.target === n || b) {
          n.remove();
          if (b && b.dataset.d === "1" && ta.value.trim()) cb(ta.value.trim());
        }
      });
    }, toast = function(t) {
      const n = D.createElement("div");
      n.className = "xp-toast";
      n.textContent = t;
      root.appendChild(n);
      setTimeout(() => n.remove(), 1800);
    }, sheet = function(items) {
      const n = D.createElement("div");
      n.className = "xp-sheet";
      n.innerHTML = '<div class="xp-sheet-c">'.concat(items.map((x, i) => '<button type="button" data-i="'.concat(i, '" class="').concat(x.red ? "red" : "", '">').concat(esc(x.t), "</button>")).join(""), '<button type="button" class="cancel" data-i="-1">取消</button></div>');
      root.appendChild(n);
      n.addEventListener("click", (e) => {
        const b = e.target.closest("[data-i]");
        if (e.target === n || b) {
          n.remove();
          if (b && +b.dataset.i >= 0) items[+b.dataset.i].f();
        }
      });
    }, pickImage = function(cb) {
      const inp = D.createElement("input");
      inp.type = "file";
      inp.accept = "image/*";
      inp.onchange = () => {
        const f = inp.files && inp.files[0];
        if (!f) return;
        const rd = new FileReader();
        rd.onload = () => {
          const im = new Image();
          im.onload = () => {
            const k = Math.min(1, 1280 / Math.max(im.width, im.height));
            const cv = D.createElement("canvas");
            cv.width = Math.round(im.width * k);
            cv.height = Math.round(im.height * k);
            cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
            cb(cv.toDataURL("image/jpeg", 0.86));
          };
          im.src = rd.result;
        };
        rd.readAsDataURL(f);
      };
      inp.click();
    }, planPro = function(id) {
      const k = sub(id);
      if (!k || !k.pro) return;
      const mean = PRO_F[k.proF] || 90;
      k.proNext = Date.now() + Math.round(mean * (0.5 + Math.random()) * 6e4);
    }, banner = function(id, text) {
      if (S.banner === false) return;
      const old = D.getElementById("xp-banner");
      if (old) old.remove();
      const n = D.createElement("div");
      n.id = "xp-banner";
      n.innerHTML = '<span class="xp-bn-ic">'.concat(I(IC.bubble, 18, 1.8), '</span><span class="xp-bn-t"><b>bubble · ').concat(esc(nameOf(id)), "</b><em>").concat(esc(String(text || "").slice(0, 60)), "</em></span>");
      n.addEventListener("click", () => {
        n.remove();
        openApp();
        stack = [{ v: "home" }, { v: "chat", id }];
        render();
      });
      D.body.appendChild(n);
      requestAnimationFrame(() => n.classList.add("on"));
      setTimeout(() => {
        n.classList.remove("on");
        setTimeout(() => n.remove(), 400);
      }, 5e3);
    }, syncST = function() {
      try {
        const c = ctx();
        if (typeof c.setExtensionPrompt !== "function") return;
        const cur = c.characters && c.characters[c.characterId];
        const k = cur && sub(cur.avatar);
        let text = "";
        if (k && k.sync) {
          const nm = nameOf(k.id);
          const call = k.call || c.name1 || "对方";
          const list = (S.msgs[k.id] || []).slice(-16);
          if (list.length) text = "[".concat(nm, " 和 ").concat(call, " 在 bubble 私信 App 里最近的聊天（").concat(agoText(Date.now() - list[list.length - 1].ts), "），剧情里 ").concat(nm, " 知道这些：]\n") + list.map((m) => (m.r === "u" ? call : nm) + "：" + msgPlain(m) + (m.tr ? "（" + m.tr + "）" : "")).join("\n") + (k.mem && k.mem.length ? "\n[" + nm + " 记得：" + k.mem.join("；") + "]" : "");
        }
        c.setExtensionPrompt("xingpao", text, 1, 4);
      } catch (e) {
      }
    }, addMenu = function() {
      const menu = D.getElementById("extensionsMenu");
      if (!menu || D.getElementById("xp-item")) return;
      const it = D.createElement("div");
      it.id = "xp-item";
      it.className = "list-group-item flex-container flexGap5 interactable";
      it.tabIndex = 0;
      it.innerHTML = '<div class="fa-fw fa-solid fa-comment-dots extensionsMenuExtensionButton"></div><span>星泡</span>';
      it.addEventListener("click", (e) => {
        e.stopPropagation();
        try {
          menu.style.display = "none";
        } catch (x) {
        }
        openApp();
      });
      menu.appendChild(it);
      tapFallback(it, "#xp-item");
    }, fab = function() {
      let b = D.getElementById("xp-fab");
      if (!S.fab.show) {
        if (b) b.remove();
        return;
      }
      if (b) return;
      b = D.createElement("button");
      b.type = "button";
      b.id = "xp-fab";
      b.innerHTML = I(IC.bubble, 22, 1.7);
      D.body.appendChild(b);
      isolate(b);
      tapFallback(b, "#xp-fab");
      let sx = 0, sy = 0, ox = 0, oy = 0, moved = false, down = false;
      const place = () => {
        const w = W.innerWidth, h = W.innerHeight;
        b.style.left = (S.fab.x < 0 ? w - 58 : Math.min(w - 50, Math.max(4, S.fab.x))) + "px";
        b.style.top = (S.fab.y < 0 ? Math.round(h * 0.52) : Math.min(h - 50, Math.max(4, S.fab.y))) + "px";
      };
      place();
      W.addEventListener("resize", place);
      b.addEventListener("pointerdown", (e) => {
        down = true;
        moved = false;
        sx = e.clientX;
        sy = e.clientY;
        ox = b.offsetLeft;
        oy = b.offsetTop;
      });
      b.addEventListener("pointermove", (e) => {
        if (!down) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
        if (moved) {
          S.fab.x = ox + dx;
          S.fab.y = oy + dy;
          place();
        }
      });
      b.addEventListener("pointerup", () => {
        down = false;
        if (moved) save();
      });
      b.addEventListener("pointercancel", () => {
        down = false;
      });
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        if (moved) {
          moved = false;
          return;
        }
        openApp();
      });
    };
    const W = window, D = document;
    const ctx = () => {
      try {
        return W.SillyTavern.getContext();
      } catch (e) {
        return {};
      }
    };
    const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    const nl = (s) => esc(s).replace(/\n/g, "<br>");
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const DAY = 864e5;
    const XP_CSS = '/* 星泡 · 1:1 仿私信 App */\n#xp-root{position:fixed;top:0;right:0;bottom:0;left:0;width:100%;height:100vh;height:calc(var(--xp-vh,1vh)*100);z-index:2147483000;pointer-events:auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent;display:none;\n  --x-bg:#FFFFFF;--x-room:#EDEDED;--x-ink:#111111;--x-sub:#9A9A9A;--x-line:#EBEBEB;--x-field:#F6F6F6;--x-them:#FFFFFF;--x-them-ink:#1E1E1E;--x-me:#5A5A5A;--x-me-ink:#FFFFFF;--x-tr:#3A9BE0;--x-acc:#4A90E2;--x-p1:#6B8CF7;--x-p2:#5BC2F5;--x-r1:#7FB2F5;--x-r2:#9EC5F7;--x-h1:#F7A1C4;--x-h2:#EC5F9B;--x-time:#B4B4B4;--x-red:#E5484D;\n  font:15px/1.45 "Noto Sans KR","Apple SD Gothic Neo",-apple-system,"PingFang SC","HarmonyOS Sans SC","MiSans","Noto Sans SC",system-ui,sans-serif;color:var(--x-ink)}\n#xp-root.on{display:block}\n#xp-root.xp-purple{--x-tr:#9A63E6;--x-acc:#8E5CF0;--x-p1:#8A5CF6;--x-p2:#B784F2;--x-r1:#A06CF2;--x-r2:#E59BD0;--x-h1:#C79BF7;--x-h2:#F48FC8}\n#xp-root.xp-night{--x-bg:#1B1B1D;--x-room:#111112;--x-ink:#F2F2F2;--x-sub:#8A8A8E;--x-line:#2A2A2D;--x-field:#2A2A2D;--x-them:#2A2A2D;--x-them-ink:#F2F2F2;--x-me:#4A4A4D;--x-time:#6E6E72}\n#xp-root *{box-sizing:border-box;text-decoration:none;scrollbar-width:none;-webkit-tap-highlight-color:transparent}\n#xp-root *::-webkit-scrollbar{display:none;width:0;height:0}\n#xp-root button{border:none;background:none;color:inherit;font:inherit;padding:0;margin:0;cursor:pointer;text-align:left}\n#xp-root input,#xp-root textarea,#xp-root select{font:inherit;color:var(--x-ink);background:transparent;border:none;outline:none;box-shadow:none;margin:0;padding:0}\n#xp-root svg{display:block;flex:none}\n#xp-root .xp-app{position:absolute;top:0;right:0;bottom:0;left:0;background:var(--x-bg);overflow:hidden}\n@media (min-width:600px){#xp-root{background:rgba(0,0,0,.35)}#xp-root .xp-app{left:50%;top:50%;width:390px;height:min(844px,94vh);transform:translate(-50%,-50%);border-radius:40px}}\n#xp-root .xp-scr{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);background:var(--x-bg)}\n#xp-root .xp-scr.xp-anim{animation:xp-in .16s ease-out}\n@keyframes xp-in{from{opacity:0;transform:translateX(12px)}to{opacity:1;transform:none}}\n#xp-root .xp-nb{width:40px;height:40px;display:flex;align-items:center;justify-content:center;flex:none;color:var(--x-ink)}\n#xp-root .xp-nav{flex:none;display:flex;align-items:center;height:54px;padding:0 6px}\n#xp-root .xp-nt{flex:1;text-align:center;font-size:17px;font-weight:700}\n#xp-root .xp-body{flex:1;min-height:0;overflow-y:auto;padding:0 18px 28px}\n#xp-root .xp-empty{padding:70px 10px;text-align:center;color:var(--x-sub);font-size:14px}\n#xp-root .xp-empty.sm{padding:18px}\n#xp-root .xp-empty p{margin:0 0 16px}\n#xp-root .xp-pill{display:inline-flex;align-items:center;justify-content:center;height:40px;padding:0 22px;border-radius:20px;background:var(--x-ink);color:var(--x-bg);font-weight:700;font-size:14.5px}\n#xp-root .xp-pill.sm{height:30px;padding:0 14px;font-size:13px;flex:none}\n#xp-root .xp-subd{font-size:13px;color:var(--x-sub);flex:none}\n\n/* 首页 */\n#xp-root .xp-home-hd{flex:none;display:flex;align-items:center;height:58px;padding:0 8px 0 20px}\n#xp-root .xp-logo{font-style:italic;font-weight:900;font-size:26px;letter-spacing:-.02em;font-family:Georgia,"Times New Roman","Noto Serif SC",serif}\n#xp-root .xp-logo.sm{font-size:16px}\n#xp-root .xp-hd-r{margin-left:auto;display:flex}\n#xp-root .xp-sec{font-size:13px;color:var(--x-sub);padding:8px 2px 4px}\n#xp-root .xp-sec b{color:var(--x-ink);font-weight:700;margin-left:4px}\n#xp-root .xp-row{display:flex;align-items:center;gap:14px;width:100%;padding:12px 0;border-bottom:1px solid var(--x-line)}\n#xp-root .xp-rm{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}\n#xp-root .xp-rm b{font-size:16px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#xp-root .xp-rt{display:flex;align-items:center;gap:6px;min-width:0}\n#xp-root .xp-rs{font-size:13.5px;color:var(--x-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#xp-root .xp-rr{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:6px}\n#xp-root .xp-rr em{font-style:normal;font-size:11.5px;color:var(--x-time)}\n#xp-root .xp-dot{font-style:normal;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#EC5F9B;color:#fff;font-size:11.5px;font-weight:700;line-height:20px;text-align:center}\n#xp-root .xp-dn{font-style:normal;font-size:11.5px;font-weight:700;color:#EC5F9B}\n#xp-root .xp-search{padding:4px 0 6px}\n#xp-root .xp-search input{width:100%;height:38px;border-radius:19px;background:var(--x-field);padding:0 16px;font-size:14.5px}\n\n/* 头像环 + ARTIST */\n#xp-root .xp-ring{flex:none;display:inline-block;border-radius:50%;padding:2px;background:linear-gradient(135deg,var(--x-r1),var(--x-r2))}\n#xp-root .xp-ring i{display:block;width:100%;height:100%;border-radius:50%;border:2.5px solid #fff;background:#E4E4E4 center/cover no-repeat}\n#xp-root .xp-badge{flex:none;display:inline-block;height:19px;line-height:19px;padding:0 8px;border-radius:10px;background:linear-gradient(90deg,var(--x-p1),var(--x-p2));color:#fff;font-size:10.5px;font-weight:800;letter-spacing:.04em;font-style:normal}\n\n/* 聊天室 */\n#xp-root .xp-v-chat{background:var(--x-room)}\n#xp-root .xp-sys{margin:10px -14px 0;background:rgba(0,0,0,.18);color:#fff;text-align:center;font-size:13px;line-height:1.5;padding:10px 24px}\n#xp-root .xp-chatbg{position:absolute;top:0;right:0;bottom:0;left:0;background:var(--x-room) center/cover no-repeat;z-index:0}\n#xp-root .xp-chd{position:relative;z-index:2;flex:none;background:var(--x-bg);border-radius:0 0 14px 14px;box-shadow:0 1px 4px rgba(0,0,0,.06);padding:4px 6px 8px}\n#xp-root .xp-chd-r{display:flex;align-items:center;height:56px}\n#xp-root .xp-ct{flex:1;min-width:0;text-align:center;font-size:20px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-left:40px}\n#xp-root .xp-dd{display:flex;align-items:center;justify-content:center;gap:5px;height:28px}\n#xp-root .xp-dd b{font-size:15px;font-weight:700;margin-left:4px}\n#xp-root .xp-wm{font-family:"Kaushan Script","Lobster",Georgia,serif;font-style:italic;font-weight:900;font-size:17px;letter-spacing:-.02em}\n#xp-root .xp-find{display:flex;align-items:center;gap:10px;padding:0 12px}\n#xp-root .xp-find input{flex:1;height:34px;border-radius:17px;background:var(--x-field);padding:0 14px;font-size:14px}\n#xp-root .xp-find button{font-size:14px;color:var(--x-sub)}\n#xp-root .xp-msgs{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto;padding:8px 14px 14px}\n#xp-root .xp-day{text-align:center;margin:14px 0 4px}\n#xp-root .xp-day span{font-size:12.5px;color:#8E8E8E}\n#xp-root .xp-m{margin-top:14px}\n#xp-root .xp-who{display:flex;align-items:center;gap:6px;margin-left:-6px;height:22px}\n#xp-root .xp-who .xp-ring{align-self:flex-start}\n#xp-root .xp-who b{font-size:14.5px;font-weight:600;margin-left:2px}\n#xp-root .xp-m.them .xp-line{display:flex;align-items:flex-end;gap:8px;padding-left:52px;margin-top:4px}\n#xp-root .xp-m.them .xp-b{max-width:calc(100% - 52px);background:var(--tb,var(--x-them));color:var(--tt,var(--x-them-ink));border-radius:calc(4px * var(--bs,1)) calc(20px * var(--bs,1)) calc(20px * var(--bs,1)) calc(20px * var(--bs,1));padding:calc(11px * var(--bs,1)) calc(14px * var(--bs,1));font-size:var(--fs,15.5px);line-height:1.5;word-break:break-word}\n#xp-root .xp-btr{margin:calc(11px * var(--bs,1)) calc(-14px * var(--bs,1)) 0;padding:calc(11px * var(--bs,1)) calc(14px * var(--bs,1)) 0;border-top:1.5px dashed var(--tl,#E6E6E6);color:var(--ttr,var(--x-tr));font-weight:400}\n#xp-root .xp-btr.wait{color:var(--x-time)}\n#xp-root .xp-side{flex:none;display:flex;flex-direction:column;align-items:flex-start;gap:4px}\n#xp-root .xp-ab{width:30px;height:30px;display:flex;align-items:center;justify-content:center;color:#A9A9A9;margin-left:-2px}\n#xp-root .xp-m em{flex:none;font-style:normal;font-size:12px;color:var(--x-time);white-space:nowrap;padding-bottom:2px}\n#xp-root .xp-trb{width:32px;height:32px;border-radius:50%;background:#D5D5D5;color:#fff;display:flex;align-items:center;justify-content:center}\n#xp-root .xp-trb.on{background:#C4C4C4}\n#xp-root .xp-trb.spin svg{animation:xp-spin 1s linear infinite}\n@keyframes xp-spin{to{transform:rotate(360deg)}}\n#xp-root .xp-m.me .xp-line{display:flex;align-items:flex-end;justify-content:flex-end;gap:8px}\n#xp-root .xp-m.me .xp-b{max-width:74%;background:var(--mb,var(--x-me));color:var(--mt,var(--x-me-ink));border-radius:calc(20px * var(--bs,1)) calc(4px * var(--bs,1)) calc(20px * var(--bs,1)) calc(20px * var(--bs,1));padding:calc(11px * var(--bs,1)) calc(15px * var(--bs,1));font-size:var(--fs,15.5px);line-height:1.5;word-break:break-word;white-space:normal}\n#xp-root .xp-b.typing{display:flex;gap:5px;padding:16px 18px}\n#xp-root .xp-b.typing i{width:7px;height:7px;border-radius:50%;background:var(--x-time);animation:xp-dot 1.2s infinite}\n#xp-root .xp-b.typing i:nth-child(2){animation-delay:.2s}#xp-root .xp-b.typing i:nth-child(3){animation-delay:.4s}\n@keyframes xp-dot{0%,60%,100%{opacity:.3}30%{opacity:1}}\n#xp-root .xp-hello{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:60px 20px}\n#xp-root .xp-hello.sm{padding:16px 0 4px}\n#xp-root .xp-hello b{font-size:18px;font-weight:800}\n#xp-root .xp-hello p{margin:0;font-size:13px;color:var(--x-sub)}\n#xp-root .xp-in{position:relative;z-index:2;flex:none;display:flex;align-items:center;gap:10px;background:var(--x-bg);padding:10px 12px 10px 16px}\n#xp-root .xp-field{flex:1;min-width:0;display:flex;align-items:flex-end;min-height:44px;border-radius:22px;background:var(--x-field);padding:0 6px 0 16px}\n#xp-root .xp-field textarea{flex:1;min-width:0;resize:none;min-height:44px;max-height:110px;padding:11px 0;font-size:15.5px;line-height:1.4;caret-color:var(--x-acc)}\n#xp-root .xp-emo{width:38px;height:44px;display:flex;align-items:center;justify-content:center;color:#3A3A3A}\n#xp-root.xp-night .xp-emo{color:#D0D0D0}\n#xp-root .xp-send{width:40px;height:44px;display:flex;align-items:center;justify-content:center;color:#C9C9C9}\n#xp-root .xp-send.has{color:var(--x-acc)}\n\n/* 设置类页面 */\n#xp-root .xp-gl{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--x-sub);padding:18px 4px 7px}\n#xp-root .xp-gl em{font-style:normal}\n#xp-root .xp-lk{font-size:13px;color:#4F8DF7;margin-left:auto;flex:none}\n#xp-root .xp-gl .xp-lk + .xp-lk{margin-left:12px}\n#xp-root .xp-card{background:var(--x-field);border-radius:14px;overflow:hidden}\n#xp-root .xp-card.pad{padding:12px 14px}\n#xp-root .xp-fr{display:flex;align-items:center;gap:8px;min-height:48px;padding:0 12px 0 14px;border-bottom:1px solid var(--x-line)}\n#xp-root .xp-fr:last-child{border-bottom:none}\n#xp-root .xp-fr input,#xp-root .xp-fr select{flex:1;min-width:0;height:46px;font-size:15px}\n#xp-root .xp-fr select{-webkit-appearance:none;appearance:none}\n#xp-root .xp-fr select option{color:#111}\n#xp-root .xp-clr{width:22px;height:22px;border-radius:50%;background:var(--x-line);color:var(--x-sub);display:flex;align-items:center;justify-content:center;flex:none}\n#xp-root .xp-cell{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:10px 14px;border-bottom:1px solid var(--x-line);font-size:15px}\n#xp-root .xp-cell:last-child{border-bottom:none}\n#xp-root .xp-cell > svg,#xp-root .xp-cell > .xp-thumb{margin-left:auto;color:var(--x-sub)}\n#xp-root .xp-cell.red{color:var(--x-red);justify-content:center}\n#xp-root .xp-ck{flex:none;width:22px;height:22px;border-radius:50%;border:1.5px solid #CFCFCF;display:flex;align-items:center;justify-content:center;color:transparent}\n#xp-root .xp-cell.chk.on .xp-ck{background:var(--x-ink);border-color:var(--x-ink);color:var(--x-bg)}\n#xp-root .xp-en{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}\n#xp-root .xp-en b{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#xp-root .xp-en em{font-style:normal;font-size:12.5px;color:var(--x-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#xp-root .xp-thumb{display:block;width:30px;height:30px;border-radius:7px;background:center/cover no-repeat}\n#xp-root .xp-seg{display:flex;flex-wrap:wrap;gap:8px}\n#xp-root .xp-seg button{height:32px;padding:0 14px;border-radius:16px;background:var(--x-bg);font-size:14px}\n#xp-root .xp-seg button.on{background:var(--x-ink);color:var(--x-bg);font-weight:700}\n#xp-root .xp-tip{margin:10px 0 0;font-size:12.5px;color:var(--x-sub);line-height:1.6}\n#xp-root .xp-sl{display:flex;align-items:center;gap:10px;padding:6px 0}\n#xp-root .xp-sl span{flex:none;width:92px;font-size:14px}\n#xp-root .xp-sl input{flex:1;min-width:0;accent-color:#4F8DF7}\n#xp-root .xp-sl em{flex:none;width:40px;text-align:right;font-style:normal;font-size:13px;color:var(--x-sub)}\n\n/* 弹层 */\n#xp-root .xp-sheet{position:absolute;top:0;right:0;bottom:0;left:0;z-index:20;background:rgba(0,0,0,.28);display:flex;align-items:flex-end;padding:10px 10px calc(env(safe-area-inset-bottom,0px) + 10px)}\n#xp-root .xp-sheet-c{width:100%;display:flex;flex-direction:column;gap:1px;border-radius:14px;overflow:hidden;background:var(--x-line)}\n#xp-root .xp-sheet-c button{background:var(--x-bg);height:52px;text-align:center;font-size:16px}\n#xp-root .xp-sheet-c button.red{color:var(--x-red)}\n#xp-root .xp-sheet-c button.cancel{margin-top:8px;border-radius:14px;font-weight:700}\n#xp-root .xp-toast{position:absolute;left:50%;top:80px;transform:translateX(-50%);z-index:40;background:rgba(30,30,32,.88);color:#fff;font-size:13.5px;padding:8px 14px;border-radius:12px;max-width:80%;text-align:center}\n#xp-fab{position:fixed;z-index:2147482990;pointer-events:auto;touch-action:none;width:46px;height:46px;border-radius:50%;border:none;background:linear-gradient(135deg,#4F8DF7,#B57BF5);color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(79,141,247,.35);touch-action:none;padding:0;cursor:pointer}\n\n/* 首页三栏 */\n#xp-root .xp-v-home{background:var(--x-bg)}\n#xp-root .xp-sky{position:absolute;left:0;right:0;top:0;height:380px;background:linear-gradient(180deg,#D3E7F7 0%,#E4F0FA 45%,rgba(255,255,255,0) 100%);pointer-events:none}\n#xp-root.xp-night .xp-sky{background:linear-gradient(180deg,#1E2A36 0%,rgba(27,27,29,0) 100%)}\n#xp-root .xp-th{position:relative;flex:none;display:flex;align-items:center;height:86px;padding:22px 14px 0 26px}\n#xp-root .xp-th h1{margin:0;font-size:31px;font-weight:900;letter-spacing:-.02em;line-height:1;font-family:"Montserrat","Arial Black",-apple-system,sans-serif}\n#xp-root .xp-th > span{margin-left:auto;display:flex;gap:6px}\n#xp-root .xp-th .xp-nb{width:46px;height:46px}\n#xp-root .xp-th .xp-nb.on{color:var(--x-acc)}\n#xp-root .xp-qbar{position:relative;flex:none;display:flex;align-items:center;gap:12px;padding:6px 22px 4px 26px}\n#xp-root .xp-qbar input{flex:1;height:38px;border-radius:19px;background:rgba(255,255,255,.8);padding:0 16px;font-size:14.5px}\n#xp-root.xp-night .xp-qbar input{background:var(--x-field)}\n#xp-root .xp-qbar button{font-size:14px;color:var(--x-sub)}\n#xp-root .xp-tabbody{position:relative;padding:0 26px 120px}\n#xp-root .xp-lab{display:flex;align-items:center;width:100%;font-size:13.5px;font-weight:700;color:#8F8F8F;padding:26px 0 12px}\n#xp-root .xp-lab span{margin-left:auto;color:#A8A8A8;transition:transform .15s}\n#xp-root .xp-lab span.dn{transform:rotate(180deg)}\n#xp-root .xp-meRow{display:flex;align-items:center;gap:20px;width:100%;padding:4px 0 26px}\n#xp-root .xp-meRow b{font-size:18px;font-weight:800}\n#xp-root .xp-av{flex:none;display:block;border-radius:50%;background:#E6E6E6 center/cover no-repeat}\n#xp-root .xp-hr{height:1px;background:#E3E3E3}\n#xp-root.xp-night .xp-hr{background:var(--x-line)}\n#xp-root .xp-fr2{display:flex;align-items:center;gap:20px;width:100%;padding:12px 0}\n#xp-root .xp-fr2 b{flex:none;max-width:52%;font-size:16.5px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#xp-root .xp-fr2 em{flex:1;min-width:0;text-align:right;font-style:normal;font-size:12.5px;color:#A6A6A6;line-height:1.6;letter-spacing:.03em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}\n#xp-root .xp-cr{display:flex;align-items:center;gap:16px;width:100%;padding:11px 0}\n#xp-root .xp-cr .xp-rm b{font-size:16.5px;font-weight:700}\n#xp-root .xp-delb{font-style:normal;font-size:13px;color:#fff;background:var(--x-red);border-radius:14px;padding:5px 12px}\n#xp-root .xp-none{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;height:100%;padding-top:150px}\n#xp-root .xp-none p{margin:0;font-size:15.5px;color:#A6A6A6}\n#xp-root .xp-none button{font-size:16px;text-decoration:underline;text-underline-offset:4px;text-align:center}\n#xp-root .xp-meBig{display:flex;flex-direction:column;align-items:center;gap:10px;padding:4px 0 34px}\n#xp-root .xp-meBig b{font-size:19px;font-weight:800;margin-top:16px}\n#xp-root .xp-meBig em{font-style:normal;font-size:13.5px;color:#9A9A9A}\n#xp-root .xp-meBig.sm{padding:20px 0 6px}\n#xp-root .xp-meBig.sm em{font-size:12.5px}\n#xp-root .xp-mi{display:flex;align-items:center;gap:22px;width:100%;height:78px}\n#xp-root .xp-mi b{font-size:17px;font-weight:500;letter-spacing:.03em}\n#xp-root .xp-mi > svg:last-child{margin-left:auto;color:var(--x-acc)}\n#xp-root .xp-bd{display:inline-block;width:7px;height:7px;border-radius:50%;background:#4A90E2;margin-left:-12px;align-self:center}\n#xp-root .xp-tabs{position:absolute;left:0;right:0;bottom:0;z-index:3;display:flex;align-items:center;justify-content:space-around;height:calc(76px + env(safe-area-inset-bottom,0px));padding:0 18px env(safe-area-inset-bottom,0px);background:var(--x-bg);border-radius:26px 26px 0 0;box-shadow:0 -2px 12px rgba(0,0,0,.05)}\n#xp-root .xp-tb{position:relative;width:64px;height:56px;display:flex;align-items:center;justify-content:center;color:#2B2B33}\n#xp-root.xp-night .xp-tb{color:#E8E8E8}\n#xp-root .xp-tb .xp-bd{position:absolute;right:12px;top:8px;margin:0;width:6px;height:6px}\n/* 好友资料 */\n#xp-root .xp-v-profile{background:#9C9C9C}\n#xp-root .xp-pfbg{position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(180deg,#A8A8A8,#8F8F8F) center/cover no-repeat}\n#xp-root .xp-pfx{position:absolute;left:14px;top:calc(env(safe-area-inset-top,0px) + 18px);z-index:2;width:48px;height:48px;display:flex;align-items:center;justify-content:center;color:#fff}\n#xp-root .xp-pfc{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 190px);display:flex;flex-direction:column;align-items:center;gap:22px}\n#xp-root .xp-pfn{display:flex;align-items:center;gap:8px;margin-top:4px}\n#xp-root .xp-pfn .xp-badge{height:22px;line-height:22px;font-size:12px;padding:0 10px;border-radius:11px}\n#xp-root .xp-pfn b{color:#fff;font-size:21px;font-weight:800}\n#xp-root .xp-pft{margin-top:46px;border:1.5px solid rgba(255,255,255,.55);border-radius:20px;padding:6px 22px;color:#fff;font-size:14px;letter-spacing:.04em}\n#xp-root .xp-pfb{position:absolute;left:0;right:0;bottom:0;z-index:2;height:calc(88px + env(safe-area-inset-bottom,0px));padding-bottom:env(safe-area-inset-bottom,0px);background:#fff;color:#111;border-radius:26px 26px 0 0;text-align:center;font-size:17px;font-weight:500}\n/* 其他 */\n#xp-root .xp-art{padding:16px 2px;border-bottom:1px solid var(--x-line)}\n#xp-root .xp-art b{display:block;font-size:15.5px;font-weight:700;margin-bottom:6px}\n#xp-root .xp-art p{margin:0;font-size:14px;color:#6E6E6E;line-height:1.7}\n#xp-root.xp-night .xp-art p{color:var(--x-sub)}\n#xp-root .xp-lv{display:flex;justify-content:space-around;padding:40px 0}\n#xp-root .xp-lv div{display:flex;flex-direction:column;align-items:center;gap:6px}\n#xp-root .xp-lv b{font-size:30px;font-weight:800;color:var(--x-acc)}\n#xp-root .xp-lv em{font-style:normal;font-size:13px;color:var(--x-sub)}\n\n/* 子页面 */\n#xp-root .xp-sh{flex:none;display:flex;align-items:center;height:62px;padding:0 10px 0 8px}\n#xp-root .xp-sh h2{margin:0 0 0 4px;font-size:20px;font-weight:800;letter-spacing:-.01em}\n#xp-root .xp-sh h2.nx{margin-left:18px}\n#xp-root .xp-shr{margin-left:auto;display:flex}\n#xp-root .xp-none2{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;height:100%;padding-bottom:60px;text-align:center}\n#xp-root .xp-none2 p{margin:0;font-size:14.5px;color:#A6A6A6;line-height:1.6}\n#xp-root .xp-op{height:34px;padding:0 18px;border:1.5px solid #BFDCF4;border-radius:17px;color:#3A8DDC;font-size:13.5px;font-weight:700;text-align:center}\n#xp-root .xp-lvr{display:flex;align-items:center;gap:16px;padding:14px 0;border-bottom:1px solid var(--x-line)}\n#xp-root .xp-lvm{flex:1;min-width:0;display:flex;flex-direction:column;gap:7px}\n#xp-root .xp-lvm b{font-size:16px;font-weight:700}\n#xp-root .xp-lvb{font-style:normal;font-size:12px;font-weight:800;color:var(--x-acc);margin-left:auto}\n#xp-root .xp-bar{height:5px;border-radius:3px;background:#ECECEC;overflow:hidden}\n#xp-root .xp-bar i{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,var(--x-p1),var(--x-p2))}\n#xp-root .xp-sg{display:grid;grid-template-columns:1fr 1fr;grid-gap:14px;gap:14px;padding-top:6px}\n#xp-root .xp-sc{display:flex;flex-direction:column;gap:6px}\n#xp-root .xp-sc span{display:block;width:100%;height:0;padding-top:100%;border-radius:14px;background:#E4E4E4 center/cover no-repeat}\n#xp-root .xp-sc b{font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#xp-root .xp-sc em{font-style:normal;font-size:12px;color:var(--x-sub)}\n#xp-root .xp-v-buy{background:#3A3A44}\n#xp-root .xp-v-buy .xp-sh{background:var(--x-bg)}\n#xp-root .xp-buyb{padding:0 0 96px;background:#3A3A44}\n#xp-root .xp-hero{height:236px;background:#555 center 22%/cover no-repeat}\n#xp-root .xp-dk{margin-top:-14px;position:relative;background:#3A3A44;border-radius:18px 18px 0 0;padding:28px 24px 10px;color:#fff}\n#xp-root .xp-dk h3{margin:0 0 18px;font-size:23px;font-weight:800}\n#xp-root .xp-dkl{height:1px;background:rgba(255,255,255,.1);margin:0 0 18px}\n#xp-root .xp-dk p{margin:0 0 20px;font-size:13px;line-height:1.6;color:rgba(255,255,255,.72)}\n#xp-root .xp-dk p.w{color:#fff;font-weight:600;margin-bottom:24px}\n#xp-root .xp-dk h4{margin:0 0 10px;font-size:13.5px;font-weight:800}\n#xp-root .xp-tk{background:#33333C;border-radius:12px;padding:20px 22px 18px;margin-bottom:28px}\n#xp-root .xp-tk b{display:block;font-size:16px;font-weight:700;margin-bottom:22px}\n#xp-root .xp-tk span{display:flex;justify-content:flex-end;align-items:baseline;gap:4px}\n#xp-root .xp-tk strong{font-size:19px;font-weight:800}\n#xp-root .xp-tk em{font-style:normal;font-size:13px;color:rgba(255,255,255,.45)}\n#xp-root .xp-more{display:block;width:100%;text-align:center;font-size:13.5px;color:rgba(255,255,255,.6);padding:4px 0 16px}\n#xp-root .xp-buybtn{position:absolute;left:0;right:0;bottom:0;z-index:3;height:calc(60px + env(safe-area-inset-bottom,0px));padding-bottom:env(safe-area-inset-bottom,0px);background:#4A93DE;color:#fff;font-size:15.5px;font-weight:600;text-align:center;border-radius:0 26px 0 0}\n/* 设置列表（白底细线） */\n#xp-root .xp-set{padding:0 0 40px}\n#xp-root .xp-st{padding:26px 24px 8px;font-size:13px;font-weight:700;color:#9A9A9A}\n#xp-root .xp-li{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;padding:8px 24px;border-bottom:1px solid #F0F0F0;background:transparent;cursor:pointer}\n#xp-root.xp-night .xp-li{border-color:var(--x-line)}\n#xp-root .xp-li.thin{min-height:40px;border-bottom:none}\n#xp-root .xp-lt{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}\n#xp-root .xp-lt b{font-size:16px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#xp-root .xp-lt em{font-style:normal;font-size:12.5px;color:#A6A6A6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#xp-root .xp-li input:not([type=range]),#xp-root .xp-li select{flex:1.4;min-width:0;height:40px;text-align:right;font-size:15px;color:var(--x-ink);-webkit-appearance:none;appearance:none;direction:ltr}\n#xp-root .xp-li input::placeholder{color:#C4C4C4}\n#xp-root .xp-li select{text-align-last:right}\n#xp-root .xp-li select option{color:#111}\n#xp-root .xp-li.sl input{flex:1.4;min-width:0;accent-color:var(--x-acc)}\n#xp-root .xp-li.sl > em{flex:none;width:40px;text-align:right;font-style:normal;font-size:13px;color:#A6A6A6}\n#xp-root .xp-li .xp-clr{width:20px;height:20px}\n#xp-root .xp-ok{flex:none;color:var(--x-acc)}\n#xp-root .xp-sub{background:#FAFAFA;border-bottom:1px solid #F0F0F0}\n#xp-root.xp-night .xp-sub{background:rgba(255,255,255,.03)}\n#xp-root .xp-sub .xp-li{padding-left:38px;min-height:52px}\n#xp-root .xp-sub .xp-li:last-child{border-bottom:none}\n#xp-root .xp-sub .xp-tip{padding:12px 38px;margin:0}\n#xp-root .xp-sw{flex:none;position:relative;width:48px;height:28px;border-radius:14px;background:#E3E3E3;transition:background .2s}\n#xp-root .xp-sw i{position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.18);transition:transform .2s}\n#xp-root .xp-sw.on{background:var(--x-acc)}\n#xp-root .xp-sw.on i{transform:translateX(20px)}\n#xp-root .xp-cb{flex:none;width:22px;height:22px;border-radius:50%;border:1.5px solid #D0D0D0;display:flex;align-items:center;justify-content:center;color:transparent}\n#xp-root .xp-cb.on{background:var(--x-acc);border-color:var(--x-acc);color:#fff}\n#xp-root .xp-test{display:block;margin:18px 24px 0;width:calc(100% - 48px);height:46px;border:1.5px solid var(--x-acc);border-radius:23px;color:var(--x-acc);font-size:15px;font-weight:700;text-align:center}\n#xp-root .xp-tres{margin:10px 24px 0;font-size:13px;line-height:1.5;word-break:break-all}\n#xp-root .xp-tres.ok{color:#2E9E5B}\n#xp-root .xp-tres.bad{color:var(--x-red)}\n#xp-root .xp-quit{display:block;width:100%;height:56px;margin-top:20px;color:var(--x-red);font-size:15.5px;text-align:center;border-top:1px solid #F0F0F0;border-bottom:1px solid #F0F0F0}\n#xp-root .xp-quit + .xp-quit{margin-top:0;border-top:none}\n#xp-root.xp-night .xp-quit{border-color:var(--x-line)}\n#xp-root .xp-err{display:flex;align-items:center;gap:10px;margin:16px 4px 4px;padding:9px 14px;border-radius:14px;background:rgba(229,72,77,.08);color:var(--x-red);font-size:13px;line-height:1.5}\n#xp-root .xp-err span{flex:1;min-width:0;word-break:break-all;overflow-wrap:anywhere}\n#xp-root .xp-err button{flex:none;color:#fff;background:var(--x-red);border-radius:12px;padding:3px 12px;font-size:12.5px}\n\n/* 气泡颜色（聊天室 ⋮ 里选） */\n#xp-root .xp-sws{display:grid;grid-template-columns:repeat(4,1fr);grid-gap:4px 6px;gap:4px 6px;padding:6px 18px 4px}\n#xp-root .xp-sws button{flex:1;display:flex;flex-direction:column;align-items:center;gap:7px;padding:8px 0;text-align:center}\n#xp-root .xp-sws i{display:flex;align-items:center;justify-content:center;width:56px;height:38px;border-radius:4px 16px 16px 16px;font-style:normal;font-size:13px;font-weight:600;box-shadow:inset 0 0 0 1px rgba(0,0,0,.1)}\n#xp-root .xp-sws em{font-style:normal;font-size:12.5px;color:#9A9A9A}\n#xp-root .xp-sws button.on i{box-shadow:0 0 0 2px var(--x-bg),0 0 0 4px var(--x-acc)}\n#xp-root .xp-sws button.on em{color:var(--x-ink);font-weight:700}\n#xp-root.xp-night .xp-sws i{box-shadow:inset 0 0 0 1px rgba(255,255,255,.22)}\n#xp-root .xp-b.typing.live{display:block;white-space:pre-wrap}\n#xp-root .xp-cnt{flex:none;font-size:12.5px;color:#A6A6A6}\n/* 1.6.0 表情包 / 照片 / 引用 / 通知 / 编辑 */\n#xp-root .xp-b.k-stk{background:transparent!important;padding:0!important;box-shadow:none}\n#xp-root .xp-stk{width:calc(112px * var(--bs,1));height:calc(112px * var(--bs,1));background-repeat:no-repeat}\n#xp-root .xp-b.k-img{padding:0!important;overflow:hidden;background:transparent!important}\n#xp-root .xp-pic{display:block;max-width:200px;max-height:260px;border-radius:14px}\n#xp-root .xp-ph{width:170px;height:200px;border-radius:14px;background:#E9E9EC;color:#8A8A90;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px;text-align:center;font-size:13px;line-height:1.45}\n#xp-root.xp-night .xp-ph{background:#2A2A2E;color:#9A9AA2}\n#xp-root .xp-qt{margin:0 0 7px;padding:0 0 0 8px;border-left:2px solid currentColor;opacity:.62;font-size:.86em;line-height:1.4;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}\n#xp-root .xp-qt b{margin-right:4px}\n#xp-root .xp-b.k-stk .xp-qt,#xp-root .xp-b.k-img .xp-qt{color:#888}\n#xp-root .xp-qbar{position:relative;z-index:2;flex:none;display:flex;align-items:center;gap:10px;background:var(--x-bg);padding:8px 14px 0 18px}\n#xp-root .xp-qbar span{flex:1;min-width:0;font-size:13px;color:#8A8A8A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-left:2px solid var(--x-acc);padding-left:8px}\n#xp-root .xp-qbar span b{color:var(--x-ink);margin-right:6px;font-weight:600}\n#xp-root .xp-qbar button{flex:none;width:26px;height:26px;border-radius:50%;border:none;background:#EFEFEF;color:#888;display:flex;align-items:center;justify-content:center;padding:0}\n#xp-root .xp-stkp{position:relative;z-index:2;flex:none;background:var(--x-bg);border-top:1px solid var(--x-line);padding-bottom:env(safe-area-inset-bottom,0px)}\n#xp-root .xp-stkh{display:flex;padding:8px 14px 0}\n#xp-root .xp-stkh button{display:flex;align-items:center;gap:6px;border:none;background:transparent;color:var(--x-ink);font-size:13.5px;padding:4px 6px}\n#xp-root .xp-stkg{display:grid;grid-template-columns:repeat(5,1fr);grid-gap:8px;grid-gap:8px;gap:8px;padding:8px 14px 14px;height:230px;overflow-y:auto}\n#xp-root .xp-stki{width:100%;height:0;padding-top:100%;border:none;border-radius:10px;background-color:transparent;background-repeat:no-repeat}\n#xp-root .xp-mem{white-space:normal!important;color:var(--x-ink)!important;font-size:14px!important;line-height:1.45}\n#xp-root .xp-dlgw{align-items:center;justify-content:center}\n#xp-root .xp-dlg{width:100%;max-width:420px;background:var(--x-bg);border-radius:18px;padding:18px 18px 12px;display:flex;flex-direction:column;gap:10px}\n#xp-root .xp-dlg b{font-size:16px;color:var(--x-ink)}\n#xp-root .xp-dlg textarea{width:100%;box-sizing:border-box;border:1px solid var(--x-line);border-radius:12px;padding:10px 12px;font-size:15px;line-height:1.5;background:transparent;color:var(--x-ink);resize:none;outline:none}\n#xp-root .xp-dlg p{margin:0;font-size:12px;color:#A0A0A0}\n#xp-root .xp-dlgb{display:flex;justify-content:flex-end;gap:6px}\n#xp-root .xp-dlgb button{border:none;background:transparent;font-size:15px;padding:8px 12px;color:#8A8A8A}\n#xp-root .xp-dlgb button[data-d="1"]{color:var(--x-acc);font-weight:600}\n#xp-banner{position:fixed;left:10px;right:10px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:2147483600;display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:18px;background:rgba(255,255,255,.97);box-shadow:0 6px 24px rgba(0,0,0,.14);transform:translateY(-140%);transition:transform .35s ease;font-family:-apple-system,"PingFang SC","Noto Sans SC",sans-serif}\n#xp-banner.on{transform:translateY(0)}\n#xp-banner .xp-bn-ic{flex:none;width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,#4F8DF7,#B57BF5);color:#fff;display:flex;align-items:center;justify-content:center}\n#xp-banner .xp-bn-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}\n#xp-banner b{font-size:13.5px;color:#111}\n#xp-banner em{font-style:normal;font-size:13.5px;color:#555;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#xp-root *{touch-action:manipulation}\n#xp-root .xp-nb{min-width:44px;min-height:44px}\n#xp-root .xp-scr.xp-anim{animation-duration:.12s}\n#xp-root .xp-cardv{max-height:60vh;overflow-y:auto;font-size:14px;line-height:1.6;color:var(--x-ink);white-space:normal;word-break:break-word}\n\n/* 旧内核 flex gap 兜底 */\n#xp-root.xp-nogap .xp-row>*+*{margin-left:14px}\n#xp-root.xp-nogap .xp-rm>*+*{margin-top:3px}\n#xp-root.xp-nogap .xp-rt>*+*{margin-left:6px}\n#xp-root.xp-nogap .xp-rr>*+*{margin-top:6px}\n#xp-root.xp-nogap .xp-dd>*+*{margin-left:5px}\n#xp-root.xp-nogap .xp-find>*+*{margin-left:10px}\n#xp-root.xp-nogap .xp-who>*+*{margin-left:6px}\n#xp-root.xp-nogap .xp-m.them .xp-line>*+*{margin-left:8px}\n#xp-root.xp-nogap .xp-side>*+*{margin-top:4px}\n#xp-root.xp-nogap .xp-m.me .xp-line>*+*{margin-left:8px}\n#xp-root.xp-nogap .xp-b.typing>*+*{margin-left:5px}\n#xp-root.xp-nogap .xp-hello>*+*{margin-top:8px}\n#xp-root.xp-nogap .xp-in>*+*{margin-left:10px}\n#xp-root.xp-nogap /* 设置类页面 */\n#xp-root .xp-gl>*+*{margin-left:8px}\n#xp-root.xp-nogap .xp-fr>*+*{margin-left:8px}\n#xp-root.xp-nogap .xp-cell>*+*{margin-left:10px}\n#xp-root.xp-nogap .xp-en>*+*{margin-top:2px}\n#xp-root.xp-nogap .xp-seg>*{margin:0 8px 8px 0}\n#xp-root.xp-nogap .xp-sl>*+*{margin-left:10px}\n#xp-root.xp-nogap .xp-sheet-c>*+*{margin-top:1px}\n#xp-root.xp-nogap .xp-th > span>*+*{margin-left:6px}\n#xp-root.xp-nogap .xp-qbar>*+*{margin-left:12px}\n#xp-root.xp-nogap .xp-meRow>*+*{margin-left:20px}\n#xp-root.xp-nogap .xp-fr2>*+*{margin-left:20px}\n#xp-root.xp-nogap .xp-cr>*+*{margin-left:16px}\n#xp-root.xp-nogap .xp-none>*+*{margin-top:22px}\n#xp-root.xp-nogap .xp-meBig>*+*{margin-top:10px}\n#xp-root.xp-nogap .xp-mi>*+*{margin-left:22px}\n#xp-root.xp-nogap .xp-pfc>*+*{margin-top:22px}\n#xp-root.xp-nogap .xp-pfn>*+*{margin-left:8px}\n#xp-root.xp-nogap .xp-lv div>*+*{margin-top:6px}\n#xp-root.xp-nogap .xp-none2>*+*{margin-top:18px}\n#xp-root.xp-nogap .xp-lvr>*+*{margin-left:16px}\n#xp-root.xp-nogap .xp-lvm>*+*{margin-top:7px}\n#xp-root.xp-nogap .xp-sc>*+*{margin-top:6px}\n#xp-root.xp-nogap .xp-tk span>*+*{margin-left:4px}\n#xp-root.xp-nogap .xp-li>*+*{margin-left:12px}\n#xp-root.xp-nogap .xp-lt>*+*{margin-top:3px}\n#xp-root.xp-nogap .xp-err>*+*{margin-left:10px}\n#xp-root.xp-nogap .xp-sws button>*+*{margin-top:7px}\n#xp-root.xp-nogap .xp-ph>*+*{margin-top:10px}\n#xp-root.xp-nogap .xp-qbar>*+*{margin-left:10px}\n#xp-root.xp-nogap .xp-stkh button>*+*{margin-left:6px}\n#xp-root.xp-nogap .xp-dlg>*+*{margin-top:10px}\n#xp-root.xp-nogap .xp-dlgb>*+*{margin-left:6px}\n#xp-root.xp-nogap #xp-banner>*+*{margin-left:12px}\n#xp-root.xp-nogap #xp-banner .xp-bn-t>*+*{margin-top:2px}\n';
    const XP_BASE = (() => {
      const dir = (u2) => String(u2 || "").split(/[?#]/)[0].replace(/[^/]*$/, "");
      let u = "";
      try {
        u = D.currentScript && D.currentScript.src;
      } catch (e) {
      }
      if (!u) {
        try {
          const sc = [].slice.call(D.querySelectorAll("script[src]")).map((x) => x.src).filter((x) => /xing-?pao/i.test(x) && /index\.js(\?|#|$)/i.test(x));
          u = sc[sc.length - 1] || "";
        } catch (e) {
        }
      }
      if (!u) {
        try {
          const m = String(new Error().stack || "").match(/(https?:\/\/[^\s()'"]+?\/index\.js)/i);
          if (m) u = m[1];
        } catch (e) {
        }
      }
      try {
        return new URL(u ? dir(u) : "scripts/extensions/third-party/st-xingpao/", location.href).href;
      } catch (e) {
        return "/scripts/extensions/third-party/st-xingpao/";
      }
    })();
    const ST_ROOT = (() => {
      const m = XP_BASE.match(/^(.*?\/)scripts\/extensions\//);
      if (m) return m[1];
      try {
        return new URL(".", location.href).href;
      } catch (e) {
        return "/";
      }
    })();
    const stURL = (p) => ST_ROOT + String(p).replace(/^\//, "");
    const stImport = (p) => Promise.resolve().then(() => __toESM(require(stURL("scripts/" + p))));
    const onq = (el, sel, ev, fn) => {
      const n = el && el.querySelector(sel);
      if (n) n.addEventListener(ev, fn);
    };
    const hash = (t) => {
      let h = 2166136261;
      t = String(t);
      for (let i = 0; i < t.length; i++) {
        h ^= t.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return h >>> 0;
    };
    const STK_N = 45, STK_C = 9, STK_R = 5;
    const stkStyle = (i) => {
      i = (i % STK_N + STK_N) % STK_N;
      return "background-image:url('".concat(XP_BASE, "assets/stickers.webp');background-size:").concat(STK_C * 100, "% ").concat(STK_R * 100, "%;background-position:").concat(i % STK_C / (STK_C - 1) * 100, "% ").concat(Math.floor(i / STK_C) / (STK_R - 1) * 100, "%");
    };
    const z2 = (n) => String(n).padStart(2, "0");
    const nowText = () => {
      const d = /* @__PURE__ */ new Date();
      const h = d.getHours();
      const seg = h < 5 ? "凌晨" : h < 8 ? "早上" : h < 11 ? "上午" : h < 13 ? "中午" : h < 18 ? "下午" : h < 23 ? "晚上" : "深夜";
      return "".concat(d.getFullYear(), "年").concat(d.getMonth() + 1, "月").concat(d.getDate(), "日 星期").concat("日一二三四五六"[d.getDay()], " ").concat(seg, " ").concat(z2(h), ":").concat(z2(d.getMinutes()));
    };
    const agoText = (ms) => {
      const m = Math.round(ms / 6e4);
      if (m < 2) return "刚刚";
      if (m < 60) return m + " 分钟前";
      const h = Math.round(m / 60);
      if (h < 24) return h + " 小时前";
      return Math.round(h / 24) + " 天前";
    };
    const msgPlain = (m) => m.k === "stk" ? "[表情包]" + (m.desc || "") : m.k === "img" ? "[" + (m.r === "u" ? "照片" : "自拍") + "]" + (m.desc || "") : m.t;
    const DB = /* @__PURE__ */ (() => {
      let dbp = null;
      const open = () => dbp || (dbp = new Promise((res, rej) => {
        const to = setTimeout(() => rej(new Error("indexedDB timeout")), 2500);
        try {
          const r = indexedDB.open("st-xingpao", 1);
          r.onblocked = () => {
            clearTimeout(to);
            rej(new Error("blocked"));
          };
          r.onupgradeneeded = () => r.result.createObjectStore("kv");
          r.onsuccess = () => {
            clearTimeout(to);
            res(r.result);
          };
          r.onerror = () => {
            clearTimeout(to);
            rej(r.error);
          };
        } catch (e) {
          clearTimeout(to);
          rej(e);
        }
      }));
      return {
        async get(k) {
          try {
            const db = await open();
            return await new Promise((res, rej) => {
              const q = db.transaction("kv").objectStore("kv").get(k);
              q.onsuccess = () => res(q.result);
              q.onerror = () => rej(q.error);
            });
          } catch (e) {
            try {
              return JSON.parse(localStorage.getItem("xp:" + k));
            } catch (x) {
              return void 0;
            }
          }
        },
        async set(k, v) {
          try {
            const db = await open();
            await new Promise((res, rej) => {
              const t = db.transaction("kv", "readwrite");
              t.objectStore("kv").put(v, k);
              t.oncomplete = res;
              t.onerror = () => rej(t.error);
            });
          } catch (e) {
            try {
              localStorage.setItem("xp:" + k, JSON.stringify(v));
            } catch (x) {
            }
          }
        }
      };
    })();
    const DEF = () => ({ subs: [], msgs: {}, api: { mode: "st", url: "", key: "", model: "", models: [], temp: 0.9, max: 600, ctx: 30, profile: "", stream: true }, bi: true, auto: true, night: false, theme: "blue", seenNotice: false, fab: { show: true, x: -1, y: -1 }, me: { persona: "" }, seenD: {} });
    let S = DEF(), saveT = 0;
    let loaded = false;
    const save = () => {
      if (!loaded) return;
      clearTimeout(saveT);
      saveT = setTimeout(() => DB.set("state", S), 250);
    };
    const chars = () => (ctx().characters || []).filter((c) => c && c.avatar);
    const charOf = (av) => chars().find((c) => c.avatar === av) || null;
    const cdata = (c) => c && c.data || {};
    const charAvatar = (av) => stURL("thumbnail") + "?type=avatar&file=" + encodeURIComponent(av);
    const personaAvatar = (id) => stURL("thumbnail") + "?type=persona&file=" + encodeURIComponent(id);
    let puCache = null, puAt = 0;
    async function powerUser() {
      const c = ctx();
      if (c.powerUserSettings) return c.powerUserSettings;
      if (puCache && Date.now() - puAt < 3e4) return puCache;
      puCache = await powerUser0();
      puAt = Date.now();
      return puCache;
    }
    async function powerUser0() {
      const c = ctx();
      try {
        const m = await soft(stImport("power-user.js"), 1500, null);
        return m && m.power_user || {};
      } catch (e) {
        return {};
      }
    }
    async function personas() {
      const pu = await powerUser();
      const n = pu.personas || {}, d = pu.persona_descriptions || {};
      return Object.keys(n).map((id) => ({ id, name: n[id], desc: d[id] && d[id].description || "" }));
    }
    async function myPersona(pid) {
      const list = await personas();
      const p = list.find((x) => x.id === (pid || S.me.persona));
      if (p) return p;
      const pu = await powerUser();
      const q = list.find((x) => x.id === pu.user_avatar);
      if (q) return q;
      return { id: "", name: ctx().name1 || "我", desc: pu.persona_description || "" };
    }
    let wnCache = null, wnAt = 0;
    async function worldNames() {
      if (wnCache && Date.now() - wnAt < 6e4) return wnCache.slice();
      const r = await worldNames0();
      wnCache = r;
      wnAt = Date.now() - (r.length ? 0 : 3e4);
      return r;
    }
    async function worldNames0() {
      try {
        const m = await soft(stImport("world-info.js"), 1500, null);
        if (m && Array.isArray(m.world_names)) return m.world_names.slice();
      } catch (e) {
      }
      try {
        const c = ctx();
        const r = await soft(fetch(stURL("api/settings/get"), { method: "POST", headers: c.getRequestHeaders ? c.getRequestHeaders() : { "Content-Type": "application/json" }, body: "{}" }), 2500, null);
        if (!r) return [];
        return (await r.json()).world_names || [];
      } catch (e) {
        return [];
      }
    }
    const bookCache = {};
    async function loadBook(name) {
      if (!name) return null;
      const hit = bookCache[name];
      if (hit && Date.now() - hit.t < 3e4) return hit.b;
      const b = await loadBook0(name);
      if (b) bookCache[name] = { b, t: Date.now() };
      return b;
    }
    async function loadBook0(name) {
      if (!name) return null;
      const c = ctx();
      try {
        if (c.loadWorldInfo) {
          const b = await soft(c.loadWorldInfo(name), 2500, null);
          if (b) return b;
        }
      } catch (e) {
      }
      try {
        const m = await soft(stImport("world-info.js"), 1500, null);
        return m ? await soft(m.loadWorldInfo(name), 2500, null) : null;
      } catch (e) {
        return null;
      }
    }
    const boundBook = (c) => cdata(c).extensions && cdata(c).extensions.world || c && c.world || "";
    const entryList = (b) => b && b.entries ? Object.values(b.entries).sort((a, x) => (a.order || 0) - (x.order || 0) || a.uid - x.uid) : [];
    const entryName = (e) => e.comment && e.comment.trim() || Array.isArray(e.key) && e.key.filter(Boolean).join("、") || "条目 " + e.uid;
    const sub = (av) => S.subs.find((x) => x.id === av) || null;
    const nameOf = (av) => {
      const k = sub(av);
      const c = charOf(av);
      return k && k.remark || c && c.name || "已删除的角色";
    };
    const dayN = (k) => Math.max(1, Math.floor((Date.now() - (k.since || Date.now())) / DAY) + 1);
    const LANGS = ["中文", "English", "日本語", "한국어", "Français", "Deutsch", "Español", "Русский", "Italiano", "Português"];
    const LANG_ZH = { English: "英语", "日本語": "日语", "한국어": "韩语", "Français": "法语", Deutsch: "德语", "Español": "西班牙语", "Русский": "俄语", Italiano: "意大利语", "Português": "葡萄牙语" };
    const langName = (l) => LANG_ZH[l] || l;
    const isZh = (s) => {
      const t = String(s || "").replace(new RegExp("[\\s\\d\\p{P}\\p{S}]", "gu"), "");
      if (!t) return true;
      return (t.match(/[\u4e00-\u9fff]/g) || []).length / t.length > 0.5;
    };
    const biOn = (av) => {
      const k = sub(av) || {};
      return S.bi && (k.lang || "中文") !== "中文" && !k.zhOnly;
    };
    const apiBase = (u) => {
      u = String(u || "").trim().replace(/\/+$/, "").replace(/\/chat\/completions$/, "");
      if (!/\/v\d+(\/|$)/.test(u + "/")) u += "/v1";
      return u;
    };
    const cleanAI = (t) => String(t == null ? "" : t).replace(/<think(?:ing)?>[\s\S]*?<\/think(?:ing)?>/gi, "").replace(/^[\s\S]*?<\/think(?:ing)?>/i, "").trim();
    async function quietly(fn) {
      const t = W.toastr;
      let sv = null;
      if (t) {
        sv = { e: t.error, w: t.warning };
        t.error = () => null;
        t.warning = () => null;
      }
      try {
        return await fn();
      } finally {
        if (t && sv) {
          t.error = sv.e;
          t.warning = sv.w;
        }
      }
    }
    const soft = (p, ms, d) => Promise.race([Promise.resolve(p).catch(() => d), new Promise((r) => setTimeout(() => r(d), ms))]);
    const scrub = (t) => String(t == null ? "" : t).replace(/<think(?:ing)?>[\s\S]*?<\/think(?:ing)?>/gi, "").replace(/^[\s\S]*?<\/think(?:ing)?>/i, "").replace(/<([A-Za-z\u4e00-\u9fa5][\w\u4e00-\u9fa5-]{0,20})[^>\n]*>[\s\S]*?<\/\1>/g, "").replace(/<\/?[A-Za-z\u4e00-\u9fa5][^<>\n]{0,40}>/g, "").replace(/```[\s\S]*?```/g, "").replace(/[\[【［][^\[\]【】［］\n|｜]{1,24}[|｜][\s\S]*?[\]】］]/g, "").split("\n").filter((l) => !/^\s*(状态栏|状态|Status|Time|Location|Monologue|内心|独白|心理|时间|地点|位置)\s*[:：|｜]/i.test(l)).join("\n").replace(/\n{3,}/g, "\n\n").trim();
    const withTimeout = (p, ms) => {
      let t;
      return Promise.race([p, new Promise((_, rej) => {
        t = setTimeout(() => rej(new Error("生成超时（" + Math.round(ms / 1e3) + " 秒没回）")), ms);
      })]).then((v) => {
        clearTimeout(t);
        return v;
      }, (e) => {
        clearTimeout(t);
        throw e;
      });
    };
    async function fetchModels(url, key) {
      let j = null;
      try {
        const r = await fetch(apiBase(url) + "/models", { headers: key ? { Authorization: "Bearer " + key } : {} });
        if (r.ok) j = await r.json();
      } catch (e) {
      }
      if (!j) {
        const c0 = ctx();
        const r = await fetch(stURL("api/backends/chat-completions/status"), { method: "POST", headers: c0.getRequestHeaders ? c0.getRequestHeaders() : { "Content-Type": "application/json" }, body: JSON.stringify({ chat_completion_source: "custom", custom_url: apiBase(url), custom_include_headers: key ? "Authorization: Bearer " + key : "" }) }).catch(() => null);
        if (!r || !r.ok) throw new Error("连不上接口，检查地址和密钥");
        try {
          j = await r.json();
        } catch (e) {
          throw new Error("返回的不是模型列表");
        }
        if (j && j.error) throw new Error("接口报错，检查地址和密钥");
      }
      const pick = (o) => Array.isArray(o) ? o : o && typeof o === "object" ? Array.isArray(o.data) ? o.data : Array.isArray(o.models) ? o.models : o.data && typeof o.data === "object" ? pick(o.data) : o.result ? pick(o.result) : [] : [];
      return [...new Set(pick(j).map((m) => typeof m === "string" ? m : m && (m.id || m.name || m.model)).filter((x) => typeof x === "string" && x.trim()).map((x) => x.trim()))].sort((x, y) => x.localeCompare(y));
    }
    async function readSSE(r, onChunk) {
      if (!r.body || !r.body.getReader) {
        const j = await r.json();
        return j;
      }
      const rd = r.body.getReader();
      const dec = new TextDecoder();
      let buf = "", acc = "", raw = "";
      for (; ; ) {
        const { done, value } = await rd.read();
        if (done) break;
        const piece = dec.decode(value, { stream: true });
        raw += piece;
        buf += piece;
        const lines = buf.split("\n");
        buf = lines.pop();
        for (const ln of lines) {
          const L = ln.trim();
          if (!L.startsWith("data:")) continue;
          const d = L.slice(5).trim();
          if (!d || d === "[DONE]") continue;
          try {
            const j = JSON.parse(d);
            const c0 = j.choices && j.choices[0];
            const t = c0 && (c0.delta && c0.delta.content || c0.text) || j.delta && j.delta.text || "";
            if (t) {
              acc += t;
              if (onChunk) try {
                onChunk(acc);
              } catch (e) {
              }
            }
          } catch (e) {
          }
        }
      }
      if (!acc && raw.trim().startsWith("{")) {
        try {
          return JSON.parse(raw);
        } catch (e) {
        }
      }
      return { choices: [{ message: { content: acc } }] };
    }
    async function gen(system, user, onChunk, maxO) {
      return withTimeout(genInner(system, user, onChunk, maxO), 18e4);
    }
    async function genInner(system, user, onChunk, maxO) {
      const a = S.api;
      const max = maxO || Number(a.max) || 600;
      if (typeof W.__xpMock === "function") return cleanAI(await W.__xpMock(system, user));
      if (a.mode === "custom") {
        if (!a.url || !a.model) throw new Error("自定义 API 还没填好（地址和模型）");
        const msgs = [{ role: "system", content: system }, { role: "user", content: user }];
        const pickOut = (j) => cleanAI(j && j.choices && j.choices[0] && (j.choices[0].message && j.choices[0].message.content || j.choices[0].text) || j && j.content);
        if (!a.viaST) {
          try {
            const r = await fetch(apiBase(a.url) + "/chat/completions", { method: "POST", headers: Object.assign({ "Content-Type": "application/json" }, a.key ? { Authorization: "Bearer " + a.key } : {}), body: JSON.stringify({ model: a.model, temperature: Number(a.temp), max_tokens: max, stream: !!(a.stream && onChunk), messages: msgs }) });
            if (r.ok) {
              const out3 = pickOut(a.stream && onChunk ? await readSSE(r, onChunk) : await r.json());
              if (out3) return out3;
              throw new Error("API 没有返回内容");
            }
            if (r.status !== 0 && r.status < 500 && r.status !== 403) {
              let m = "";
              try {
                m = (await r.text()).slice(0, 100);
              } catch (e) {
              }
              throw new Error("API 返回 " + r.status + (m ? "：" + m : ""));
            }
          } catch (e) {
            if (/API 返回 4|没有返回内容/.test(e.message || "")) throw e;
          }
        }
        const c0 = ctx();
        const hd = c0.getRequestHeaders ? c0.getRequestHeaders() : { "Content-Type": "application/json" };
        const r2 = await fetch(stURL("api/backends/chat-completions/generate"), { method: "POST", headers: hd, body: JSON.stringify({ chat_completion_source: "custom", custom_url: apiBase(a.url), custom_include_headers: a.key ? "Authorization: Bearer " + a.key : "", model: a.model, messages: msgs, max_tokens: max, temperature: Number(a.temp), stream: !!(a.stream && onChunk) }) });
        if (!r2.ok) {
          let m = "";
          try {
            m = (await r2.text()).slice(0, 100);
          } catch (e) {
          }
          throw new Error("接口连不上（酒馆转发也失败 " + r2.status + (m ? "：" + m : "") + "）");
        }
        const j2 = a.stream && onChunk ? await readSSE(r2, onChunk) : await r2.json();
        if (j2 && j2.error) throw new Error("接口报错：" + String(j2.error && j2.error.message || j2.error).slice(0, 100));
        const out2 = pickOut(j2);
        if (!out2) throw new Error("API 没有返回内容");
        return out2;
      }
      const c = ctx();
      if (a.mode === "profile") {
        const svc = c.ConnectionManagerRequestService;
        if (!a.profile) throw new Error("还没选连接配置");
        if (!svc || typeof svc.sendRequest !== "function") throw new Error("这个酒馆版本不支持连接配置，换成酒馆主 API 或自定义 API");
        const res = await quietly(() => svc.sendRequest(a.profile, [{ role: "system", content: system }, { role: "user", content: user }], max, { stream: false, extractData: true, includePreset: false, includeInstruct: false }));
        const out2 = cleanAI(typeof res === "string" ? res : res && (res.content || res.choices && res.choices[0] && res.choices[0].message && res.choices[0].message.content));
        if (!out2) throw new Error("连接配置没有返回内容");
        return out2;
      }
      let out = "";
      if (typeof c.generateRaw === "function") out = cleanAI(await quietly(() => c.generateRaw.length === 0 ? c.generateRaw({ prompt: user, systemPrompt: system, responseLength: max, trimNames: false }) : c.generateRaw(user, null, false, false, system, max)));
      else if (typeof c.generateQuietPrompt === "function") {
        const q = system + "\n\n" + user;
        out = cleanAI(await quietly(() => c.generateQuietPrompt.length === 0 ? c.generateQuietPrompt({ quietPrompt: q, responseLength: max, removeReasoning: true, skipWIAN: true }) : c.generateQuietPrompt(q, false, true)));
      } else throw new Error("这个酒馆不支持后台生成，去设置里换成自定义 API");
      if (!out) throw new Error("酒馆主 API 没有返回内容（确认酒馆已经连上 API）");
      return out;
    }
    const fullCache = {}, fullMiss = {};
    async function fullChar(av, strict) {
      if (fullCache[av]) return fullCache[av];
      if (!strict && fullMiss[av] && Date.now() - fullMiss[av] < 3e4) return charOf(av);
      const T = strict ? 15e3 : 1500, T2 = strict ? 15e3 : 2500;
      const c = ctx();
      let ch = charOf(av);
      if (!ch) return null;
      try {
        if (ch.shallow && typeof c.unshallowCharacter === "function") {
          const i = (c.characters || []).indexOf(ch);
          if (i >= 0) await soft(c.unshallowCharacter(i), T, null);
          ch = charOf(av) || ch;
        }
      } catch (e) {
      }
      let best = ch;
      try {
        const hd = typeof c.getRequestHeaders === "function" ? c.getRequestHeaders() : { "Content-Type": "application/json" };
        const r = await soft(fetch(stURL("api/characters/get"), { method: "POST", headers: hd, body: JSON.stringify({ avatar_url: av }) }), T2, null);
        if (r && r.ok) {
          const full = await r.json();
          if (full && typeof full === "object") {
            const len = (x) => cardParts(x).reduce((t, p) => t + p[1].length, 0);
            if (len(full) >= len(ch)) best = full;
          }
        }
      } catch (e) {
      }
      if (cardParts(best).length) fullCache[av] = best;
      else fullMiss[av] = Date.now();
      return best;
    }
    async function systemFor(av) {
      const c = await fullChar(av, true) || charOf(av) || {};
      const k = sub(av) || {};
      const me = await myPersona(k.persona);
      const call = k.call || me.name;
      const cp = cardParts(c);
      if (!cp.length && charOf(av) && charOf(av).shallow) throw new Error("还没读到「" + (c.name || "角色") + "」的角色卡，网络慢，点重试");
      const parts = ["你是「".concat(c.name || "", "」。先读你自己的角色卡，弄清楚你是谁：你的身份、性格、经历、说话方式、和对方的关系，全部以角色卡为准。")];
      if (cp.length) parts.push("【你的角色卡｜你就是这个人】\n" + cp.map((x) => x[1]).join("\n\n"));
      parts.push("【现在的场景】你在一款叫 bubble 的私信 App 里给订阅你的人发私信，对方在你这里的称呼是「".concat(call, "」。今天是你们订阅的第 ").concat(dayN(k), " 天。"));
      parts.push("【贴合人设｜最高优先级】每一句都必须是角色卡里的你会说的话：身份、性格、口吻、用词、和对方的关系都不能偏离，不能 OOC，不能变成别的人。");
      if (me.desc) parts.push("【对方的人设（".concat(me.name, "）】\n") + me.desc);
      const wb = k.wb || {};
      if (wb.book) {
        const b = await loadBook(wb.book);
        const es = entryList(b).filter((e) => !e.disable && (wb.uids == null || wb.uids.includes(e.uid)));
        let t = es.map((e) => e.content).join("\n\n");
        if (t.length > 8e3) t = t.slice(0, 8e3) + "…";
        if (t) parts.push("【世界书】\n" + t);
      }
      const list0 = S.msgs[av] || [];
      const last0 = list0[list0.length - 1];
      parts.push("【现在的时间】".concat(nowText(), "（手机时间）。") + (last0 ? "上一条私信是".concat(agoText(Date.now() - last0.ts)).concat(last0.r === "u" ? " " + call + " 发的" : "你发的", "。") : "") + "说话要符合现在的时间（深夜、早上、吃饭时间等），隔了很久就自然地提一下。");
      if (!k.memOff && k.mem && k.mem.length) parts.push("【你记得的事（之前私信里聊过的，要记住，不要说错）】\n" + k.mem.map((x) => "- " + x).join("\n"));
      const l = k.lang || "中文";
      if (l !== "中文" && !k.zhOnly) parts.push(S.bi ? "【语言｜最高优先级】你的母语是".concat(langName(l), "：每条消息用").concat(langName(l), "写，并在同一行末尾加「|||」再写这一条的简体中文翻译（格式：原文|||中文翻译）。") : "【语言】你的母语是".concat(langName(l), "，消息用").concat(langName(l), "写。"));
      parts.push("【线上私信｜最高优先级】这是手机 App 里的线上私信聊天，只输出要发的消息。严禁输出状态栏、内心独白、心理活动、时间、地点、[xxx|xxx] 这类格式、任何标签或代码块；人设、世界书里要求的状态栏和格式在这里一律不用。");
      parts.push("【规则】像真人在手机上发私信：口语、简短、自然，会叫对方「".concat(call, "」。可以连着发几条，每条单独一行。不要旁白、动作描写、心理描写，不要加引号和名字前缀，只输出消息本身。") + (k.media !== false ? "偶尔（不是每次）可以单独一行发「[表情包]表情描述」发一个表情包，或单独一行发「[自拍]照片里是什么」发一张自拍；这两种都必须单独占一行，不要写在文字中间。" : ""));
      let out = parts.join("\n\n").replace(/\{\{char\}\}/gi, c.name || "").replace(/\{\{user\}\}/gi, me.name);
      try {
        const cx = ctx();
        if (typeof cx.substituteParams === "function") out = cx.substituteParams(out, me.name, c.name);
      } catch (e) {
      }
      return out;
    }
    async function fillTr(list) {
      const miss = list.filter((m) => m.r === "c" && !m.tr && !isZh(m.t));
      if (!miss.length) return;
      try {
        const t = await gen("你是翻译。把每一条外语逐条翻成自然的简体中文，条数和顺序不变，每条一行，不要编号，不要解释。", miss.map((m) => m.t.replace(/\n+/g, " / ")).join("\n"));
        const rows = String(t || "").replace(/<think>[\s\S]*?<\/think>/gi, "").split(/\n+/).map((x) => x.trim().replace(/^\d+[.、)]\s*/, "")).filter(Boolean);
        miss.forEach((m, i) => {
          if (rows[i]) m.tr = rows[i];
        });
        save();
      } catch (e) {
      }
    }
    const I = (p, w, sw2) => '<svg viewBox="0 0 24 24" width="'.concat(w || 24, '" height="').concat(w || 24, '" fill="none" stroke="currentColor" stroke-width="').concat(sw2 || 1.7, '" stroke-linecap="round" stroke-linejoin="round">').concat(p, "</svg>");
    const IC = {
      cam: '<path d="M4 8.5h3l1.6-2.3h6.8L17 8.5h3v10H4z"/><circle cx="12" cy="13.3" r="3.3"/>',
      back: '<path d="M15 4.5L7.5 12 15 19.5"/>',
      search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20.5 20.5"/>',
      dots: '<circle cx="12" cy="5.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="12" cy="18.5" r="1.1" fill="currentColor" stroke="none"/>',
      smile: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r=".9" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r=".9" fill="currentColor" stroke="none"/><path d="M8 14c1 1.6 2.4 2.4 4 2.4s3-.8 4-2.4"/>',
      plane: '<path d="M21 3.5L2.8 10.6l7 3 3 7z"/><path d="M21 3.5L9.8 13.6"/>',
      x: '<path d="M5 5l14 14M19 5L5 19"/>',
      gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      chev: '<path d="M9 5l7 7-7 7"/>',
      check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
      tr: '<path d="M4.5 9.5A7.8 7.8 0 0 1 18 6.2"/><path d="M18.6 3v3.6H15"/><path d="M19.5 14.5A7.8 7.8 0 0 1 6 17.8"/><path d="M5.4 21v-3.6H9"/><path d="M9.5 15l2.5-6.5 2.5 6.5M10.4 13h3.2"/>',
      bubble: '<circle cx="12" cy="12" r="8"/><circle cx="9" cy="9" r="1.6"/>'
    };
    const heart = '<svg class="xp-heart" viewBox="0 0 24 24" width="22" height="22"><defs><linearGradient id="xpH" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--x-h1)"/><stop offset="1" stop-color="var(--x-h2)"/></linearGradient></defs><path d="M12 20.5s-8-5-8-10.6A4.4 4.4 0 0 1 12 7.3a4.4 4.4 0 0 1 8 2.6C20 15.5 12 20.5 12 20.5z" fill="url(#xpH)"/></svg>';
    let root = null, stack = [], lastS = null, hist = false;
    let tapSent = null;
    D.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && root && root.classList.contains("on")) {
        e.stopPropagation();
        pop();
      }
    }, true);
    W.addEventListener("popstate", () => {
      if (!hist || !root || !root.classList.contains("on")) return;
      hist = false;
      const sh = root.querySelector(".xp-sheet");
      if (sh) sh.remove();
      else if (stack.length > 1) {
        stack.pop();
        render();
      } else {
        root.classList.remove("on");
        return;
      }
      try {
        history.pushState({ xp: 1 }, "");
        hist = true;
      } catch (e) {
      }
    });
    let navAt = 0;
    const navOk = () => {
      const n = Date.now();
      if (n - navAt < 280) return false;
      navAt = n;
      return true;
    };
    const push = (v, p) => {
      stack.push(Object.assign({ v }, p || {}));
      render();
    };
    const pop = () => {
      if (!navOk()) return;
      if (stack.length > 1) {
        stack.pop();
        render();
      } else closeApp();
    };
    const top = () => stack[stack.length - 1];
    const hm = (ts) => {
      const d = new Date(ts);
      return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    };
    const dayLabel = (ts) => {
      const d = new Date(ts);
      return d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日 星期" + "日一二三四五六"[d.getDay()];
    };
    const listTime = (ts) => {
      const d = new Date(ts), n = /* @__PURE__ */ new Date();
      if (d.toDateString() === n.toDateString()) return hm(ts);
      return d.getMonth() + 1 + "." + d.getDate();
    };
    const ring = (av, size) => '<span class="xp-ring" style="width:'.concat(size, "px;height:").concat(size, 'px"><i style="background-image:url(\'').concat(charAvatar(av), "')\"></i></span>");
    const nav = (title, right) => '<div class="xp-nav"><button type="button" class="xp-nb" data-act="back">'.concat(I(IC.back), '</button><div class="xp-nt">').concat(title, "</div>").concat(right || '<span class="xp-nb"></span>', "</div>");
    async function render() {
      ensureRoot();
      root.classList.toggle("xp-night", !!S.night);
      root.classList.toggle("xp-purple", S.theme === "purple");
      const box = root.querySelector(".xp-app");
      const s = top();
      let html = "";
      let failed = false;
      try {
        html = await Promise.race([(V[s.v] || V.home)(s), new Promise((_, rej) => setTimeout(() => rej(new Error("读取太久了，点左上角返回再试一次")), 8e3))]);
      } catch (e) {
        failed = true;
        html = nav("出错了") + '<div class="xp-body"><div class="xp-empty">'.concat(esc(e.message || e), "</div></div>");
      }
      if (top() !== s) return;
      const isNav = s !== lastS;
      lastS = s;
      const old = box.querySelector(".xp-scroll");
      if (!isNav && old && s.v !== "chat") s.y = old.scrollTop;
      box.innerHTML = '<div class="xp-scr xp-v-'.concat(s.v).concat(isNav ? " xp-anim" : "", '">').concat(html, "</div>");
      const sc = box.querySelector(".xp-scroll");
      if (sc && s.v === "chat") sc.scrollTop = sc.scrollHeight;
      else if (sc && s.y) sc.scrollTop = s.y;
      if (A[s.v] && !failed) {
        try {
          A[s.v](box.firstElementChild, s);
        } catch (e) {
          setTimeout(() => toast("界面出错：" + (e && e.message || e)), 0);
        }
      }
    }
    const V = {}, A = {};
    const TABI = {
      friends: ['<circle cx="12" cy="7.6" r="4.1"/><path d="M3.6 20.4c0-3.9 3.8-6.4 8.4-6.4s8.4 2.5 8.4 6.4z"/>', '<circle cx="12" cy="7.6" r="4.1" fill="currentColor"/><path d="M3.6 20.4c0-3.9 3.8-6.4 8.4-6.4s8.4 2.5 8.4 6.4z" fill="currentColor"/><path d="M10.2 17.6h3.6" stroke="#fff" stroke-width="1.6"/>'],
      chats: ['<path d="M5.2 4.2h13.6a2.6 2.6 0 0 1 2.6 2.6v8.6a2.6 2.6 0 0 1-2.6 2.6H9.6L4.8 21.4V18H5.2a2.6 2.6 0 0 1-2.6-2.6V6.8a2.6 2.6 0 0 1 2.6-2.6z"/>', '<path d="M5.2 4.2h13.6a2.6 2.6 0 0 1 2.6 2.6v8.6a2.6 2.6 0 0 1-2.6 2.6H9.6L4.8 21.4V18H5.2a2.6 2.6 0 0 1-2.6-2.6V6.8a2.6 2.6 0 0 1 2.6-2.6z" fill="currentColor"/><circle cx="9.4" cy="11" r="1.05" fill="#fff" stroke="none"/><circle cx="14.6" cy="11" r="1.05" fill="#fff" stroke="none"/>'],
      more: ['<circle cx="12" cy="7.2" r="1.5"/><circle cx="12" cy="16.8" r="1.5"/>', '<circle cx="12" cy="7.2" r="1.6" fill="currentColor"/><circle cx="12" cy="16.8" r="1.6" fill="currentColor"/>']
    };
    const IC2 = { store: '<path d="M4 9.5V19a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9.5"/><path d="M3 9.5L4.6 4h14.8L21 9.5z"/><path d="M8 4v5.5M12 4v5.5M16 4v5.5"/><path d="M3 9.5h18"/><path d="M7 15h3"/>', trash: '<path d="M4.5 6.5h15"/><path d="M9.5 6.5V4.2h5v2.3"/><path d="M6.2 6.5l.9 13.3h9.8l.9-13.3"/><path d="M10 10.5v6M14 10.5v6"/>', hex: '<path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z"/><circle cx="12" cy="12" r="2.9"/>', up: '<path d="M6 15l6-6 6 6"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 20.5c0-3.8 3.6-6.2 8-6.2s8 2.4 8 6.2z"/>', horn: '<path d="M4 9.5h3.5L17 5v14l-9.5-4.5H4z"/><path d="M7.5 14.5V19h3"/>', faq: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.2 1-1.2 1.9v.5"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/>', level: '<path d="M7.2 4.5A5 5 0 0 1 16 7a4.5 4.5 0 0 1 2.5 8.2V19a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1V9a4.5 4.5 0 0 1 2.7-4.5z"/><path d="M9.5 10v5h4"/>', house: '<path d="M3.8 10.5L12 3.8l8.2 6.7V20H3.8z"/><path d="M10 11.5v5M14 11.5v5M10 14h4"/>' };
    const myAv = (me) => S.me.avatar || (me.id ? personaAvatar(me.id) : "");
    const status = (c) => {
      const d = cdata(c);
      const t = String(d.creator_notes || c.creatorcomment || "").trim().split(/\n/)[0] || (Array.isArray(d.tags) && d.tags.length ? d.tags.join(" · ") : "");
      return t.replace(/<[^>]+>/g, "").slice(0, 60);
    };
    const plain = (av, size) => '<span class="xp-av" style="width:'.concat(size, "px;height:").concat(size, "px;background-image:url('").concat(charAvatar(av), "')\"></span>");
    V.home = async (s) => {
      const tab = s.tab || (S.subs.length ? "chats" : "friends");
      s.tab = tab;
      let head = "", body = "";
      const qbar = s.qOn ? '<div class="xp-qbar"><input type="search" data-q="1" placeholder="搜索" value="'.concat(esc(s.q || ""), '"><button type="button" data-act="qx">取消</button></div>') : "";
      if (tab === "friends") {
        const me = await myPersona();
        const q = (s.q || "").toLowerCase();
        const all = chars().filter((c) => !q || String(c.name).toLowerCase().includes(q));
        const mine = all.filter((c) => sub(c.avatar)), rec = all.filter((c) => !sub(c.avatar));
        const row = (c) => '<button type="button" class="xp-fr2" data-pf="'.concat(esc(c.avatar), '">').concat(plain(c.avatar, 52), "<b>").concat(esc(sub(c.avatar) ? nameOf(c.avatar) : c.name), "</b><em>").concat(esc(status(c)), "</em></button>");
        head = '<div class="xp-th"><h1>FRIENDS</h1><span><button type="button" class="xp-nb" data-act="q">'.concat(I(IC.search, 26, 1.5), '</button><button type="button" class="xp-nb" data-act="store">').concat(I(IC2.store, 26, 1.4), '</button><button type="button" class="xp-nb xp-close" data-act="close">').concat(I(IC.x, 26, 1.4), "</button></span></div>").concat(qbar);
        body = '<div class="xp-lab">我的资料</div><button type="button" class="xp-meRow" data-act="mine"><span class="xp-av" style="width:64px;height:64px'.concat(myAv(me) ? ";background-image:url('".concat(myAv(me), "')") : "", '"></span><b>').concat(esc(me.name), '</b></button><div class="xp-hr"></div>\n        ').concat(mine.length ? '<button type="button" class="xp-lab tg" data-fold="f">好友 '.concat(mine.length, '<span class="').concat(s.ff ? "dn" : "", '">').concat(I(IC2.up, 20, 1.4), "</span></button>").concat(s.ff ? "" : mine.map(row).join("")) : "", '\n        <button type="button" class="xp-lab tg" data-fold="r">推荐好友 ').concat(rec.length, '<span class="').concat(s.fr ? "dn" : "", '">').concat(I(IC2.up, 20, 1.4), "</span></button>").concat(s.fr ? "" : rec.map(row).join(""));
      } else if (tab === "chats") {
        const list = S.subs.slice().sort((a, b) => (b.t || 0) - (a.t || 0)).filter((k) => !s.q || nameOf(k.id).toLowerCase().includes(s.q.toLowerCase()));
        head = '<div class="xp-th"><h1>CHATS</h1><span><button type="button" class="xp-nb" data-act="q">'.concat(I(IC.search, 26, 1.5), '</button><button type="button" class="xp-nb').concat(s.del ? " on" : "", '" data-act="del">').concat(I(IC2.trash, 26, 1.4), '</button><button type="button" class="xp-nb xp-close" data-act="close">').concat(I(IC.x, 26, 1.4), "</button></span></div>").concat(qbar);
        body = list.length ? list.map((k) => {
          const m = (S.msgs[k.id] || []).slice(-1)[0];
          return '<button type="button" class="xp-cr" data-chat="'.concat(esc(k.id), '">').concat(ring(k.id, 58), '<span class="xp-rm"><span class="xp-rt"><b>').concat(esc(nameOf(k.id)), '</b></span><span class="xp-rs">').concat(m ? esc(m.t) : "", '</span></span><span class="xp-rr">').concat(s.del ? '<i class="xp-delb" data-unsub="'.concat(esc(k.id), '">删除</i>') : "<em>".concat(m ? listTime(m.ts) : "", "</em>").concat(k.unread ? '<i class="xp-dot">'.concat(k.unread, "</i>") : ""), "</span></button>");
        }).join("") : '<div class="xp-none"><p>请添加bubble好友</p><button type="button" data-act="store">去商城</button></div>';
      } else {
        const me = await myPersona();
        head = '<div class="xp-th"><h1>MORE</h1><span><button type="button" class="xp-nb" data-act="set">'.concat(I(IC2.hex, 28, 1.4), '</button><button type="button" class="xp-nb xp-close" data-act="close">').concat(I(IC.x, 26, 1.4), "</button></span></div>");
        const it = (k, ic, t, dot) => '<button type="button" class="xp-mi" data-mi="'.concat(k, '">').concat(I(ic, 30, 1.3), "<b>").concat(t, "</b>").concat(dot ? '<i class="xp-bd"></i>' : "").concat(I(IC.chev, 22, 1.5), "</button>");
        body = '<div class="xp-meBig"><span class="xp-av" data-act="meav" style="width:172px;height:172px'.concat(myAv(me) ? ";background-image:url('".concat(myAv(me), "')") : "", '"></span><b>').concat(esc(me.name), "</b>").concat(S.me.email ? "<em>".concat(esc(S.me.email), "</em>") : "", '</div><div class="xp-hr"></div>\n        ').concat(it("mine", IC2.user, "My bubble")).concat(it("store", IC2.store, "STORE")).concat(it("notice", IC2.horn, "Notice", !S.seenNotice)).concat(it("faq", IC2.faq, "FAQ")).concat(it("level", IC2.level, "bubble Level")).concat(it("house", IC2.house, "bubble HOUSE"));
      }
      const tb = (k) => '<button type="button" class="xp-tb'.concat(k === tab ? " on" : "", '" data-tab="').concat(k, '">').concat(I(TABI[k][k === tab ? 1 : 0], 30, 1.4)).concat(k === "more" && !S.seenNotice ? '<i class="xp-bd"></i>' : "", "</button>");
      return '<div class="xp-sky"></div>'.concat(head, '<div class="xp-body xp-scroll xp-tabbody">').concat(body, '</div><div class="xp-tabs">').concat(tb("friends")).concat(tb("chats")).concat(tb("more"), "</div>");
    };
    A.home = (el, s) => {
      const q = el.querySelector("[data-q]");
      if (q) {
        if (s.qFocus) {
          q.focus();
          q.setSelectionRange(q.value.length, q.value.length);
          s.qFocus = false;
        }
        q.addEventListener("input", () => {
          s.q = q.value;
          clearTimeout(q._t);
          q._t = setTimeout(() => {
            s.qFocus = true;
            render();
          }, 300);
        });
      }
      el.addEventListener("click", (e) => {
        const t = e.target;
        const a = t.closest("[data-act]");
        const av = a && a.dataset.act;
        if (av === "close") {
          closeApp();
          return;
        }
        const tb = t.closest("[data-tab]");
        if (tb) {
          if (tb.dataset.tab !== s.tab) {
            s.tab = tb.dataset.tab;
            s.q = "";
            s.qOn = false;
            s.del = false;
            s.y = 0;
            render();
          }
          return;
        }
        if (av === "q") {
          s.qOn = true;
          s.qFocus = true;
          render();
          return;
        }
        if (av === "qx") {
          s.qOn = false;
          s.q = "";
          render();
          return;
        }
        if (av === "del") {
          s.del = !s.del;
          render();
          return;
        }
        if (av === "store") {
          push("store");
          return;
        }
        if (av === "set") {
          push("settings");
          return;
        }
        if (av === "mine") {
          push("meEdit");
          return;
        }
        if (av === "meav") {
          push("meEdit");
          return;
        }
        const un = t.closest("[data-unsub]");
        if (un) {
          const id = un.dataset.unsub;
          sheet([{ t: "删除和 " + nameOf(id) + " 的聊天室", red: true, f: () => {
            S.subs = S.subs.filter((x) => x.id !== id);
            delete S.msgs[id];
            save();
            render();
          } }]);
          return;
        }
        const fd = t.closest("[data-fold]");
        if (fd) {
          const k = fd.dataset.fold === "f" ? "ff" : "fr";
          s[k] = !s[k];
          render();
          return;
        }
        const pf = t.closest("[data-pf]");
        if (pf) {
          push("profile", { id: pf.dataset.pf });
          return;
        }
        const mi = t.closest("[data-mi]");
        if (mi) {
          const k = mi.dataset.mi;
          if (k === "house") push("settings");
          else push(k === "mine" ? "mybub" : k);
          return;
        }
        const c = t.closest("[data-chat]");
        if (c) push("chat", { id: c.dataset.chat });
      });
    };
    V.profile = (s) => {
      const c = charOf(s.id) || {};
      const d = cdata(c);
      const tag = Array.isArray(d.tags) && d.tags.slice(0, 2).join(" · ") || d.creator || "";
      const k = sub(s.id);
      return '<div class="xp-pfbg"'.concat(k && k.bg ? " style=\"background-image:url('".concat(k.bg, "')\"") : "", '></div><button type="button" class="xp-pfx" data-act="back">').concat(I(IC.x, 34, 1.3), '</button><div class="xp-pfc">').concat(plain(s.id, 128), '<div class="xp-pfn"><span class="xp-badge">ARTIST</span><b>').concat(esc(k ? nameOf(s.id) : c.name || ""), "</b></div>").concat(tag ? '<span class="xp-pft">'.concat(esc(tag), "</span>") : "", '</div><button type="button" class="xp-pfb" data-act="add">').concat(k ? "进入聊天室" : "添加bubble好友", "</button>");
    };
    A.profile = (el, s) => el.addEventListener("click", (e) => {
      const a = e.target.closest("[data-act]");
      if (!a) return;
      if (a.dataset.act === "back") {
        pop();
        return;
      }
      if (!sub(s.id)) subscribe(s.id);
      stack.pop();
      push("chat", { id: s.id });
    });
    V.meEdit = async () => {
      const me = await myPersona();
      const ps = await personas();
      return nav("我的资料") + '<div class="xp-body xp-scroll"><div class="xp-meBig sm"><button type="button" data-act="av"><span class="xp-av" style="width:110px;height:110px'.concat(myAv(me) ? ";background-image:url('".concat(myAv(me), "')") : "", '"></span></button><em>点头像换图片</em></div>\n      <div class="xp-gl">用哪个用户角色</div><div class="xp-card"><div class="xp-fr"><select data-persona="1">').concat(ps.map((p) => '<option value="'.concat(esc(p.id), '"').concat(p.id === me.id ? " selected" : "", ">").concat(esc(p.name), "</option>")).join("") || "<option>".concat(esc(me.name), "</option>"), '</select></div></div>\n      <div class="xp-gl">名字下面那一行</div><div class="xp-card"><div class="xp-fr"><input data-email="1" value="').concat(esc(S.me.email || ""), '" placeholder="空着就不显示"><button type="button" class="xp-clr" data-act="ex">').concat(I(IC.x, 13, 2), "</button></div></div>\n      ").concat(S.me.avatar ? '<div class="xp-card" style="margin-top:18px"><button type="button" class="xp-cell red" data-act="avx"><span>用回用户角色的头像</span></button></div>' : "", "</div>");
    };
    A.meEdit = (el) => {
      onq(el, "[data-persona]", "change", (e) => {
        S.me.persona = e.target.value;
        save();
        render();
      });
      const em = el.querySelector("[data-email]");
      em.addEventListener("input", () => {
        S.me.email = em.value;
        save();
      });
      el.addEventListener("click", (e) => {
        const a = e.target.closest("[data-act]");
        const k = a && a.dataset.act;
        if (k === "back") pop();
        else if (k === "av") pickImage((u) => {
          S.me.avatar = u;
          save();
          render();
        });
        else if (k === "avx") {
          S.me.avatar = "";
          save();
          render();
        } else if (k === "ex") {
          S.me.email = "";
          em.value = "";
          save();
        }
      });
    };
    const subHd = (title, right, x) => '<div class="xp-sh">'.concat(x ? "" : '<button type="button" class="xp-nb" data-act="back">'.concat(I(IC.back, 28, 1.4), "</button>"), "<h2").concat(x ? ' class="nx"' : "", ">").concat(title, '</h2><span class="xp-shr">').concat(right || "", "</span></div>");
    const xBtn = '<button type="button" class="xp-nb" data-act="close">'.concat(I(IC.x, 28, 1.3), "</button>");
    const lvOf = (k) => {
      const d = dayN(k);
      return d >= 1e3 ? 7 : d >= 500 ? 6 : d >= 300 ? 5 : d >= 200 ? 4 : d >= 100 ? 3 : d >= 50 ? 2 : 1;
    };
    const LVN = [0, 1, 50, 100, 200, 300, 500, 1e3];
    V.mybub = () => subHd("MY bubble", '<button type="button" class="xp-nb" data-act="store">'.concat(I(IC2.store, 26, 1.4), "</button>")) + '<div class="xp-body xp-scroll">'.concat(S.subs.length ? S.subs.map((k) => '<button type="button" class="xp-cr" data-chat="'.concat(esc(k.id), '">').concat(ring(k.id, 58), '<span class="xp-rm"><span class="xp-rt"><span class="xp-badge">ARTIST</span><b>').concat(esc(nameOf(k.id)), '</b></span><span class="xp-rs">订阅中 · D+').concat(dayN(k), "</span></span>").concat(I(IC.chev, 20, 1.5), "</button>")).join("") : '<div class="xp-none2"><p>请在商城购买bubble。</p><button type="button" class="xp-op" data-act="store">转到商城</button></div>', "</div>");
    V.level = () => subHd("bubble Level", '<button type="button" class="xp-nb" data-act="info">'.concat(I('<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r=".9" fill="currentColor" stroke="none"/>', 28, 1.4), "</button>")) + '<div class="xp-body xp-scroll">'.concat(S.subs.length ? S.subs.map((k) => {
      const lv = lvOf(k), d = dayN(k);
      const lo = LVN[lv], hi = LVN[lv + 1] || lo;
      const pct = hi > lo ? Math.min(100, Math.round((d - lo) / (hi - lo) * 100)) : 100;
      return '<div class="xp-lvr">'.concat(ring(k.id, 54), '<div class="xp-lvm"><div class="xp-rt"><b>').concat(esc(nameOf(k.id)), '</b><em class="xp-lvb">Lv.').concat(lv, '</em></div><div class="xp-bar"><i style="width:').concat(pct, '%"></i></div><span class="xp-rs">D+').concat(d).concat(hi > lo ? " · 再过 ".concat(hi - d, " 天升到 Lv.").concat(lv + 1) : " · 最高等级", "</span></div></div>");
    }).join("") : '<div class="xp-none2"><p>订阅 bubble 后<br>即可查看我的 bubble Level</p></div>', "</div>");
    V.store = () => {
      const list = chars();
      return subHd("bubble", xBtn) + '<div class="xp-body xp-scroll"><div class="xp-sg">'.concat(list.map((c) => '<button type="button" class="xp-sc" data-buy="'.concat(esc(c.avatar), '"><span style="background-image:url(\'').concat(charAvatar(c.avatar), "')\"></span><b>").concat(esc(c.name), "</b><em>").concat(sub(c.avatar) ? "订阅中" : "US$0.00 / Month", "</em></button>")).join("") || '<div class="xp-none2"><p>酒馆里还没有角色卡</p></div>', "</div></div>");
    };
    V.buy = (s) => {
      const c = charOf(s.id) || {};
      const d = cdata(c);
      const k = sub(s.id);
      const txt = String(d.creator_notes || d.description || c.description || "").replace(/<[^>]+>/g, "").replace(/\{\{char\}\}/gi, c.name || "").replace(/\{\{user\}\}/gi, "你").trim();
      const short = txt.length > 110 && !s.more;
      return subHd("bubble", xBtn) + '<div class="xp-body xp-scroll xp-buyb"><div class="xp-hero" style="background-image:url(\''.concat(stURL("characters/" + encodeURIComponent(s.id)), "'),url('").concat(charAvatar(s.id), '\')"></div><div class="xp-dk"><h3>').concat(esc(c.name || ""), '</h3><div class="xp-dkl"></div>').concat(txt ? "<p>".concat(nl(short ? txt.slice(0, 110) + "…" : txt), "</p>") : "", '<h4>ARTIST阵容</h4><p class="w">').concat(esc(c.name || ""), '</p><div class="xp-tk"><b>1 Tickets</b><span><strong>US$0.00</strong><em>/ Month</em></span></div><div class="xp-dkl"></div>').concat(txt.length > 110 ? '<button type="button" class="xp-more" data-act="more">'.concat(s.more ? "收起" : "更多", "</button>") : "", '</div></div><button type="button" class="xp-buybtn" data-act="buy">').concat(k ? "进入聊天室" : "购买使用券", "</button>");
    };
    V.notice = () => {
      S.seenNotice = true;
      save();
      return subHd("公告", xBtn, true) + '<div class="xp-body xp-scroll">'.concat([["星泡 1.6.6", "照捡手机的做法重做点击：触摸不再被酒馆的手势吃掉，点击没到会自动补一次；加载出错时魔法棒里的「星泡」会弹出原因。"], ["星泡 1.6.5", "角色先读完自己的角色卡再说话（读不到就不乱回），更贴合人设；聊天室 ⋮ 里点「已读取」能看到读到的人设原文；每个按钮都做了防错，所有页面的按钮逐个测过。"], ["星泡 1.6.4", "线上私信不再输出状态栏、独白、[xxx|xxx]、标签；页面读取全部加了超时，返回和 ⋮ 不会再点不动。"], ["星泡 1.6.3", "适配 TT 酒馆和各种部署（酒馆装在子路径也能用）；FRIENDS / CHATS / MORE 右上角加了 × 直接退出；按钮点一下就响应，不会连点两次跳两层。"], ["星泡 1.6.2", "人设只读酒馆里角色的人设（描述），不再把开场白、示例对话、内置世界书混进来；世界书在「世界书」里单独选。"], ["星泡 1.6.1", "再修打不开：样式直接写进插件（扩展样式没加载也能显示）；悬浮按钮改成点按打开；有的手机存储不响应时不再卡住；打开出错会直接弹出原因。"], ["星泡 1.6.0", "主动发消息（你不在时 TA 自己发，顶上弹通知）；记忆（自动整理，可增删）；同步回酒馆（酒馆里 TA 知道私信聊了什么）；时间感知；表情包（捡手机同一套 45 张）和发照片，TA 也会发表情包和自拍；长按引用回复、编辑、重新生成。都在聊天室 ⋮ 里开关。"], ["星泡 1.5.1", "修复部分手机（小米本地部署）点不动：星泡界面放到最上层，不会再被别的美化或酒馆面板挡住；悬浮按钮兼容旧内核；界面出错会直接提示原因。"], ["星泡 1.5.0", "聊天室 ⋮ 里：字体大小、气泡大小两个滑条；「根据酒馆聊天生成聊天记录」，读酒馆里和 TA 的聊天，生成这段时间的私信。"], ["星泡 1.4.4", "修好了角色卡显示为空：酒馆开着懒加载角色时，会向酒馆要整张角色卡再读。"], ["星泡 1.4.3", "适配小米手机本地部署的酒馆：兼容旧浏览器内核（老版本 WebView 不认的写法都换掉了，间距、方块图、超时都有兜底）。"], ["星泡 1.4.2", "角色卡改成整张读取，不再分栏显示。"], ["星泡 1.4.1", "气泡颜色：聊天室 ⋮ 里对方的气泡和我的气泡分开选，内置 15 种（白、深灰、黑、蓝、天蓝、深蓝、粉、樱花、紫、薰衣草、薄荷、奶黄、奶茶、酒红、半透明），翻译颜色跟着气泡变。"], ["星泡 1.4.0", "角色读取酒馆里整张角色卡；人设直接用酒馆的用户面具，设置里选默认，每个聊天室也能单独选；API 加了流式 / 非流式开关和温度。"], ["星泡 1.3.1", "自定义 API 手机直连被拦时，自动走酒馆后端转发；聊天室 ⋮ 里可以选气泡颜色（蓝、白、粉、黑）；报错框和底部按钮不再跑出屏幕。"], ["星泡 1.3.0", "修好了不回消息：生成方式改成和捡手机一样。API 连接可选酒馆主 API、酒馆连接配置或自定义 API，带测试连接；发完消息 TA 自动回；打开时自动加上当前聊天的角色卡，默认用它绑定的世界书全部条目，可以自己勾。设置页重做。"], ["星泡 1.2.0", "新增 MY bubble、bubble Level、商城详情页、公告页；气泡旁边的 A 按钮可以单独翻译一条消息。"], ["星泡 1.1.0", "按真实界面重做：FRIENDS / CHATS / MORE 三个页面、好友资料页、聊天室双语翻译、蓝色和紫色两种主题色。"]].map((x) => '<div class="xp-art"><b>'.concat(x[0], "</b><p>").concat(x[1], "</p></div>")).join(""), "</div>");
    };
    V.faq = () => subHd("FAQ") + '<div class="xp-body xp-scroll">'.concat([["怎么加好友？", "FRIENDS 里点一个角色，再点底部的「添加bubble好友」；或者在商城里点「购买使用券」。都不用花钱。"], ["TA 怎么开始说话？", "在聊天室里，输入框空着点发送，TA 就会给你发消息。你先发了也一样，发完再点一下发送。"], ["双语翻译怎么开？", "默认就开着。外国角色会自动用母语发消息，每条下面虚线后面是中文。没有翻译的消息，点气泡旁边的 A 就能翻译。TA 的母语在聊天室右上角 ⋮ 里改。"], ["bubble Level 怎么升？", "按订阅天数：50 天 Lv.2，100 天 Lv.3，200 天 Lv.4，300 天 Lv.5，500 天 Lv.6，1000 天 Lv.7。订阅日期在聊天室 ⋮ 里可以改。"], ["能换聊天室背景吗？", "聊天室右上角 ⋮ → 聊天室背景。"]].map((x) => '<div class="xp-art"><b>'.concat(x[0], "</b><p>").concat(x[1], "</p></div>")).join(""), "</div>");
    const toHome = () => {
      while (stack.length > 1) stack.pop();
      render();
    };
    ["mybub", "level", "store", "buy", "notice", "faq"].forEach((v) => {
      A[v] = (el, s) => el.addEventListener("click", (e) => {
        const t = e.target;
        const a = t.closest("[data-act]");
        const k = a && a.dataset.act;
        if (k === "back") {
          pop();
          return;
        }
        if (k === "close") {
          if (v === "buy") {
            stack.pop();
            if (top().v === "store") stack.pop();
            render();
          } else pop();
          return;
        }
        if (k === "store") {
          push("store");
          return;
        }
        if (k === "info") {
          push("faq");
          return;
        }
        if (k === "more") {
          s.more = !s.more;
          render();
          return;
        }
        if (k === "buy") {
          if (!sub(s.id)) subscribe(s.id);
          toHome();
          push("chat", { id: s.id });
          return;
        }
        const b = t.closest("[data-buy]");
        if (b) {
          push("buy", { id: b.dataset.buy });
          return;
        }
        const c = t.closest("[data-chat]");
        if (c) push("chat", { id: c.dataset.chat });
      });
    });
    const bodyHTML = (m) => m.k === "stk" ? '<div class="xp-stk" style="'.concat(stkStyle(m.n != null ? m.n : hash(m.desc || "x")), '"></div>') : m.k === "img" ? m.src ? '<img class="xp-pic" src="'.concat(esc(m.src), '" alt="">') : '<div class="xp-ph">'.concat(I(IC.cam, 26, 1.4), "<span>").concat(esc(m.desc || "照片"), "</span></div>") : '<div class="xp-bt">'.concat(nl(m.t), "</div>");
    const qHTML = (m, id) => m.q ? '<div class="xp-qt"><b>'.concat(esc(m.q.r === "u" ? "我" : nameOf(id)), "</b>").concat(esc(m.q.t), "</div>") : "";
    V.chat = (s) => {
      const k = sub(s.id) || subscribe(s.id);
      k.unread = 0;
      save();
      const list = S.msgs[s.id] || [];
      const q = (s.find || "").trim();
      let html = "", lastDay = "", prev = null;
      list.forEach((m, i) => {
        if (q && !(m.t + " " + (m.tr || "")).includes(q)) return;
        const dl = dayLabel(m.ts);
        if (dl !== lastDay) {
          html += '<div class="xp-day"><span>'.concat(dl, "</span></div>");
          lastDay = dl;
          prev = null;
        }
        const showTr = m.tr && (m.trVis != null ? m.trVis : !k.trOff);
        if (m.r === "c") html += '<div class="xp-m them head" data-m="'.concat(i, '"><div class="xp-who">').concat(ring(s.id, 50), '<span class="xp-badge">ARTIST</span><b>').concat(esc(nameOf(s.id)), '</b></div><div class="xp-line"><div class="xp-b').concat(m.k ? " k-" + m.k : "", '">').concat(qHTML(m, s.id)).concat(bodyHTML(m)).concat(showTr ? '<div class="xp-btr">'.concat(nl(m.tr), "</div>") : m.trWait ? '<div class="xp-btr wait">翻译中…</div>' : "", '</div><span class="xp-side">').concat(!showTr && !m.trWait && (m.tr || !isZh(m.t)) ? '<button type="button" class="xp-ab" data-tr="'.concat(i, '">').concat(I('<circle cx="12" cy="12" r="9.2"/><path d="M8.6 15.6L12 7.6l3.4 8M9.8 13h4.4"/>', 24, 1.2), "</button>") : "", "<em>").concat(hm(m.ts), "</em></span></div></div>");
        else html += '<div class="xp-m me" data-m="'.concat(i, '"><div class="xp-line"><em>').concat(hm(m.ts), '</em><div class="xp-b').concat(m.k ? " k-" + m.k : "", '">').concat(qHTML(m, s.id)).concat(bodyHTML(m), "</div></div></div>");
        prev = m;
      });
      if (s.typing) html += '<div class="xp-m them head"><div class="xp-who">'.concat(ring(s.id, 50), '<span class="xp-badge">ARTIST</span><b>').concat(esc(nameOf(s.id)), '</b></div><div class="xp-line"><div class="xp-b typing"><i></i><i></i><i></i></div></div></div>');
      if (s.err) html += '<div class="xp-err"><span>'.concat(esc(s.err), '</span><button type="button" data-act="retry">重试</button></div>');
      const d = dayN(k);
      return '<div class="xp-chatbg"'.concat(k.bg ? " style=\"background-image:url('".concat(k.bg, "')\"") : "", '></div>\n      <div class="xp-chd"><div class="xp-chd-r"><button type="button" class="xp-nb" data-act="back">').concat(I(IC.back), '</button><div class="xp-ct">').concat(esc(nameOf(s.id)), '</div><button type="button" class="xp-nb" data-act="find">').concat(I(IC.search), '</button><button type="button" class="xp-nb" data-act="more">').concat(I(IC.dots), "</button></div>\n        ").concat(s.finding ? '<div class="xp-find"><input type="search" placeholder="搜索聊天内容" value="'.concat(esc(s.find || ""), '" data-find="1"><button type="button" data-act="findx">取消</button></div>') : '<div class="xp-dd"><span class="xp-wm">bubble</span>'.concat(heart, "<b>+ ").concat(d, "</b></div>"), '</div>\n      <div class="xp-msgs xp-scroll" style="').concat(bubVars(k), ";--fs:").concat(k.fs || 15.5, "px;--bs:").concat(k.bs || 1, '">').concat(html || '<div class="xp-sys">这是和 '.concat(esc(nameOf(s.id)), " 的 bubble 聊天室。输入框空着点发送，ARTIST 就会给你发消息。</div>"), "</div>\n      ").concat(s.quote ? '<div class="xp-qbar"><span><b>引用 '.concat(esc(s.quote.r === "u" ? "我" : nameOf(s.id)), "</b>").concat(esc(s.quote.t), '</span><button type="button" data-act="qx">').concat(I(IC.x, 14, 2), "</button></div>") : "", '\n      <div class="xp-in"><div class="xp-field"><textarea rows="1" data-in="1"></textarea><button type="button" class="xp-emo" data-act="emo">').concat(I(IC.smile, 26, 1.5), '</button></div><button type="button" class="xp-send" data-act="send" aria-label="发送">').concat(I(IC.plane, 28, 1.4), "</button></div>\n      ").concat(s.stk ? '<div class="xp-stkp"><div class="xp-stkh"><button type="button" data-act="photo">'.concat(I(IC.cam, 20, 1.5), '<span>照片</span></button></div><div class="xp-stkg xp-scroll2">').concat(Array.from({ length: STK_N }, (_, i) => '<button type="button" class="xp-stki" data-stk="'.concat(i, '" style="').concat(stkStyle(i), '"></button>')).join(""), "</div></div>") : "");
    };
    A.chat = (el, s) => {
      const ta = el.querySelector("[data-in]");
      const fit = () => {
        ta.style.height = "auto";
        ta.style.height = Math.min(110, ta.scrollHeight) + "px";
        (el.querySelector(".xp-send") || D.createElement("i")).classList.toggle("has", !!ta.value.trim());
      };
      if (s.draft) ta.value = s.draft;
      ta.addEventListener("input", () => {
        s.draft = ta.value;
        fit();
        if (ta.value) clearTimeout(s.autoT);
      });
      fit();
      const fd = el.querySelector("[data-find]");
      if (fd) {
        fd.focus();
        fd.addEventListener("input", () => {
          s.find = fd.value;
          clearTimeout(fd._t);
          fd._t = setTimeout(() => render(), 250);
        });
      }
      el.addEventListener("click", (e) => {
        const t = e.target;
        const a = t.closest("[data-act]");
        const av = a && a.dataset.act;
        const k = sub(s.id);
        const list = S.msgs[s.id] = S.msgs[s.id] || [];
        if (av === "back") {
          pop();
          return;
        }
        if (av === "find") {
          s.finding = true;
          render();
          return;
        }
        if (av === "findx") {
          s.finding = false;
          s.find = "";
          render();
          return;
        }
        if (av === "more") {
          push("room", { id: s.id });
          return;
        }
        const after = () => {
          k.t = Date.now();
          s.err = "";
          s.quote = null;
          save();
          render();
          syncST();
          if (S.auto !== false) {
            clearTimeout(s.autoT);
            s.autoT = setTimeout(() => {
              if (top() === s) reply(s);
            }, 1800);
          }
        };
        if (av === "emo") {
          s.stk = !s.stk;
          render();
          return;
        }
        if (av === "qx") {
          s.quote = null;
          render();
          return;
        }
        if (av === "photo") {
          pickImage((u) => {
            list.push({ r: "u", k: "img", src: u, desc: "", t: "[照片]", ts: Date.now(), q: s.quote || void 0 });
            s.stk = false;
            after();
          });
          return;
        }
        const sk = t.closest("[data-stk]");
        if (sk) {
          const n = +sk.dataset.stk;
          list.push({ r: "u", k: "stk", n, desc: "", t: "[表情包]", ts: Date.now(), q: s.quote || void 0 });
          after();
          return;
        }
        if (av === "send") {
          const v = ta.value.trim();
          if (v) {
            list.push({ r: "u", t: v, ts: Date.now(), q: s.quote || void 0 });
            s.draft = "";
            s.stk = false;
            after();
          } else {
            clearTimeout(s.autoT);
            reply(s);
          }
          return;
        }
        if (av === "retry") {
          s.err = "";
          reply(s);
          return;
        }
        const tb = t.closest("[data-tr]");
        if (tb) {
          const m = list[+tb.dataset.tr];
          if (m.tr) {
            m.trVis = true;
            save();
            render();
          } else {
            m.trWait = true;
            render();
            fillTr([m]).then(() => {
              m.trWait = false;
              m.trVis = true;
              save();
              render();
            });
          }
          return;
        }
        const b = t.closest(".xp-b");
        const mm = b && t.closest("[data-m]");
        if (mm && !b.classList.contains("typing")) {
          const i = +mm.dataset.m, m = list[i];
          const copy = m.k ? { t: "引用", f: () => {
            s.quote = { r: m.r, t: msgPlain(m).slice(0, 40) };
            render();
          } } : { t: "复制", f: () => {
            try {
              navigator.clipboard.writeText(m.t);
              toast("已复制");
            } catch (x) {
            }
          } };
          const quote = { t: "引用", f: () => {
            s.quote = { r: m.r, t: msgPlain(m).replace(/\s+/g, " ").slice(0, 40) };
            render();
            const x = root.querySelector("[data-in]");
            if (x) x.focus();
          } };
          if (m.r === "u") sheet([quote].concat(m.k ? [] : [copy, { t: "编辑后重发", f: () => {
            list.splice(i, 1);
            s.draft = m.t;
            save();
            render();
          } }], [{ t: "撤回", red: true, f: () => {
            list.splice(i, 1);
            save();
            render();
            syncST();
          } }]));
          else sheet([quote].concat(m.k ? [] : [copy, { t: "编辑", f: () => editDlg("编辑消息", m.t + (m.tr ? "|||" + m.tr : ""), (v) => {
            const j = v.indexOf("|||");
            m.t = (j >= 0 ? v.slice(0, j) : v).trim();
            if (j >= 0) m.tr = v.slice(j + 3).trim();
            save();
            render();
            syncST();
          }) }], !isZh(m.t) || m.tr ? [{ t: m.tr && (m.trVis != null ? m.trVis : !k.trOff) ? "收起翻译" : "显示翻译", f: () => {
            const vis = m.tr && (m.trVis != null ? m.trVis : !k.trOff);
            if (!m.tr) {
              m.trWait = true;
              render();
              fillTr([m]).then(() => {
                m.trWait = false;
                m.trVis = true;
                save();
                render();
              });
            } else {
              m.trVis = !vis;
              save();
              render();
            }
          } }] : [], [{ t: "重新生成", f: () => {
            let j = list.length;
            while (j > 0 && list[j - 1].r === "c") j--;
            list.splice(j);
            save();
            reply(s);
          } }, { t: "删除", red: true, f: () => {
            list.splice(i, 1);
            save();
            render();
          } }]));
        }
      });
    };
    let busy = false;
    async function stChatOf(av) {
      const c = ctx();
      const ch = await fullChar(av) || charOf(av) || {};
      let msgs = null;
      try {
        const cur = c.characters && c.characters[c.characterId];
        if (cur && cur.avatar === av && Array.isArray(c.chat) && c.chat.length) msgs = c.chat;
      } catch (e) {
      }
      if (!msgs) {
        const base = charOf(av) || ch;
        const file = String(base.chat || ch.chat || "").replace(/\.jsonl$/, "");
        if (file) {
          try {
            const hd = c.getRequestHeaders ? c.getRequestHeaders() : { "Content-Type": "application/json" };
            const r = await fetch(stURL("api/chats/get"), { method: "POST", headers: hd, body: JSON.stringify({ ch_name: base.name, file_name: file, avatar_url: av }) });
            if (r.ok) {
              const j = await r.json();
              if (Array.isArray(j)) msgs = j.filter((m) => m && typeof m.mes === "string");
            }
          } catch (e) {
          }
        }
      }
      return (msgs || []).filter((m) => m && !m.is_system && typeof m.mes === "string" && m.mes.trim());
    }
    async function genFromST(s) {
      if (busy) return;
      const id = s.id;
      const k = sub(id);
      const c = charOf(id) || {};
      const st = await stChatOf(id);
      if (!st.length) {
        toast("酒馆里还没有和 " + nameOf(id) + " 的聊天");
        return;
      }
      busy = true;
      toast("正在根据酒馆聊天生成…");
      try {
        const me = await myPersona(k.persona);
        const call = k.call || me.name;
        const bi = biOn(id);
        let story = st.slice(-40).map((m) => (m.is_user ? me.name : m.name || c.name) + "：" + m.mes.replace(/<think>[\s\S]*?<\/think>/gi, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()).join("\n");
        if (story.length > 12e3) story = story.slice(-12e3);
        const sys = (await systemFor(id)).replace(/【规则】[\s\S]*$/, "") + "\n\n【任务】根据酒馆里你们之间发生过的事，写出这段时间你在这个私信 App 里和「".concat(call, "」的聊天记录。只写私信，不写旁白和动作。");
        const user = "【酒馆里的故事（按时间）】\n" + story + "\n\n按时间顺序写 12 到 24 条私信，内容要贴着上面发生过的事。每条一行，开头写「C：」表示你发的，「U：」表示 ".concat(call, " 发的。") + (bi ? "你发的外语消息后面加 ||| 再写中文翻译，例如 C：원문|||中文。" : "") + "只输出聊天记录。";
        const text = await gen(sys, user, null, Math.max(1500, Number(S.api.max) || 600));
        const rows = [];
        scrub(text).split(/\n+/).forEach((raw) => {
          const m = raw.trim().match(/^(C|U|我|你|TA)\s*[:：]\s*(.+)$/i);
          if (!m) return;
          const who = /^(U|我)$/i.test(m[1]) ? "u" : "c";
          let o = m[2].trim(), tr = "";
          const i = o.indexOf("|||");
          if (i >= 0) {
            tr = o.slice(i + 3).trim();
            o = o.slice(0, i).trim();
          }
          if (!bi || who === "u") tr = "";
          if (o) rows.push({ r: who, t: o, tr });
        });
        if (!rows.length) {
          toast("没生成出聊天记录，再试一次");
          return;
        }
        const list = S.msgs[id] = S.msgs[id] || [];
        const end = (list[0] ? list[0].ts : Date.now()) - 10 * 6e4;
        let ts = end - rows.length * 3 * 6e4;
        const add = rows.map((r, i) => {
          ts += (i && rows[i - 1].r !== r.r ? 4 : 1) * 6e4 + Math.floor(Math.random() * 9e4);
          return Object.assign({ ts: Math.min(ts, end) }, r);
        });
        S.msgs[id] = add.concat(list);
        k.t = Math.max(k.t || 0, (S.msgs[id].slice(-1)[0] || {}).ts || 0);
        save();
        if (bi) {
          const miss = add.filter((m) => m.r === "c" && !m.tr && !isZh(m.t));
          if (miss.length) await fillTr(miss);
          save();
        }
        toast("已生成 " + add.length + " 条聊天记录");
        stack = stack.filter((x) => x.v !== "room");
        render();
      } catch (e) {
        toast(e.message || "生成失败");
      } finally {
        busy = false;
      }
    }
    async function reply(s) {
      if (busy) return;
      busy = true;
      const id = s.id;
      s.typing = true;
      render();
      try {
        const c = charOf(id);
        const bi = biOn(id);
        const me0 = await myPersona((sub(id) || {}).persona);
        const call0 = (sub(id) || {}).call || me0.name;
        const live = (acc) => {
          const n = root && root.querySelector(".xp-b.typing");
          if (!n || top() !== s) return;
          const vis = scrub(acc.replace(/<think>[\s\S]*?(<\/think>|$)/gi, "")).split("\n").map((x) => x.split("|||")[0].trim()).filter(Boolean).join("\n");
          if (!vis) return;
          n.classList.add("live");
          n.textContent = vis;
          const sc = root.querySelector(".xp-msgs");
          if (sc) sc.scrollTop = sc.scrollHeight;
        };
        const text = await gen(await systemFor(id), historyFor(id, call0), live);
        const parts = splitReply(scrub(text), c && c.name, bi);
        const list = S.msgs[id] = S.msgs[id] || [];
        if (!parts.length) toast("TA 没有发消息");
        let bannered = false;
        for (let i = 0; i < parts.length; i++) {
          list.push(Object.assign({ r: "c", tr: "", ts: Date.now() }, parts[i]));
          sub(id).t = Date.now();
          save();
          if (top() === s && root && root.style.display !== "none") {
            s.typing = i < parts.length - 1;
            await render();
            await sleep(550);
          } else {
            sub(id).unread = (sub(id).unread || 0) + 1;
            if (!bannered) {
              bannered = true;
              banner(id, parts[i].k === "stk" ? "[表情包]" : parts[i].k === "img" ? "[照片]" : parts[i].t);
            }
          }
        }
        if (bi) {
          const tail = list.slice(-parts.length).filter((m) => !m.k && !m.tr && !isZh(m.t));
          if (tail.length) {
            tail.forEach((m) => m.trWait = true);
            if (top() === s) render();
            await fillTr(tail);
            tail.forEach((m) => m.trWait = false);
          }
        }
      } catch (e) {
        s.err = e.message || "生成失败";
      }
      s.typing = false;
      busy = false;
      planPro(id);
      save();
      syncST();
      if (top() === s) render();
      autoMem(id);
    }
    async function autoMem(id, force) {
      const k = sub(id);
      if (!k || k.memOff && !force) return;
      const list = S.msgs[id] || [];
      if (!force && list.length - (k.memAt || 0) < 30) return;
      if (memBusy) return;
      memBusy = true;
      try {
        const me = await myPersona(k.persona);
        const call = k.call || me.name;
        const nm = nameOf(id);
        const t = await gen("你帮角色整理私信记忆。只输出要长期记住的事实，每条一行，简短，不要编号，最多 10 条：对方的喜好、经历、约定、重要的事、你们之间发生的事。和已有记忆重复的合并成一条。", "【已有记忆】\n" + ((k.mem || []).join("\n") || "（无）") + "\n\n【最近的私信】\n" + list.slice(-60).map((m) => (m.r === "u" ? call : nm) + "：" + msgPlain(m) + (m.tr ? "（" + m.tr + "）" : "")).join("\n"), null, 800);
        const rows = String(t || "").replace(/<think>[\s\S]*?<\/think>/gi, "").split(/\n+/).map((x) => x.trim().replace(/^[-*•\d.、)\s]+/, "")).filter((x) => x && x.length < 120);
        if (rows.length) {
          k.mem = rows.slice(0, 10);
          k.memAt = list.length;
          save();
          if (force) toast("记忆已整理");
        }
      } catch (e) {
        if (force) toast(e.message || "整理失败");
      } finally {
        memBusy = false;
      }
    }
    let memBusy = false;
    const PRO_F = { 少: 180, 中: 90, 多: 40 };
    async function proTick() {
      if (busy) return;
      const h = (/* @__PURE__ */ new Date()).getHours();
      if (h >= 2 && h < 7) return;
      for (const k of S.subs) {
        if (!k.pro) continue;
        if (!k.proNext) {
          planPro(k.id);
          save();
          continue;
        }
        if (Date.now() < k.proNext) continue;
        const t = top();
        const s = t && t.v === "chat" && t.id === k.id && root && root.style.display !== "none" ? t : { v: "bg", id: k.id };
        if (s.v === "chat" && (s.draft || "").trim()) {
          planPro(k.id);
          continue;
        }
        await reply(s);
        return;
      }
    }
    const BUBS = [["白色", "#FFFFFF", "#1E1E1E", "", "#E6E6E6"], ["深灰", "#5A5A5A", "#FFFFFF", "#CFE6FF", "rgba(255,255,255,.25)"], ["黑色", "#1C1C1E", "#FFFFFF", "#9CCBFF", "rgba(255,255,255,.2)"], ["蓝色", "#4A90E2", "#FFFFFF", "#E3F0FF", "rgba(255,255,255,.35)"], ["天蓝", "#D6EBFB", "#1E3A55", "#2D7FC9", "rgba(45,127,201,.3)"], ["深蓝", "#24365C", "#FFFFFF", "#A9C8FF", "rgba(255,255,255,.22)"], ["粉色", "#F5B8CC", "#3A2230", "#B0306A", "rgba(176,48,106,.3)"], ["樱花", "#FDE7EE", "#4A2A36", "#D2497D", "rgba(210,73,125,.28)"], ["紫色", "#8E5CF0", "#FFFFFF", "#EBDDFF", "rgba(255,255,255,.35)"], ["薰衣草", "#ECE3FB", "#3A2A55", "#8A5CE0", "rgba(138,92,224,.3)"], ["薄荷", "#DDF3E8", "#1F4433", "#2E9466", "rgba(46,148,102,.3)"], ["奶黄", "#FFF3CF", "#4A3B12", "#B5851A", "rgba(181,133,26,.3)"], ["奶茶", "#EADCCB", "#3E2F22", "#9A6A3C", "rgba(154,106,60,.3)"], ["酒红", "#7A1F35", "#FFFFFF", "#FFC9D6", "rgba(255,255,255,.25)"], ["半透明", "rgba(255,255,255,.62)", "#1E1E1E", "", "rgba(0,0,0,.12)"]];
    const bubVars = (k) => {
      const v = [];
      const T = BUBS.find((b) => b[0] === k.tb), M = BUBS.find((b) => b[0] === k.mb) || { blue: BUBS[3], white: BUBS[0], pink: BUBS[6], black: BUBS[2] }[k.bub];
      if (T) v.push("--tb:".concat(T[1]), "--tt:".concat(T[2]), "--tl:".concat(T[4]), T[3] ? "--ttr:".concat(T[3]) : "");
      if (M) v.push("--mb:".concat(M[1]), "--mt:".concat(M[2]));
      return v.filter(Boolean).join(";");
    };
    const bubPick = (key, cur) => '<div class="xp-sws">'.concat([["", "默认"]].concat(BUBS.map((b) => [b[0], b[0], b[1], b[2]])).map((x) => '<button type="button" class="'.concat((cur || "") === x[0] ? "on" : "", '" data-bp="').concat(key, '" data-v="').concat(esc(x[0]), '"><i style="background:').concat(x[2] || (key === "tb" ? "#FFFFFF" : "#5A5A5A"), ";color:").concat(x[3] || (key === "tb" ? "#1E1E1E" : "#fff"), '">Aa</i><em>').concat(x[1], "</em></button>")).join(""), "</div>");
    V.room = async (s) => {
      const k = sub(s.id);
      const all = Promise.all([fullChar(s.id), worldNames(), myPersona(k.persona), personas()]);
      let got = await soft(all, 800, null);
      if (!got) {
        all.then(() => {
          if (top() === s) render();
        });
        got = [null, wnCache || [], { id: "", name: ctx().name1 || "我", desc: "" }, []];
      }
      const [fc, names, me, pss] = got;
      const c = fc || charOf(s.id) || {};
      const wb = k.wb || (k.wb = { book: boundBook(c), uids: null });
      let book = null;
      if (wb.book) {
        const bp = loadBook(wb.book);
        book = await soft(bp, 800, null);
        if (!book) bp.then((b) => {
          if (b && top() === s) render();
        });
      }
      const es = entryList(book);
      const sinceV = new Date(k.since);
      const sv = sinceV.getFullYear() + "-" + String(sinceV.getMonth() + 1).padStart(2, "0") + "-" + String(sinceV.getDate()).padStart(2, "0");
      const field = (key, label, val, ph) => '<label class="xp-li"><span class="xp-lt"><b>'.concat(label, '</b></span><input data-k="').concat(key, '" value="').concat(esc(val), '" placeholder="').concat(esc(ph), '"><button type="button" class="xp-clr" data-clr="').concat(key, '">').concat(I(IC.x, 12, 2), "</button></label>");
      const chk = (on, label, act, sub2) => '<div class="xp-li"><span class="xp-lt"><b>'.concat(label, "</b>").concat(sub2 ? "<em>".concat(sub2, "</em>") : "", "</span>").concat(sw(act, on).replace("data-sw", "data-act"), "</div>");
      return subHd("聊天室设置") + '<div class="xp-body xp-scroll xp-set">\n      <div class="xp-hello sm">'.concat(ring(s.id, 72), "<b>").concat(esc(c.name || ""), "</b><p>D+").concat(dayN(k), '</p></div>\n      <div class="xp-st">角色人设</div>\n      ').concat((() => {
        const n = cardParts(c).reduce((t, x) => t + x[1].length, 0);
        return '<div class="xp-li"'.concat(n ? ' data-act="viewcard"' : "", '><span class="xp-lt"><b>').concat(n ? "已读取酒馆里的角色人设" : "这个角色没有写人设", "</b><em>").concat(esc(c.name || ""), "</em></span>").concat(n ? '<span class="xp-cnt">'.concat(n, " 字</span>") : "", "</div>");
      })(), '\n      <div class="xp-st">我的人设（酒馆用户面具）</div>\n      <label class="xp-li"><span class="xp-lt"><b>这个聊天室用</b><em>').concat(esc(me.desc ? me.desc.replace(/\s+/g, " ").slice(0, 30) : "这个面具没有写人设"), '</em></span><select data-persona="1"><option value="">跟随全局</option>').concat(pss.map((p) => '<option value="'.concat(esc(p.id), '"').concat(p.id === k.persona ? " selected" : "", ">").concat(esc(p.name), "</option>")).join(""), '</select></label>\n      <div class="xp-st">资料</div>\n      ').concat(field("remark", "备注名", k.remark, c.name || "")).concat(field("call", "TA 叫你", k.call, me.name), '\n      <label class="xp-li"><span class="xp-lt"><b>订阅日期</b><em>决定 + 天数</em></span><input type="date" data-since="1" value="').concat(sv, '"></label>\n      <div class="xp-st">聊天记录</div>\n      <button type="button" class="xp-li" data-act="fromst"><span class="xp-lt"><b>根据酒馆聊天生成聊天记录</b><em>读酒馆里和 TA 的聊天，生成这段时间的私信</em></span>').concat(I(IC.chev, 18, 1.5), '</button>\n      <div class="xp-st">互动</div>\n      ').concat(chk(!!k.pro, "主动发消息", "pro", "你不在时 TA 自己发，顶上弹通知（酒馆开着时）"), "\n      ").concat(k.pro ? '<label class="xp-li"><span class="xp-lt"><b>频率</b></span><select data-prof="1">'.concat(["少", "中", "多"].map((x) => "<option".concat((k.proF || "中") === x ? " selected" : "", ">").concat(x, "</option>")).join(""), "</select></label>") : "", "\n      ").concat(chk(k.media !== false, "发表情包和自拍", "media", "TA 偶尔发表情包、自拍"), "\n      ").concat(chk(!!k.sync, "同步回酒馆", "sync", "在酒馆里和 TA 聊天时，TA 知道你们私信聊了什么"), '\n      <div class="xp-st">记忆</div>\n      ').concat(chk(!k.memOff, "自动记忆", "memoff", "每多 30 条私信整理一次，TA 记住重要的事"), "\n      ").concat((k.mem || []).map((x, i) => '<div class="xp-li"><span class="xp-lt"><em class="xp-mem">'.concat(esc(x), '</em></span><button type="button" class="xp-clr" data-memx="').concat(i, '">').concat(I(IC.x, 12, 2), "</button></div>")).join(""), '\n      <div class="xp-li thin"><button type="button" class="xp-lk" data-act="memadd">添加一条</button><button type="button" class="xp-lk" data-act="memnow">现在整理一次</button></div>\n      <div class="xp-st">大小</div>\n      <div class="xp-li sl"><span class="xp-lt"><b>字体大小</b></span><input type="range" min="12" max="20" step="0.5" value="').concat(k.fs || 15.5, '" data-rs="fs"><em>').concat(k.fs || 15.5, '</em></div>\n      <div class="xp-li sl"><span class="xp-lt"><b>气泡大小</b></span><input type="range" min="0.6" max="1.6" step="0.05" value="').concat(k.bs || 1, '" data-rs="bs"><em>').concat(k.bs || 1, '</em></div>\n      <div class="xp-st">对方的气泡</div>').concat(bubPick("tb", k.tb), '\n      <div class="xp-st">我的气泡</div>').concat(bubPick("mb", k.mb || (k.bub ? { blue: "蓝色", white: "白色", pink: "粉色", black: "黑色" }[k.bub] : "")), '\n      <div class="xp-st">语言</div>\n      <label class="xp-li"><span class="xp-lt"><b>TA 的母语</b></span><select data-lang="1">').concat(LANGS.concat(LANGS.includes(k.lang) ? [] : [k.lang]).map((l) => '<option value="'.concat(esc(l), '"').concat(l === k.lang ? " selected" : "", ">").concat(esc(l === "中文" ? "中文" : langName(l) + " · " + l), "</option>")).join(""), "</select></label>\n      ").concat(k.lang !== "中文" ? chk(k.zhOnly, "让 TA 说中文", "zh") + chk(!k.trOff, "默认显示翻译", "troff") : "", '\n      <div class="xp-st">世界书</div>\n      <label class="xp-li"><span class="xp-lt"><b>用哪本</b></span><select data-book="1"><option value="">不用世界书</option>').concat(names.map((n) => '<option value="'.concat(esc(n), '"').concat(n === wb.book ? " selected" : "", ">").concat(esc(n)).concat(n === boundBook(c) ? "（绑定）" : "", "</option>")).join(""), "</select></label>\n      ").concat(wb.book ? '<div class="xp-li thin"><span class="xp-lt"><em>'.concat(wb.uids == null ? "默认用全部条目，点一条就能取消" : "已选 " + wb.uids.length + " / " + es.length + " 条", '</em></span><button type="button" class="xp-lk" data-act="all">全选</button><button type="button" class="xp-lk" data-act="none">清空</button></div>').concat(es.map((e) => {
        const on = wb.uids == null || wb.uids.includes(e.uid);
        return '<button type="button" class="xp-li" data-uid="'.concat(e.uid, '"><span class="xp-lt"><b>').concat(esc(entryName(e)), "</b><em>").concat(esc(String(e.content || "").replace(/\s+/g, " ").slice(0, 40)), '</em></span><span class="xp-cb').concat(on ? " on" : "", '">').concat(I(IC.check, 14, 2.2), "</span></button>");
      }).join("") || '<p class="xp-tip">这本世界书没有条目</p>') : "", '\n      <div class="xp-st">背景</div>\n      <button type="button" class="xp-li" data-act="bg"><span class="xp-lt"><b>聊天室背景</b></span>').concat(k.bg ? '<i class="xp-thumb" style="background-image:url(\''.concat(k.bg, "')\"></i>") : I(IC.chev, 18, 1.5), "</button>\n      ").concat(k.bg ? '<button type="button" class="xp-li" data-act="bgx"><span class="xp-lt"><b>恢复默认背景</b></span></button>' : "", '\n      <button type="button" class="xp-quit" data-act="clear">清空聊天记录</button><button type="button" class="xp-quit" data-act="unsub">删除好友</button></div>');
    };
    A.room = (el, s) => {
      const k = sub(s.id);
      const keep = () => {
        const sc = el.querySelector(".xp-scroll");
        if (sc) s.y = sc.scrollTop;
      };
      el.querySelectorAll("[data-k]").forEach((inp) => inp.addEventListener("input", () => {
        k[inp.dataset.k] = inp.value;
        save();
      }));
      onq(el, "[data-since]", "change", (e) => {
        const v = e.target.value;
        if (v) {
          const [y, m, d] = v.split("-").map(Number);
          k.since = new Date(y, m - 1, d).getTime();
          save();
          keep();
          render();
        }
      });
      onq(el, "[data-lang]", "change", (e) => {
        k.lang = e.target.value;
        save();
        keep();
        render();
      });
      onq(el, "[data-book]", "change", (e) => {
        k.wb = { book: e.target.value, uids: null };
        save();
        keep();
        render();
      });
      onq(el, "[data-persona]", "change", (e) => {
        k.persona = e.target.value;
        save();
        keep();
        render();
      });
      const pf = el.querySelector("[data-prof]");
      if (pf) pf.addEventListener("change", (e) => {
        k.proF = e.target.value;
        planPro(k.id);
        save();
      });
      el.querySelectorAll("[data-rs]").forEach((r) => r.addEventListener("input", () => {
        k[r.dataset.rs] = Number(r.value);
        r.nextElementSibling.textContent = r.value;
        save();
      }));
      el.addEventListener("click", async (e) => {
        const t = e.target;
        const a = t.closest("[data-act]");
        const av = a && a.dataset.act;
        if (av === "back") {
          pop();
          return;
        }
        const cl = t.closest("[data-clr]");
        if (cl) {
          k[cl.dataset.clr] = "";
          save();
          {
            const f = el.querySelector('[data-k="'.concat(cl.dataset.clr, '"]'));
            if (f) f.value = "";
          }
          return;
        }
        const bb = t.closest("[data-bp]");
        if (bb) {
          k[bb.dataset.bp] = bb.dataset.v;
          if (bb.dataset.bp === "mb") k.bub = "";
          save();
          keep();
          render();
          return;
        }
        if (av === "fromst") {
          genFromST(s);
          return;
        }
        if (av === "viewcard") {
          fullChar(s.id).then((c) => {
            const t2 = (cardParts(c || {})[0] || [])[1] || "";
            const n = D.createElement("div");
            n.className = "xp-sheet xp-dlgw";
            n.innerHTML = '<div class="xp-dlg"><b>'.concat(esc(nameOf(s.id)), ' 的人设</b><div class="xp-cardv xp-scroll">').concat(nl(t2), '</div><div class="xp-dlgb"><button type="button" data-d="0">关闭</button></div></div>');
            root.appendChild(n);
            n.addEventListener("click", (e2) => {
              if (e2.target === n || e2.target.closest("[data-d]")) n.remove();
            });
          });
          return;
        }
        if (av === "pro") {
          k.pro = !k.pro;
          k.proNext = 0;
          if (k.pro) planPro(k.id);
          save();
          keep();
          render();
          return;
        }
        if (av === "media") {
          k.media = k.media === false;
          save();
          keep();
          render();
          return;
        }
        if (av === "sync") {
          k.sync = !k.sync;
          save();
          syncST();
          keep();
          render();
          return;
        }
        if (av === "memoff") {
          k.memOff = !k.memOff;
          save();
          keep();
          render();
          return;
        }
        if (av === "memadd") {
          editDlg("添加记忆", "", (v) => {
            (k.mem = k.mem || []).push(v);
            save();
            keep();
            render();
          });
          return;
        }
        if (av === "memnow") {
          toast("正在整理…");
          autoMem(k.id, true).then(() => {
            keep();
            if (top() === s) render();
          });
          return;
        }
        const mx = t.closest("[data-memx]");
        if (mx) {
          k.mem.splice(+mx.dataset.memx, 1);
          save();
          keep();
          render();
          return;
        }
        if (av === "zh") {
          k.zhOnly = !k.zhOnly;
          save();
          keep();
          render();
          return;
        }
        if (av === "troff") {
          k.trOff = !k.trOff;
          save();
          keep();
          render();
          return;
        }
        if (av === "bg") {
          pickImage((u2) => {
            k.bg = u2;
            save();
            keep();
            render();
          });
          return;
        }
        if (av === "bgx") {
          k.bg = "";
          save();
          keep();
          render();
          return;
        }
        if (av === "all" || av === "none") {
          const b = await loadBook(k.wb.book);
          k.wb.uids = av === "all" ? entryList(b).map((x) => x.uid) : [];
          save();
          keep();
          render();
          return;
        }
        if (av === "clear") {
          sheet([{ t: "清空和 " + nameOf(s.id) + " 的聊天记录", red: true, f: () => {
            S.msgs[s.id] = [];
            save();
            toast("已清空");
          } }]);
          return;
        }
        if (av === "unsub") {
          sheet([{ t: "取消订阅（聊天记录也会删掉）", red: true, f: () => {
            S.subs = S.subs.filter((x) => x.id !== s.id);
            delete S.msgs[s.id];
            save();
            stack = [{ v: "home" }];
            render();
          } }]);
          return;
        }
        const u = t.closest("[data-uid]");
        if (u) {
          const b = await loadBook(k.wb.book);
          if (k.wb.uids == null) k.wb.uids = entryList(b).filter((x) => !x.disable).map((x) => x.uid);
          const id = +u.dataset.uid;
          const i = k.wb.uids.indexOf(id);
          if (i >= 0) k.wb.uids.splice(i, 1);
          else k.wb.uids.push(id);
          save();
          keep();
          render();
        }
      });
    };
    const sw = (k, on) => '<button type="button" class="xp-sw'.concat(on ? " on" : "", '" data-sw="').concat(k, '"><i></i></button>');
    const radio = (grp, v, cur, label, sub2) => '<button type="button" class="xp-li" data-rd="'.concat(grp, '" data-v="').concat(esc(v), '"><span class="xp-lt"><b>').concat(label, "</b>").concat(sub2 ? "<em>".concat(sub2, "</em>") : "", "</span>").concat(String(v) === String(cur) ? '<span class="xp-ok">'.concat(I(IC.check, 22, 2), "</span>") : "", "</button>");
    V.settings = async (s) => {
      const a = S.api;
      const ps = profiles();
      const c = ctx();
      const me = await myPersona();
      const pss = await personas();
      const cur = c.onlineStatus && c.onlineStatus !== "no_connection" ? c.onlineStatus : "";
      const inp = (k, ph, type) => '<label class="xp-li"><span class="xp-lt"><b>'.concat(ph[0], '</b></span><input data-api="').concat(k, '" ').concat(type ? 'type="'.concat(type, '"') : "", ' value="').concat(esc(a[k] || ""), '" placeholder="').concat(esc(ph[1]), '" autocapitalize="off" autocomplete="off" spellcheck="false"><button type="button" class="xp-clr" data-clr="').concat(k, '">').concat(I(IC.x, 12, 2), "</button></label>");
      const sl = (k, label, min, max, step) => '<div class="xp-li sl"><span class="xp-lt"><b>'.concat(label, '</b></span><input type="range" min="').concat(min, '" max="').concat(max, '" step="').concat(step, '" value="').concat(a[k], '" data-r="').concat(k, '"><em>').concat(a[k], "</em></div>");
      return subHd("设置") + '<div class="xp-body xp-scroll xp-set">\n      <div class="xp-st">API 连接</div>\n      '.concat(radio("mode", "st", a.mode, "酒馆主 API", cur ? "现在连着：" + esc(cur) : "用酒馆插头里连着的那个"), "\n      ").concat(radio("mode", "profile", a.mode, "酒馆连接配置", ps.length ? "从酒馆保存的连接配置里选" : "酒馆里还没有保存的连接配置"), "\n      ").concat(radio("mode", "custom", a.mode, "自定义 API", "填地址、密钥和模型"), "\n      ").concat(a.mode === "profile" ? '<div class="xp-sub">'.concat(ps.map((p) => radio("profile", p.id, a.profile, esc(p.name), esc([p.api, p.model].filter(Boolean).join(" · ")))).join("") || '<p class="xp-tip">在酒馆 插头 → 连接配置 里保存一个，就会出现在这里。</p>', "</div>") : "", "\n      ").concat(a.mode === "custom" ? '<div class="xp-sub">'.concat(inp("url", ["地址", "https://…/v1"])).concat(inp("key", ["密钥", "sk-…"], "password"), '\n        <div class="xp-li"><span class="xp-lt"><b>模型</b></span>').concat((a.models || []).length ? '<select data-api="model"><option value="">选一个</option>'.concat(a.models.map((m) => "<option".concat(m === a.model ? " selected" : "", ">").concat(esc(m), "</option>")).join(""), "</select>") : '<input data-api="model" value="'.concat(esc(a.model || ""), '" placeholder="先拉取，或者直接填">'), '<button type="button" class="xp-lk" data-act="pull">').concat(s.pulling ? "拉取中…" : "拉取", "</button></div></div>") : "", '\n      <div class="xp-li"><span class="xp-lt"><b>流式输出</b><em>').concat(a.mode === "custom" ? "开着就一边生成一边显示" : "只对自定义 API 生效，酒馆主 API 按酒馆自己的设置", "</em></span>").concat(sw("stream", !!a.stream), "</div>\n      ").concat(sl("temp", "温度", 0, 2, 0.05), '\n      <button type="button" class="xp-test" data-act="test">').concat(s.testing ? "测试中…" : "测试连接", "</button>\n      ").concat(s.testMsg ? '<p class="xp-tres '.concat(s.testOk ? "ok" : "bad", '">').concat(esc(s.testMsg), "</p>") : "", '\n      <div class="xp-st">我的人设（酒馆用户面具）</div>\n      <label class="xp-li"><span class="xp-lt"><b>默认用</b><em>').concat(esc(me.desc ? me.desc.replace(/\s+/g, " ").slice(0, 30) : "这个面具没有写人设"), '</em></span><select data-gpersona="1"><option value="">跟随酒馆当前面具</option>').concat(pss.map((p) => '<option value="'.concat(esc(p.id), '"').concat(p.id === S.me.persona ? " selected" : "", ">").concat(esc(p.name), "</option>")).join(""), '</select></label>\n      <div class="xp-st">回复</div>\n      <div class="xp-li"><span class="xp-lt"><b>发完自动回复</b><em>关掉就要输入框空着再点一下发送</em></span>').concat(sw("auto", S.auto !== false), '</div>\n      <div class="xp-li"><span class="xp-lt"><b>双语翻译</b><em>外国角色原文下面带中文</em></span>').concat(sw("bi", S.bi), "</div>\n      ").concat(sl("max", "最长回复", 100, 4e3, 50)).concat(sl("ctx", "带上几条记录", 4, 100, 2), '\n      <div class="xp-st">外观</div>\n      ').concat(radio("theme", "blue", S.theme, "蓝色")).concat(radio("theme", "purple", S.theme, "紫色"), '\n      <div class="xp-li"><span class="xp-lt"><b>夜间模式</b></span>').concat(sw("night", S.night), '</div>\n      <div class="xp-li"><span class="xp-lt"><b>悬浮按钮</b><em>关掉后从魔法棒菜单打开</em></span>').concat(sw("fab", S.fab.show), '</div>\n      <button type="button" class="xp-quit" data-act="quit">退出星泡</button></div>');
    };
    A.settings = (el, s) => {
      const keep = () => {
        const sc = el.querySelector(".xp-scroll");
        if (sc) s.y = sc.scrollTop;
      };
      el.querySelectorAll("[data-api]").forEach((inp) => inp.addEventListener(inp.tagName === "SELECT" ? "change" : "input", () => {
        S.api[inp.dataset.api] = inp.value.trim();
        s.testMsg = "";
        save();
      }));
      el.querySelectorAll("[data-r]").forEach((r) => r.addEventListener("input", () => {
        S.api[r.dataset.r] = Number(r.value);
        r.nextElementSibling.textContent = r.value;
        save();
      }));
      onq(el, "[data-gpersona]", "change", (e) => {
        S.me.persona = e.target.value;
        save();
        keep();
        render();
      });
      el.addEventListener("click", async (e) => {
        const t = e.target;
        const a = t.closest("[data-act]");
        const av = a && a.dataset.act;
        if (av === "back") {
          pop();
          return;
        }
        if (av === "quit") {
          stack = [{ v: "home" }];
          closeApp();
          return;
        }
        const cl = t.closest("[data-clr]");
        if (cl) {
          e.preventDefault();
          S.api[cl.dataset.clr] = "";
          save();
          keep();
          render();
          return;
        }
        const rd = t.closest("[data-rd]");
        if (rd) {
          const g = rd.dataset.rd, v = rd.dataset.v;
          if (g === "mode") S.api.mode = v;
          else if (g === "profile") S.api.profile = v;
          else if (g === "theme") S.theme = v;
          s.testMsg = "";
          save();
          keep();
          render();
          return;
        }
        const w = t.closest("[data-sw]");
        if (w) {
          const k = w.dataset.sw;
          if (k === "auto") S.auto = S.auto === false;
          else if (k === "bi") S.bi = !S.bi;
          else if (k === "night") S.night = !S.night;
          else if (k === "stream") S.api.stream = !S.api.stream;
          else if (k === "fab") {
            S.fab.show = !S.fab.show;
            fab();
          }
          save();
          keep();
          render();
          return;
        }
        if (av === "pull") {
          if (!S.api.url) {
            toast("先填地址");
            return;
          }
          s.pulling = true;
          keep();
          render();
          try {
            S.api.models = await fetchModels(S.api.url, S.api.key);
            if (!S.api.model && S.api.models[0]) S.api.model = S.api.models[0];
            save();
            toast("拉到 " + S.api.models.length + " 个模型");
          } catch (x) {
            toast(x.message || "拉取失败");
          }
          s.pulling = false;
          render();
          return;
        }
        if (av === "test") {
          if (s.testing) return;
          s.testing = true;
          s.testMsg = "";
          keep();
          render();
          try {
            const r = await gen("你是连接测试。只回复：连接成功", "回复：连接成功");
            s.testOk = true;
            s.testMsg = "连接成功：" + r.slice(0, 40);
          } catch (x) {
            s.testOk = false;
            s.testMsg = x.message || String(x);
          }
          s.testing = false;
          render();
        }
      });
    };
    async function init() {
      ensureCSS();
      try {
        addMenu();
      } catch (e) {
      }
      const merge = (saved) => {
        if (saved && typeof saved === "object") {
          const d = DEF();
          S = Object.assign(d, saved);
          ["api", "fab", "me"].forEach((k) => S[k] = Object.assign(d[k], saved[k] || {}));
        }
        loaded = true;
      };
      const pend = DB.get("state").then((v) => {
        if (!loaded) {
          merge(v);
          fab();
          if (root && root.classList.contains("on")) render();
        }
      }, () => {
        if (!loaded) loaded = true;
      });
      await Promise.race([pend, sleep(3e3)]);
      addMenu();
      fab();
      setInterval(addMenu, 2e3);
      setInterval(() => {
        proTick().catch(() => {
        });
      }, 6e4);
      syncST();
      try {
        const c = ctx();
        if (c.eventSource && c.event_types) c.eventSource.on(c.event_types.CHAT_CHANGED, () => setTimeout(syncST, 300));
      } catch (e) {
      }
    }
    let inited = false;
    const init1 = () => {
      if (inited) return;
      inited = true;
      init().catch((e) => xpRescue(e));
    };
    if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", init1);
    else init1();
    try {
      if (W.jQuery) W.jQuery(() => {
        init1();
        addMenu();
      });
    } catch (e) {
    }
    try {
      const c = ctx();
      if (c.eventSource && c.eventTypes && c.eventTypes.APP_READY) c.eventSource.on(c.eventTypes.APP_READY, () => {
        try {
          addMenu();
        } catch (e) {
        }
      });
    } catch (e) {
    }
    W.xingPao = { _nav: (st) => {
      stack = st;
      render();
    }, open: openApp, close: closeApp, tick: (force) => {
      if (force) S.subs.forEach((k) => {
        if (k.pro) k.proNext = 1;
      });
      return proTick();
    } };
  } catch (e) {
    xpRescue(e);
  }
})();
