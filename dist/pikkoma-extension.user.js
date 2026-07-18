// ==UserScript==
// @name         ピッコマ拡張（ジャンル一覧）
// @namespace    https://greasyfork.org/users/1625091
// @version      0.1.0
// @author       terasaki-8910
// @description  ピッコマのジャンル一覧を快適にする: 媒体フィルタ・最後に見た・保存・全件ロード・外部検索・インポート/エクスポート
// @license      MIT
// @homepage     https://github.com/terasaki-8910/Piccoma_Extension
// @homepageURL  https://github.com/terasaki-8910/Piccoma_Extension
// @supportURL   https://github.com/terasaki-8910/Piccoma_Extension/issues
// @match        https://piccoma.com/web/genre/product/list/*
// @match        https://piccoma.com/web/theme/product/list/*
// @grant        GM.deleteValue
// @grant        GM.getValue
// @grant        GM.setValue
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  var n, l$1, u$2, i$1, r$1, o$1, e$1, f$2, c$1, a$1, s$1, h$1, p$1, v$1, d$1 = {}, w$1 = [], _$1 = /acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i, g = Array.isArray;
  function m$1(n2, l2) {
    for (var u2 in l2) n2[u2] = l2[u2];
    return n2;
  }
  function b(n2) {
    n2 && n2.parentNode && n2.parentNode.removeChild(n2);
  }
  function k$1(l2, u2, t2) {
    var i2, r2, o2, e2 = {};
    for (o2 in u2) "key" == o2 ? i2 = u2[o2] : "ref" == o2 ? r2 = u2[o2] : e2[o2] = u2[o2];
    if (arguments.length > 2 && (e2.children = arguments.length > 3 ? n.call(arguments, 2) : t2), "function" == typeof l2 && null != l2.defaultProps) for (o2 in l2.defaultProps) void 0 === e2[o2] && (e2[o2] = l2.defaultProps[o2]);
    return x(l2, e2, i2, r2, null);
  }
  function x(n2, t2, i2, r2, o2) {
    var e2 = { type: n2, props: t2, key: i2, ref: r2, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: null == o2 ? ++u$2 : o2, __i: -1, __u: 0 };
    return null == o2 && null != l$1.vnode && l$1.vnode(e2), e2;
  }
  function S(n2) {
    return n2.children;
  }
  function C$1(n2, l2) {
    this.props = n2, this.context = l2;
  }
  function $(n2, l2) {
    if (null == l2) return n2.__ ? $(n2.__, n2.__i + 1) : null;
    for (var u2; l2 < n2.__k.length; l2++) if (null != (u2 = n2.__k[l2]) && null != u2.__e) return u2.__e;
    return "function" == typeof n2.type ? $(n2) : null;
  }
  function I(n2) {
    if (n2.__P && n2.__d) {
      var u2 = n2.__v, t2 = u2.__e, i2 = [], r2 = [], o2 = m$1({}, u2);
      o2.__v = u2.__v + 1, l$1.vnode && l$1.vnode(o2), q$1(n2.__P, o2, u2, n2.__n, n2.__P.namespaceURI, 32 & u2.__u ? [t2] : null, i2, null == t2 ? $(u2) : t2, !!(32 & u2.__u), r2), o2.__v = u2.__v, o2.__.__k[o2.__i] = o2, D$1(i2, o2, r2), u2.__e = u2.__ = null, o2.__e != t2 && P(o2);
    }
  }
  function P(n2) {
    if (null != (n2 = n2.__) && null != n2.__c) return n2.__e = n2.__c.base = null, n2.__k.some(function(l2) {
      if (null != l2 && null != l2.__e) return n2.__e = n2.__c.base = l2.__e;
    }), P(n2);
  }
  function A$1(n2) {
    (!n2.__d && (n2.__d = true) && i$1.push(n2) && !H.__r++ || r$1 != l$1.debounceRendering) && ((r$1 = l$1.debounceRendering) || o$1)(H);
  }
  function H() {
    try {
      for (var n2, l2 = 1; i$1.length; ) i$1.length > l2 && i$1.sort(e$1), n2 = i$1.shift(), l2 = i$1.length, I(n2);
    } finally {
      i$1.length = H.__r = 0;
    }
  }
  function L(n2, l2, u2, t2, i2, r2, o2, e2, f2, c2, a2) {
    var s2, h2, p2, v2, y2, _2, g2, m2 = t2 && t2.__k || w$1, b2 = l2.length;
    for (f2 = T$1(u2, l2, m2, f2, b2), s2 = 0; s2 < b2; s2++) null != (p2 = u2.__k[s2]) && (h2 = -1 != p2.__i && m2[p2.__i] || d$1, p2.__i = s2, _2 = q$1(n2, p2, h2, i2, r2, o2, e2, f2, c2, a2), v2 = p2.__e, p2.ref && h2.ref != p2.ref && (h2.ref && J(h2.ref, null, p2), a2.push(p2.ref, p2.__c || v2, p2)), null == y2 && null != v2 && (y2 = v2), (g2 = !!(4 & p2.__u)) || h2.__k === p2.__k ? (f2 = j$1(p2, f2, n2, g2), g2 && h2.__e && (h2.__e = null)) : "function" == typeof p2.type && void 0 !== _2 ? f2 = _2 : v2 && (f2 = v2.nextSibling), p2.__u &= -7);
    return u2.__e = y2, f2;
  }
  function T$1(n2, l2, u2, t2, i2) {
    var r2, o2, e2, f2, c2, a2 = u2.length, s2 = a2, h2 = 0;
    for (n2.__k = new Array(i2), r2 = 0; r2 < i2; r2++) null != (o2 = l2[r2]) && "boolean" != typeof o2 && "function" != typeof o2 ? ("string" == typeof o2 || "number" == typeof o2 || "bigint" == typeof o2 || o2.constructor == String ? o2 = n2.__k[r2] = x(null, o2, null, null, null) : g(o2) ? o2 = n2.__k[r2] = x(S, { children: o2 }, null, null, null) : void 0 === o2.constructor && o2.__b > 0 ? o2 = n2.__k[r2] = x(o2.type, o2.props, o2.key, o2.ref ? o2.ref : null, o2.__v) : n2.__k[r2] = o2, f2 = r2 + h2, o2.__ = n2, o2.__b = n2.__b + 1, e2 = null, -1 != (c2 = o2.__i = O(o2, u2, f2, s2)) && (s2--, (e2 = u2[c2]) && (e2.__u |= 2)), null == e2 || null == e2.__v ? (-1 == c2 && (i2 > a2 ? h2-- : i2 < a2 && h2++), "function" != typeof o2.type && (o2.__u |= 4)) : c2 != f2 && (c2 == f2 - 1 ? h2-- : c2 == f2 + 1 ? h2++ : (c2 > f2 ? h2-- : h2++, o2.__u |= 4))) : n2.__k[r2] = null;
    if (s2) for (r2 = 0; r2 < a2; r2++) null != (e2 = u2[r2]) && 0 == (2 & e2.__u) && (e2.__e == t2 && (t2 = $(e2)), K(e2, e2));
    return t2;
  }
  function j$1(n2, l2, u2, t2) {
    var i2, r2;
    if ("function" == typeof n2.type) {
      for (i2 = n2.__k, r2 = 0; i2 && r2 < i2.length; r2++) i2[r2] && (i2[r2].__ = n2, l2 = j$1(i2[r2], l2, u2, t2));
      return l2;
    }
    n2.__e != l2 && (t2 && (l2 && n2.type && !l2.parentNode && (l2 = $(n2)), u2.insertBefore(n2.__e, l2 || null)), l2 = n2.__e);
    do {
      l2 = l2 && l2.nextSibling;
    } while (null != l2 && 8 == l2.nodeType);
    return l2;
  }
  function O(n2, l2, u2, t2) {
    var i2, r2, o2, e2 = n2.key, f2 = n2.type, c2 = l2[u2], a2 = null != c2 && 0 == (2 & c2.__u);
    if (null === c2 && null == e2 || a2 && e2 == c2.key && f2 == c2.type) return u2;
    if (t2 > (a2 ? 1 : 0)) {
      for (i2 = u2 - 1, r2 = u2 + 1; i2 >= 0 || r2 < l2.length; ) if (null != (c2 = l2[o2 = i2 >= 0 ? i2-- : r2++]) && 0 == (2 & c2.__u) && e2 == c2.key && f2 == c2.type) return o2;
    }
    return -1;
  }
  function z$1(n2, l2, u2) {
    "-" == l2[0] ? n2.setProperty(l2, null == u2 ? "" : u2) : n2[l2] = null == u2 ? "" : "number" != typeof u2 || _$1.test(l2) ? u2 : u2 + "px";
  }
  function N(n2, l2, u2, t2, i2) {
    var r2, o2;
    n: if ("style" == l2) if ("string" == typeof u2) n2.style.cssText = u2;
    else {
      if ("string" == typeof t2 && (n2.style.cssText = t2 = ""), t2) for (l2 in t2) u2 && l2 in u2 || z$1(n2.style, l2, "");
      if (u2) for (l2 in u2) t2 && u2[l2] == t2[l2] || z$1(n2.style, l2, u2[l2]);
    }
    else if ("o" == l2[0] && "n" == l2[1]) r2 = l2 != (l2 = l2.replace(s$1, "$1")), o2 = l2.toLowerCase(), l2 = o2 in n2 || "onFocusOut" == l2 || "onFocusIn" == l2 ? o2.slice(2) : l2.slice(2), n2.l || (n2.l = {}), n2.l[l2 + r2] = u2, u2 ? t2 ? u2[a$1] = t2[a$1] : (u2[a$1] = h$1, n2.addEventListener(l2, r2 ? v$1 : p$1, r2)) : n2.removeEventListener(l2, r2 ? v$1 : p$1, r2);
    else {
      if ("http://www.w3.org/2000/svg" == i2) l2 = l2.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
      else if ("width" != l2 && "height" != l2 && "href" != l2 && "list" != l2 && "form" != l2 && "tabIndex" != l2 && "download" != l2 && "rowSpan" != l2 && "colSpan" != l2 && "role" != l2 && "popover" != l2 && l2 in n2) try {
        n2[l2] = null == u2 ? "" : u2;
        break n;
      } catch (n3) {
      }
      "function" == typeof u2 || (null == u2 || false === u2 && "-" != l2[4] ? n2.removeAttribute(l2) : n2.setAttribute(l2, "popover" == l2 && 1 == u2 ? "" : u2));
    }
  }
  function V(n2) {
    return function(u2) {
      if (this.l) {
        var t2 = this.l[u2.type + n2];
        if (null == u2[c$1]) u2[c$1] = h$1++;
        else if (u2[c$1] < t2[a$1]) return;
        return t2(l$1.event ? l$1.event(u2) : u2);
      }
    };
  }
  function q$1(n2, u2, t2, i2, r2, o2, e2, f2, c2, a2) {
    var s2, h2, p2, v2, y2, d2, _2, k2, x2, M, $2, I2, P2, A2, H2, T2, j2 = u2.type;
    if (void 0 !== u2.constructor) return null;
    128 & t2.__u && (c2 = !!(32 & t2.__u), o2 = [f2 = u2.__e = t2.__e]), (s2 = l$1.__b) && s2(u2);
    n: if ("function" == typeof j2) {
      h2 = e2.length;
      try {
        if (x2 = u2.props, M = j2.prototype && j2.prototype.render, $2 = (s2 = j2.contextType) && i2[s2.__c], I2 = s2 ? $2 ? $2.props.value : s2.__ : i2, t2.__c ? k2 = (p2 = u2.__c = t2.__c).__ = p2.__E : (M ? u2.__c = p2 = new j2(x2, I2) : (u2.__c = p2 = new C$1(x2, I2), p2.constructor = j2, p2.render = Q), $2 && $2.sub(p2), p2.state || (p2.state = {}), p2.__n = i2, v2 = p2.__d = true, p2.__h = [], p2._sb = []), M && null == p2.__s && (p2.__s = p2.state), M && null != j2.getDerivedStateFromProps && (p2.__s == p2.state && (p2.__s = m$1({}, p2.__s)), m$1(p2.__s, j2.getDerivedStateFromProps(x2, p2.__s))), y2 = p2.props, d2 = p2.state, p2.__v = u2, v2) M && null == j2.getDerivedStateFromProps && null != p2.componentWillMount && p2.componentWillMount(), M && null != p2.componentDidMount && p2.__h.push(p2.componentDidMount);
        else {
          if (M && null == j2.getDerivedStateFromProps && x2 !== y2 && null != p2.componentWillReceiveProps && p2.componentWillReceiveProps(x2, I2), u2.__v == t2.__v || !p2.__e && null != p2.shouldComponentUpdate && false === p2.shouldComponentUpdate(x2, p2.__s, I2)) {
            u2.__v != t2.__v && (p2.props = x2, p2.state = p2.__s, p2.__d = false), u2.__e = t2.__e, u2.__k = t2.__k, u2.__k.some(function(n3) {
              n3 && (n3.__ = u2);
            }), w$1.push.apply(p2.__h, p2._sb), p2._sb = [], p2.__h.length && e2.push(p2);
            break n;
          }
          null != p2.componentWillUpdate && p2.componentWillUpdate(x2, p2.__s, I2), M && null != p2.componentDidUpdate && p2.__h.push(function() {
            p2.componentDidUpdate(y2, d2, _2);
          });
        }
        if (p2.context = I2, p2.props = x2, p2.__P = n2, p2.__e = false, P2 = l$1.__r, A2 = 0, M) p2.state = p2.__s, p2.__d = false, P2 && P2(u2), s2 = p2.render(p2.props, p2.state, p2.context), w$1.push.apply(p2.__h, p2._sb), p2._sb = [];
        else do {
          p2.__d = false, P2 && P2(u2), s2 = p2.render(p2.props, p2.state, p2.context), p2.state = p2.__s;
        } while (p2.__d && ++A2 < 25);
        p2.state = p2.__s, null != p2.getChildContext && (i2 = m$1(m$1({}, i2), p2.getChildContext())), M && !v2 && null != p2.getSnapshotBeforeUpdate && (_2 = p2.getSnapshotBeforeUpdate(y2, d2)), H2 = null != s2 && s2.type === S && null == s2.key ? E(s2.props.children) : s2, f2 = L(n2, g(H2) ? H2 : [H2], u2, t2, i2, r2, o2, e2, f2, c2, a2), p2.base = u2.__e, u2.__u &= -161, p2.__h.length && e2.push(p2), k2 && (p2.__E = p2.__ = null);
      } catch (n3) {
        if (e2.length = h2, u2.__v = null, c2 || null != o2) {
          if (n3.then) {
            for (u2.__u |= c2 ? 160 : 128; f2 && 8 == f2.nodeType && f2.nextSibling; ) f2 = f2.nextSibling;
            null != o2 && (o2[o2.indexOf(f2)] = null), u2.__e = f2;
          } else if (null != o2) for (T2 = o2.length; T2--; ) b(o2[T2]);
        } else u2.__e = t2.__e;
        null == u2.__k && (u2.__k = t2.__k || []), n3.then || B$1(u2), l$1.__e(n3, u2, t2);
      }
    } else null == o2 && u2.__v == t2.__v ? (u2.__k = t2.__k, u2.__e = t2.__e) : f2 = u2.__e = G(t2.__e, u2, t2, i2, r2, o2, e2, c2, a2);
    return (s2 = l$1.diffed) && s2(u2), 128 & u2.__u ? void 0 : f2;
  }
  function B$1(n2) {
    n2 && (n2.__c && (n2.__c.__e = true), n2.__k && n2.__k.some(B$1));
  }
  function D$1(n2, u2, t2) {
    for (var i2 = 0; i2 < t2.length; i2++) J(t2[i2], t2[++i2], t2[++i2]);
    l$1.__c && l$1.__c(u2, n2), n2.some(function(u3) {
      try {
        n2 = u3.__h, u3.__h = [], n2.some(function(n3) {
          n3.call(u3);
        });
      } catch (n3) {
        l$1.__e(n3, u3.__v);
      }
    });
  }
  function E(n2) {
    return "object" != typeof n2 || null == n2 || n2.__b > 0 ? n2 : g(n2) ? n2.map(E) : void 0 !== n2.constructor ? null : m$1({}, n2);
  }
  function G(u2, t2, i2, r2, o2, e2, f2, c2, a2) {
    var s2, h2, p2, v2, y2, w2, _2, m2 = i2.props || d$1, k2 = t2.props, x2 = t2.type;
    if ("svg" == x2 ? o2 = "http://www.w3.org/2000/svg" : "math" == x2 ? o2 = "http://www.w3.org/1998/Math/MathML" : o2 || (o2 = "http://www.w3.org/1999/xhtml"), null != e2) {
      for (s2 = 0; s2 < e2.length; s2++) if ((y2 = e2[s2]) && "setAttribute" in y2 == !!x2 && (x2 ? y2.localName == x2 : 3 == y2.nodeType)) {
        u2 = y2, e2[s2] = null;
        break;
      }
    }
    if (null == u2) {
      if (null == x2) return document.createTextNode(k2);
      u2 = document.createElementNS(o2, x2, k2.is && k2), c2 && (l$1.__m && l$1.__m(t2, e2), c2 = false), e2 = null;
    }
    if (null == x2) m2 === k2 || c2 && u2.data == k2 || (u2.data = k2);
    else {
      if (e2 = "textarea" == x2 && null != k2.defaultValue ? null : e2 && n.call(u2.childNodes), !c2 && null != e2) for (m2 = {}, s2 = 0; s2 < u2.attributes.length; s2++) m2[(y2 = u2.attributes[s2]).name] = y2.value;
      for (s2 in m2) y2 = m2[s2], "dangerouslySetInnerHTML" == s2 ? p2 = y2 : "children" == s2 || s2 in k2 || "value" == s2 && "defaultValue" in k2 || "checked" == s2 && "defaultChecked" in k2 || N(u2, s2, null, y2, o2);
      for (s2 in k2) y2 = k2[s2], "children" == s2 ? v2 = y2 : "dangerouslySetInnerHTML" == s2 ? h2 = y2 : "value" == s2 ? w2 = y2 : "checked" == s2 ? _2 = y2 : c2 && "function" != typeof y2 || m2[s2] === y2 || N(u2, s2, y2, m2[s2], o2);
      if (h2) c2 || p2 && (h2.__html == p2.__html || h2.__html == u2.innerHTML) || (u2.innerHTML = h2.__html), t2.__k = [];
      else if (p2 && (u2.innerHTML = ""), L("template" == t2.type ? u2.content : u2, g(v2) ? v2 : [v2], t2, i2, r2, "foreignObject" == x2 ? "http://www.w3.org/1999/xhtml" : o2, e2, f2, e2 ? e2[0] : i2.__k && $(i2, 0), c2, a2), null != e2) for (s2 = e2.length; s2--; ) b(e2[s2]);
      c2 && "textarea" != x2 || (s2 = "value", "progress" == x2 && null == w2 ? u2.removeAttribute("value") : null != w2 && (w2 !== u2[s2] || "progress" == x2 && !w2 || "option" == x2 && w2 != m2[s2]) && N(u2, s2, w2, m2[s2], o2), s2 = "checked", null != _2 && _2 != u2[s2] && N(u2, s2, _2, m2[s2], o2));
    }
    return u2;
  }
  function J(n2, u2, t2) {
    try {
      if ("function" == typeof n2) {
        var i2 = "function" == typeof n2.__u;
        i2 && n2.__u(), i2 && null == u2 || (n2.__u = n2(u2));
      } else n2.current = u2;
    } catch (n3) {
      l$1.__e(n3, t2);
    }
  }
  function K(n2, u2, t2) {
    var i2, r2;
    if (l$1.unmount && l$1.unmount(n2), (i2 = n2.ref) && (i2.current && i2.current != n2.__e || J(i2, null, u2)), null != (i2 = n2.__c)) {
      if (i2.componentWillUnmount) try {
        i2.componentWillUnmount();
      } catch (n3) {
        l$1.__e(n3, u2);
      }
      i2.base = i2.__P = i2.__n = null;
    }
    if (i2 = n2.__k) for (r2 = 0; r2 < i2.length; r2++) i2[r2] && K(i2[r2], u2, t2 || "function" != typeof n2.type);
    t2 || b(n2.__e), n2.__c = n2.__ = n2.__e = void 0;
  }
  function Q(n2, l2, u2) {
    return this.constructor(n2, u2);
  }
  function R(u2, t2, i2) {
    var r2, o2, e2, f2;
    t2 == document && (t2 = document.documentElement), l$1.__ && l$1.__(u2, t2), o2 = (r2 = false) ? null : t2.__k, e2 = [], f2 = [], q$1(t2, u2 = t2.__k = k$1(S, null, [u2]), o2 || d$1, d$1, t2.namespaceURI, o2 ? null : t2.firstChild ? n.call(t2.childNodes) : null, e2, o2 ? o2.__e : t2.firstChild, r2, f2), D$1(e2, u2, f2), u2.props.children = null;
  }
  n = w$1.slice, l$1 = { __e: function(n2, l2, u2, t2) {
    for (var i2, r2, o2; l2 = l2.__; ) if ((i2 = l2.__c) && !i2.__) try {
      if ((r2 = i2.constructor) && null != r2.getDerivedStateFromError && (i2.setState(r2.getDerivedStateFromError(n2)), o2 = i2.__d), null != i2.componentDidCatch && (i2.componentDidCatch(n2, t2 || {}), o2 = i2.__d), o2) return i2.__E = i2;
    } catch (l3) {
      n2 = l3;
    }
    throw n2;
  } }, u$2 = 0, C$1.prototype.setState = function(n2, l2) {
    var u2;
    u2 = null != this.__s && this.__s != this.state ? this.__s : this.__s = m$1({}, this.state), "function" == typeof n2 && (n2 = n2(m$1({}, u2), this.props)), n2 && m$1(u2, n2), null != n2 && this.__v && (l2 && this._sb.push(l2), A$1(this));
  }, C$1.prototype.forceUpdate = function(n2) {
    this.__v && (this.__e = true, n2 && this.__h.push(n2), A$1(this));
  }, C$1.prototype.render = S, i$1 = [], o$1 = "function" == typeof Promise ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, e$1 = function(n2, l2) {
    return n2.__v.__b - l2.__v.__b;
  }, H.__r = 0, f$2 = Math.random().toString(8), c$1 = "__d" + f$2, a$1 = "__a" + f$2, s$1 = /(PointerCapture)$|Capture$/i, h$1 = 0, p$1 = V(false), v$1 = V(true);
  var f$1 = 0;
  function u$1(e2, t2, n2, o2, i2, u2) {
    t2 || (t2 = {});
    var a2, c2, p2 = t2;
    if ("ref" in p2) for (c2 in p2 = {}, t2) "ref" == c2 ? a2 = t2[c2] : p2[c2] = t2[c2];
    var l2 = { type: e2, props: p2, key: n2, ref: a2, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --f$1, __i: -1, __u: 0, __source: i2, __self: u2 };
    if ("function" == typeof e2 && (a2 = e2.defaultProps)) for (c2 in a2) void 0 === p2[c2] && (p2[c2] = a2[c2]);
    return l$1.vnode && l$1.vnode(l2), l2;
  }
  var t, r, u, i, o = 0, f = [], c = l$1, e = c.__b, a = c.__r, v = c.diffed, l = c.__c, m = c.unmount, p = c.__;
  function s(n2, t2) {
    c.__h && c.__h(r, n2, o || t2), o = 0;
    var u2 = r.__H || (r.__H = { __: [], __h: [] });
    return n2 >= u2.__.length && u2.__.push({}), u2.__[n2];
  }
  function d(n2) {
    return o = 1, y(D, n2);
  }
  function y(n2, u2, i2) {
    var o2 = s(t++, 2);
    if (o2.t = n2, !o2.__c && (o2.__ = [D(void 0, u2), function(n3) {
      var t2 = o2.__N ? o2.__N[0] : o2.__[0], r2 = o2.t(t2, n3);
      t2 !== r2 && (o2.__N = [r2, o2.__[1]], o2.__c.setState({}));
    }], o2.__c = r, !r.__f)) {
      var f2 = function(n3, t2, r2) {
        if (!o2.__c.__H) return true;
        var u3 = false, i3 = o2.__c.props !== n3;
        if (o2.__c.__H.__.some(function(n4) {
          if (n4.__N) {
            u3 = true;
            var t3 = n4.__[0];
            n4.__ = n4.__N, n4.__N = void 0, t3 !== n4.__[0] && (i3 = true);
          }
        }), c2) {
          var f3 = c2.call(this, n3, t2, r2);
          return u3 ? f3 || i3 : f3;
        }
        return !u3 || i3;
      };
      r.__f = true;
      var c2 = r.shouldComponentUpdate, e2 = r.componentWillUpdate;
      r.componentWillUpdate = function(n3, t2, r2) {
        if (this.__e) {
          var u3 = c2;
          c2 = void 0, f2(n3, t2, r2), c2 = u3;
        }
        e2 && e2.call(this, n3, t2, r2);
      }, r.shouldComponentUpdate = f2;
    }
    return o2.__N || o2.__;
  }
  function h(n2, u2) {
    var i2 = s(t++, 3);
    !c.__s && C(i2.__H, u2) && (i2.__ = n2, i2.u = u2, r.__H.__h.push(i2));
  }
  function _(n2, u2) {
    var i2 = s(t++, 4);
    !c.__s && C(i2.__H, u2) && (i2.__ = n2, i2.u = u2, r.__h.push(i2));
  }
  function A(n2) {
    return o = 5, T(function() {
      return { current: n2 };
    }, []);
  }
  function T(n2, r2) {
    var u2 = s(t++, 7);
    return C(u2.__H, r2) && (u2.__ = n2(), u2.__H = r2, u2.__h = n2), u2.__;
  }
  function q(n2, t2) {
    return o = 8, T(function() {
      return n2;
    }, t2);
  }
  function j() {
    for (var n2; n2 = f.shift(); ) {
      var t2 = n2.__H;
      if (n2.__P && t2) try {
        t2.__h.some(z), t2.__h.some(B), t2.__h = [];
      } catch (r2) {
        t2.__h = [], c.__e(r2, n2.__v);
      }
    }
  }
  c.__b = function(n2) {
    r = null, e && e(n2);
  }, c.__ = function(n2, t2) {
    n2 && t2.__k && t2.__k.__m && (n2.__m = t2.__k.__m), p && p(n2, t2);
  }, c.__r = function(n2) {
    a && a(n2), t = 0;
    var i2 = (r = n2.__c).__H;
    i2 && (u === r ? (i2.__h = [], r.__h = [], i2.__.some(function(n3) {
      n3.__N && (n3.__ = n3.__N), n3.u = n3.__N = void 0;
    })) : (i2.__h.some(z), i2.__h.some(B), i2.__h = [], t = 0)), u = r;
  }, c.diffed = function(n2) {
    v && v(n2);
    var t2 = n2.__c;
    t2 && t2.__H && (t2.__H.__h.length && (1 !== f.push(t2) && i === c.requestAnimationFrame || ((i = c.requestAnimationFrame) || w)(j)), t2.__H.__.some(function(n3) {
      n3.u && (n3.__H = n3.u, n3.u = void 0);
    })), u = r = null;
  }, c.__c = function(n2, t2) {
    t2.some(function(n3) {
      try {
        n3.__h.some(z), n3.__h = n3.__h.filter(function(n4) {
          return !n4.__ || B(n4);
        });
      } catch (r2) {
        t2.some(function(n4) {
          n4.__h && (n4.__h = []);
        }), t2 = [], c.__e(r2, n3.__v);
      }
    }), l && l(n2, t2);
  }, c.unmount = function(n2) {
    m && m(n2);
    var t2, r2 = n2.__c;
    r2 && r2.__H && (r2.__H.__.some(function(n3) {
      try {
        z(n3);
      } catch (n4) {
        t2 = n4;
      }
    }), r2.__H = void 0, t2 && c.__e(t2, r2.__v));
  };
  var k = "function" == typeof requestAnimationFrame;
  function w(n2) {
    var t2, r2 = function() {
      clearTimeout(u2), k && cancelAnimationFrame(t2), setTimeout(n2);
    }, u2 = setTimeout(r2, 35);
    k && (t2 = requestAnimationFrame(r2));
  }
  function z(n2) {
    var t2 = r, u2 = n2.__c;
    "function" == typeof u2 && (n2.__c = void 0, u2()), r = t2;
  }
  function B(n2) {
    var t2 = r;
    n2.__c = n2.__(), r = t2;
  }
  function C(n2, t2) {
    return !n2 || n2.length !== t2.length || t2.some(function(t3, r2) {
      return t3 !== n2[r2];
    });
  }
  function D(n2, t2) {
    return "function" == typeof t2 ? t2(n2) : t2;
  }
  function defaultEnv() {
    const g2 = globalThis;
    return { GM: g2.GM, localStorage: g2.localStorage };
  }
  function createGMStorage(gm) {
    return {
      async get(key) {
        const raw = await gm.getValue(key, void 0);
        return raw === void 0 ? void 0 : JSON.parse(raw);
      },
      async set(key, value) {
        await gm.setValue(key, JSON.stringify(value));
      },
      async remove(key) {
        await gm.deleteValue(key);
      }
    };
  }
  function createLocalStorageStorage(ls) {
    return {
      async get(key) {
        const raw = ls.getItem(key);
        return raw === null ? void 0 : JSON.parse(raw);
      },
      async set(key, value) {
        ls.setItem(key, JSON.stringify(value));
      },
      async remove(key) {
        ls.removeItem(key);
      }
    };
  }
  function resolveBackend(env = defaultEnv()) {
    if (env.GM) return createGMStorage(env.GM);
    if (env.localStorage) return createLocalStorageStorage(env.localStorage);
    throw new Error("storage: GM も localStorage も利用できません");
  }
  function createStorage(env = defaultEnv()) {
    return resolveBackend(env);
  }
  const SCHEMA_VERSION = 1;
  const EPOCH = "1970-01-01T00:00:00.000Z";
  function emptyState() {
    return {
      saved_items: [],
      last_viewed: {},
      settings: {
        filters: {
          show: { novel: true, webtoon: true, manga: true },
          excludeAppOnly: false,
          excludeDuplicates: false,
          updated_at: EPOCH
        },
        external_search_templates: {
          items: [{ id: "google", name: "Google", url: "https://www.google.com/search?q={title}" }],
          updated_at: EPOCH
        },
        ui: { updated_at: EPOCH }
      }
    };
  }
  function exportState(state2, now2 = (/* @__PURE__ */ new Date()).toISOString()) {
    const envelope = {
      schema_version: SCHEMA_VERSION,
      exported_at: now2,
      data: state2
    };
    return JSON.stringify(envelope);
  }
  function isPlainObject(value) {
    return typeof value === "object" && value !== null;
  }
  function isValidAppState(data) {
    if (!isPlainObject(data)) return false;
    if (!Array.isArray(data.saved_items)) return false;
    if (!isPlainObject(data.last_viewed)) return false;
    if (!isPlainObject(data.settings)) return false;
    const settings = data.settings;
    if (!isPlainObject(settings.filters)) return false;
    if (!isPlainObject(settings.external_search_templates)) return false;
    if (!isPlainObject(settings.ui)) return false;
    return true;
  }
  function parseImport(text) {
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      return { ok: false, error: "不正な JSON です" };
    }
    if (!isPlainObject(parsed)) {
      return { ok: false, error: "不正な形式です" };
    }
    if (parsed.schema_version !== SCHEMA_VERSION) {
      return { ok: false, error: `未対応の schema_version です: ${String(parsed.schema_version)}` };
    }
    if (typeof parsed.exported_at !== "string") {
      return { ok: false, error: "exported_at がありません" };
    }
    if (!isValidAppState(parsed.data)) {
      return { ok: false, error: "data の形式が不正です" };
    }
    return {
      ok: true,
      envelope: { schema_version: SCHEMA_VERSION, exported_at: parsed.exported_at, data: parsed.data }
    };
  }
  function isNewerOrEqual(a2, b2) {
    return Date.parse(a2) >= Date.parse(b2);
  }
  function savedItemKey(item) {
    return `${item.product_key}\0${item.list_type}`;
  }
  function mergeSavedItems(current, incoming) {
    const merged = /* @__PURE__ */ new Map();
    for (const item of current) merged.set(savedItemKey(item), item);
    for (const item of incoming) {
      const existing = merged.get(savedItemKey(item));
      if (!existing || isNewerOrEqual(item.updated_at, existing.updated_at)) {
        merged.set(savedItemKey(item), item);
      }
    }
    return Array.from(merged.values());
  }
  function mergeLastViewed(current, incoming) {
    const merged = { ...current };
    for (const key of Object.keys(incoming)) {
      const existing = merged[key];
      const candidate = incoming[key];
      if (!existing || isNewerOrEqual(candidate.viewed_at, existing.viewed_at)) {
        merged[key] = candidate;
      }
    }
    return merged;
  }
  function pickNewerSection(current, incoming) {
    return isNewerOrEqual(incoming.updated_at, current.updated_at) ? incoming : current;
  }
  function mergeSettings(current, incoming) {
    return {
      filters: pickNewerSection(current.filters, incoming.filters),
      external_search_templates: pickNewerSection(
        current.external_search_templates,
        incoming.external_search_templates
      ),
      ui: pickNewerSection(current.ui, incoming.ui)
    };
  }
  function mergeState(current, incoming) {
    return {
      saved_items: mergeSavedItems(current.saved_items, incoming.saved_items),
      last_viewed: mergeLastViewed(current.last_viewed, incoming.last_viewed),
      settings: mergeSettings(current.settings, incoming.settings)
    };
  }
  function importInto(current, text) {
    const parsed = parseImport(text);
    if (!parsed.ok) return { ok: false, error: parsed.error };
    return { ok: true, state: mergeState(current, parsed.envelope.data) };
  }
  function toggleSaved(items, input, now2) {
    const idx = items.findIndex(
      (item) => item.product_key === input.product_key && item.list_type === input.list_type
    );
    if (idx === -1) {
      const created = {
        product_key: input.product_key,
        list_type: input.list_type,
        title: input.title ?? "",
        url: input.url ?? "",
        thumbnail_url: input.thumbnail_url ?? "",
        created_at: now2,
        updated_at: now2,
        deleted_at: null
      };
      return [...items, created];
    }
    const existing = items[idx];
    const wasActive = existing.deleted_at === null;
    const toggled = {
      ...existing,
      title: input.title ?? existing.title,
      url: input.url ?? existing.url,
      thumbnail_url: input.thumbnail_url ?? existing.thumbnail_url,
      updated_at: now2,
      deleted_at: wasActive ? now2 : null
    };
    const next = items.slice();
    next[idx] = toggled;
    return next;
  }
  function isSaved(items, product_key, list_type) {
    return items.some(
      (item) => item.product_key === product_key && item.list_type === list_type && item.deleted_at === null
    );
  }
  const PLACEHOLDER = "{title}";
  function buildSearchUrl(template, title) {
    return template.split(PLACEHOLDER).join(encodeURIComponent(title));
  }
  function buildSearchLinks(templates, title) {
    return templates.map((template) => ({
      id: template.id,
      name: template.name,
      url: buildSearchUrl(template.url, title)
    }));
  }
  const STORAGE_KEY = "pk_state_v1";
  const now = () => (/* @__PURE__ */ new Date()).toISOString();
  let state = emptyState();
  let loaded = false;
  const listeners = /* @__PURE__ */ new Set();
  const storage = createStorage();
  function notify() {
    for (const l2 of listeners) l2();
  }
  function stateEquals(a2, b2) {
    return JSON.stringify(a2) === JSON.stringify(b2);
  }
  let writeChain = Promise.resolve();
  function queueDurableWrite(next) {
    writeChain = writeChain.then(async () => {
      try {
        const onDisk = await storage.get(STORAGE_KEY);
        const merged = onDisk ? mergeState(next, onDisk) : next;
        await storage.set(STORAGE_KEY, merged);
        if (!stateEquals(merged, state)) {
          state = mergeState(state, merged);
          notify();
        }
      } catch {
      }
    });
  }
  const loadPromise = (async () => {
    try {
      const saved = await storage.get(STORAGE_KEY);
      if (saved) state = mergeState(state, saved);
    } catch {
    }
    loaded = true;
    notify();
  })();
  function persist(next) {
    state = next;
    notify();
    queueDurableWrite(next);
  }
  async function resyncFromStorage() {
    try {
      const onDisk = await storage.get(STORAGE_KEY);
      if (!onDisk) return;
      const merged = mergeState(state, onDisk);
      if (!stateEquals(merged, state)) {
        state = merged;
        notify();
      }
    } catch {
    }
  }
  function getState() {
    return state;
  }
  function isLoaded() {
    return loaded;
  }
  function whenLoaded() {
    return loadPromise;
  }
  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }
  function toggleStar(input) {
    const next = toggleSaved(state.saved_items, input, now());
    persist({ ...state, saved_items: next });
  }
  function deleteAllSaved() {
    const nowTs = now();
    const next = state.saved_items.map(
      (item) => item.deleted_at === null ? { ...item, deleted_at: nowTs, updated_at: nowTs } : item
    );
    persist({ ...state, saved_items: next });
  }
  function toggleFilterMedium(medium) {
    const show = { ...state.settings.filters.show, [medium]: !state.settings.filters.show[medium] };
    persist({
      ...state,
      settings: { ...state.settings, filters: { ...state.settings.filters, show, updated_at: now() } }
    });
  }
  function toggleExcludeAppOnly() {
    persist({
      ...state,
      settings: {
        ...state.settings,
        filters: {
          ...state.settings.filters,
          excludeAppOnly: !state.settings.filters.excludeAppOnly,
          updated_at: now()
        }
      }
    });
  }
  function toggleExcludeDuplicates() {
    persist({
      ...state,
      settings: {
        ...state.settings,
        filters: {
          ...state.settings.filters,
          excludeDuplicates: !state.settings.filters.excludeDuplicates,
          updated_at: now()
        }
      }
    });
  }
  function getSavedViewMode() {
    return state.settings.ui.savedViewMode === "list" ? "list" : "grid";
  }
  function getSavedGridColumns() {
    const v2 = state.settings.ui.savedGridColumns;
    return typeof v2 === "number" && v2 >= 2 && v2 <= 4 ? v2 : 2;
  }
  function setSavedViewMode(mode) {
    persist({
      ...state,
      settings: { ...state.settings, ui: { ...state.settings.ui, savedViewMode: mode, updated_at: now() } }
    });
  }
  function setSavedGridColumns(columns) {
    persist({
      ...state,
      settings: { ...state.settings, ui: { ...state.settings.ui, savedGridColumns: columns, updated_at: now() } }
    });
  }
  function recordLastViewed(genreKey, item) {
    persist({
      ...state,
      last_viewed: {
        ...state.last_viewed,
        [genreKey]: { ...item, viewed_at: now() }
      }
    });
  }
  function doExportText() {
    return exportState(state);
  }
  function doImportText(text) {
    const result = importInto(state, text);
    if (!result.ok) return { ok: false, error: result.error };
    persist(result.state);
    return { ok: true };
  }
  async function doImportFile(file) {
    const text = await file.text();
    return doImportText(text);
  }
  async function doExportFile() {
    const json = doExportText();
    const suggestedName = `pikkoma-export-${Date.now()}.json`;
    const picker = window.showSaveFilePicker;
    if (picker) {
      try {
        const handle = await picker({
          suggestedName,
          types: [{ description: "JSON", accept: { "application/json": [".json"] } }]
        });
        const writable = await handle.createWritable();
        await writable.write(json);
        await writable.close();
        return;
      } catch (e2) {
        if (e2 instanceof DOMException && e2.name === "AbortError") return;
      }
    }
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a2 = document.createElement("a");
    a2.href = url;
    a2.download = suggestedName;
    a2.click();
    URL.revokeObjectURL(url);
  }
  const LIST_KINDS = [
    { pathPrefix: "/web/genre/product/list/", listType: "G" },
    { pathPrefix: "/web/theme/product/list/", listType: "T" }
  ];
  LIST_KINDS.map((k2) => `https://piccoma.com${k2.pathPrefix}*`);
  const LIST_HOST = "piccoma.com";
  const NEXT_PAGE_LIST_URL = "https://piccoma.com/web/next_page/list";
  function parseUrl(url) {
    try {
      return new URL(url);
    } catch {
      return null;
    }
  }
  function matchingListKind(pathname) {
    return LIST_KINDS.find((k2) => pathname.startsWith(k2.pathPrefix) && pathname.length > k2.pathPrefix.length) ?? null;
  }
  function parseListParams(url) {
    const parsed = parseUrl(url);
    if (!parsed || parsed.hostname !== LIST_HOST) return null;
    const kind = matchingListKind(parsed.pathname);
    if (!kind) return null;
    const rest = parsed.pathname.slice(kind.pathPrefix.length);
    const [result_id, sort_type] = rest.split("/").filter(Boolean);
    if (!result_id || !sort_type) return null;
    return { result_id, list_type: kind.listType, sort_type };
  }
  function nextPageUrl(params, pageId) {
    const url = new URL(NEXT_PAGE_LIST_URL);
    url.searchParams.set("result_id", params.result_id);
    url.searchParams.set("list_type", params.list_type);
    url.searchParams.set("sort_type", params.sort_type);
    url.searchParams.set("page_id", String(pageId));
    return url.toString();
  }
  const PER_PAGE = 30;
  function pageIdForIndex(n2, perPage = PER_PAGE) {
    return Math.ceil(n2 / perPage);
  }
  function computeTickPages(totalPage, count = 30) {
    if (totalPage <= 1) return [1];
    const n2 = Math.min(count, totalPage);
    const ticks = /* @__PURE__ */ new Set([1, totalPage]);
    for (let i2 = 0; i2 < n2; i2++) {
      const p2 = Math.round(totalPage ** (i2 / (n2 - 1)));
      ticks.add(Math.max(1, Math.min(totalPage, p2)));
    }
    return Array.from(ticks).sort((a2, b2) => a2 - b2);
  }
  const sleep$1 = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  function createPageLoader({
    fetchPage,
    concurrency = 1,
    intervalMs = 0
  }) {
    const cache = /* @__PURE__ */ new Map();
    const inFlight = /* @__PURE__ */ new Map();
    const fetchOne = (pageId) => {
      const cached = cache.get(pageId);
      if (cached !== void 0) return Promise.resolve(cached);
      const pending = inFlight.get(pageId);
      if (pending) return pending;
      const promise = (async () => {
        try {
          const result = await fetchPage(pageId);
          cache.set(pageId, result);
          return result;
        } finally {
          inFlight.delete(pageId);
        }
      })();
      inFlight.set(pageId, promise);
      return promise;
    };
    const load = (pageId) => fetchOne(pageId);
    const loadRange = async (from, to) => {
      const pageIds = [];
      for (let i2 = from; i2 <= to; i2++) pageIds.push(i2);
      let cursor = 0;
      const worker = async () => {
        while (cursor < pageIds.length) {
          const pageId = pageIds[cursor++];
          await fetchOne(pageId);
          if (intervalMs > 0 && cursor < pageIds.length) await sleep$1(intervalMs);
        }
      };
      const workerCount = Math.min(concurrency, pageIds.length);
      await Promise.all(Array.from({ length: workerCount }, () => worker()));
      return pageIds.map((pageId) => cache.get(pageId));
    };
    const has = (pageId) => cache.has(pageId);
    return { load, loadRange, has };
  }
  function classifyMedium(item) {
    if (item.is_novel === 1) return "novel";
    if (item.is_smartoon === 1) return "webtoon";
    return "manga";
  }
  const PRODUCT_URL_PATTERN = /\/web\/product\/(\d+)(?:[/?#]|$)/;
  function productKeyFromUrl(url) {
    const match = PRODUCT_URL_PATTERN.exec(url);
    return match ? match[1] : null;
  }
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  let cachedParams;
  function getParams() {
    if (cachedParams === void 0) cachedParams = parseListParams(window.location.href);
    return cachedParams;
  }
  function genreKeyForCache() {
    const params = getParams();
    return params ? `${params.list_type}:${params.result_id}:${params.sort_type}` : null;
  }
  const PAGE_CACHE_KEY_PREFIX = "pk_page_cache_v1:";
  const CACHE_BYTE_BUDGET = 2e6;
  let persistentCache = {};
  let persistentCacheLoaded = false;
  let flushTimer = null;
  async function ensurePersistentCacheLoaded() {
    if (persistentCacheLoaded) return;
    persistentCacheLoaded = true;
    const genreKey = genreKeyForCache();
    if (!genreKey) return;
    try {
      const storage2 = createStorage();
      const saved = await storage2.get(PAGE_CACHE_KEY_PREFIX + genreKey);
      if (saved) persistentCache = saved;
    } catch {
    }
  }
  function enforceCacheBudget() {
    if (JSON.stringify(persistentCache).length <= CACHE_BYTE_BUDGET) return;
    const pageIds = Object.keys(persistentCache).map(Number).sort((a2, b2) => b2 - a2);
    for (const pid of pageIds) {
      delete persistentCache[pid];
      if (JSON.stringify(persistentCache).length <= CACHE_BYTE_BUDGET) break;
    }
  }
  function scheduleFlush() {
    if (flushTimer) return;
    flushTimer = setTimeout(() => {
      flushTimer = null;
      const genreKey = genreKeyForCache();
      if (!genreKey) return;
      enforceCacheBudget();
      const storage2 = createStorage();
      void storage2.set(PAGE_CACHE_KEY_PREFIX + genreKey, persistentCache).catch(() => void 0);
    }, 1e3);
  }
  async function fetchPageRaw(pageId) {
    const params = getParams();
    if (!params) throw new Error("対象ページではありません");
    const res = await fetch(nextPageUrl(params, pageId));
    const json = await res.json();
    return json.data;
  }
  async function fetchPageCached(pageId) {
    await ensurePersistentCacheLoaded();
    const cached = persistentCache[pageId];
    if (cached) return cached;
    const page = await fetchPageRaw(pageId);
    persistentCache[pageId] = page;
    scheduleFlush();
    return page;
  }
  const sharedLoader = createPageLoader({
    fetchPage: fetchPageCached,
    concurrency: 2,
    intervalMs: 150
  });
  function findGrid() {
    const anchor = document.querySelector('a[href*="/web/product/"]');
    const li = anchor == null ? void 0 : anchor.closest("li");
    if (li == null ? void 0 : li.parentElement) return li.parentElement;
    return document.querySelector(".PCOM-prdTile ul");
  }
  const knownKeys = /* @__PURE__ */ new Set();
  const classification = /* @__PURE__ */ new Map();
  let knownTotalPage = null;
  function getKnownTotalPage() {
    return knownTotalPage;
  }
  function syncKnownKeys() {
    document.querySelectorAll('a[href*="/web/product/"]').forEach((a2) => {
      const key = productKeyFromUrl(a2.href);
      if (key) knownKeys.add(key);
    });
  }
  function classify(item) {
    return { medium: classifyMedium(item), isAppOnly: item.is_appOnly === 1 };
  }
  function buildCardLi(item, cls) {
    const li = document.createElement("li");
    li.setAttribute("data-pk-injected", "1");
    li.setAttribute("data-product-key", String(item.id));
    li.setAttribute("data-pk-medium", cls.medium);
    if (cls.isAppOnly) li.setAttribute("data-pk-apponly", "1");
    const a2 = document.createElement("a");
    a2.href = `/web/product/${item.id}`;
    const cover = document.createElement("div");
    cover.className = "PCOM-productCover";
    const coverInner = document.createElement("div");
    coverInner.className = "PCOM-l_prdList_cover";
    if (item.img) {
      const img = document.createElement("img");
      img.src = item.img;
      img.alt = item.title;
      coverInner.appendChild(img);
    }
    cover.appendChild(coverInner);
    const info = document.createElement("div");
    info.className = "PCOM-prdList_info";
    const titleWrap = document.createElement("div");
    titleWrap.className = "PCOM-prdList_title";
    const span = document.createElement("span");
    span.textContent = item.title;
    titleWrap.appendChild(span);
    info.appendChild(titleWrap);
    if (item.cpn_text) {
      const campaign = document.createElement("p");
      campaign.className = "PCOM-prdList_campaign";
      campaign.textContent = item.cpn_text;
      info.appendChild(campaign);
    }
    a2.append(cover, info);
    li.appendChild(a2);
    return li;
  }
  function injectProducts(products) {
    const grid = findGrid();
    if (!grid) return;
    syncKnownKeys();
    const frag = document.createDocumentFragment();
    for (const p2 of products) {
      const key = String(p2.id);
      const info = classify(p2);
      classification.set(key, info);
      if (knownKeys.has(key)) continue;
      knownKeys.add(key);
      frag.appendChild(buildCardLi(p2, info));
    }
    grid.appendChild(frag);
    applyFilters();
  }
  function scrollToProduct(productKey) {
    var _a;
    const anchor = document.querySelector(`a[href*="/web/product/${productKey}"]`);
    const li = anchor == null ? void 0 : anchor.closest("li");
    (_a = li ?? anchor) == null ? void 0 : _a.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  let lightDomFilterStylesInjected = false;
  function ensureLightDomFilterStyles() {
    if (lightDomFilterStylesInjected) return;
    lightDomFilterStylesInjected = true;
    const style = document.createElement("style");
    style.setAttribute("data-pk-filter-styles", "1");
    style.textContent = [
      'li[data-pk-pending="1"] { display: none !important; }',
      'body[data-pk-hide-manga] li[data-pk-medium="manga"] { display: none !important; }',
      'body[data-pk-hide-novel] li[data-pk-medium="novel"] { display: none !important; }',
      'body[data-pk-hide-webtoon] li[data-pk-medium="webtoon"] { display: none !important; }',
      'body[data-pk-hide-apponly] li[data-pk-apponly="1"] { display: none !important; }',
      'body[data-pk-hide-duplicates] li[data-pk-duplicate="1"] { display: none !important; }'
    ].join("\n");
    document.head.appendChild(style);
  }
  function applyFilters() {
    const { show, excludeAppOnly, excludeDuplicates } = getState().settings.filters;
    const root = document.body;
    root.toggleAttribute("data-pk-hide-manga", !show.manga);
    root.toggleAttribute("data-pk-hide-novel", !show.novel);
    root.toggleAttribute("data-pk-hide-webtoon", !show.webtoon);
    root.toggleAttribute("data-pk-hide-apponly", !!excludeAppOnly);
    root.toggleAttribute("data-pk-hide-duplicates", !!excludeDuplicates);
  }
  function markDuplicateProducts() {
    const seen = /* @__PURE__ */ new Set();
    document.querySelectorAll('a[href*="/web/product/"]').forEach((a2) => {
      const key = productKeyFromUrl(a2.href);
      if (!key) return;
      const li = a2.closest("li");
      if (!li) return;
      if (seen.has(key)) {
        li.setAttribute("data-pk-duplicate", "1");
      } else {
        seen.add(key);
        li.removeAttribute("data-pk-duplicate");
      }
    });
  }
  function tagClassifiedProducts(products) {
    const byKey = /* @__PURE__ */ new Map();
    for (const p2 of products) byKey.set(String(p2.id), p2);
    document.querySelectorAll('a[href*="/web/product/"]').forEach((a2) => {
      const key = productKeyFromUrl(a2.href);
      if (!key) return;
      const p2 = byKey.get(key);
      if (!p2) return;
      const li = a2.closest("li");
      if (!li) return;
      const info = classify(p2);
      classification.set(key, info);
      li.removeAttribute("data-pk-pending");
      li.setAttribute("data-pk-medium", info.medium);
      if (info.isAppOnly) li.setAttribute("data-pk-apponly", "1");
      else li.removeAttribute("data-pk-apponly");
    });
  }
  function ensureClassified() {
    const anchors = Array.from(document.querySelectorAll('a[href*="/web/product/"]'));
    anchors.forEach((a2, idx) => {
      const key = productKeyFromUrl(a2.href);
      if (!key) return;
      const li = a2.closest("li");
      if (!li || li.hasAttribute("data-pk-medium")) return;
      const cached = classification.get(key);
      if (cached) {
        li.removeAttribute("data-pk-pending");
        li.setAttribute("data-pk-medium", cached.medium);
        if (cached.isAppOnly) li.setAttribute("data-pk-apponly", "1");
        else li.removeAttribute("data-pk-apponly");
        return;
      }
      li.setAttribute("data-pk-pending", "1");
      const pageId = pageIdForIndex(idx + 1, PER_PAGE);
      void sharedLoader.load(pageId).then((page) => tagClassifiedProducts(page.products)).catch(() => {
        li.removeAttribute("data-pk-pending");
      });
    });
  }
  function mountRealGridFiltering() {
    if (!getParams()) return;
    ensureLightDomFilterStyles();
    subscribe(applyFilters);
    void sharedLoader.load(1).then((page) => {
      knownTotalPage = page.total_page;
      tagClassifiedProducts(page.products);
      applyFilters();
      markDuplicateProducts();
    }).catch(() => void 0);
    ensureClassified();
    markDuplicateProducts();
    const observer = new MutationObserver(() => {
      try {
        ensureClassified();
        markDuplicateProducts();
      } catch {
        observer.disconnect();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
  async function runLoad(toPage, onProgress, isCancelled = () => false) {
    try {
      const first = await sharedLoader.load(1);
      injectProducts(first.products);
      const totalPage = first.total_page;
      const totalCount = first.total_count;
      knownTotalPage = totalPage;
      let loadedCount = first.products.length;
      onProgress == null ? void 0 : onProgress({ page: 1, totalPage, loadedCount, totalCount });
      const upper = toPage === null ? totalPage : Math.min(toPage, totalPage);
      const pageIds = [];
      for (let p2 = 2; p2 <= upper; p2++) pageIds.push(p2);
      let cursor = 0;
      const worker = async () => {
        while (cursor < pageIds.length) {
          if (isCancelled()) return;
          const pageId = pageIds[cursor++];
          const page = await sharedLoader.load(pageId);
          injectProducts(page.products);
          loadedCount += page.products.length;
          onProgress == null ? void 0 : onProgress({ page: pageId, totalPage, loadedCount, totalCount });
          if (cursor < pageIds.length) await sleep(150);
        }
      };
      await Promise.all(Array.from({ length: Math.min(2, Math.max(pageIds.length, 1)) }, () => worker()));
      return { ok: true };
    } catch (e2) {
      return { ok: false, error: e2 instanceof Error ? e2.message : String(e2) };
    }
  }
  function loadAll(onProgress) {
    let cancelled = false;
    const done = runLoad(null, onProgress, () => cancelled);
    return { cancel: () => cancelled = true, done };
  }
  function loadUpTo(targetPage, onProgress) {
    let cancelled = false;
    const target = Math.max(1, Math.floor(targetPage));
    const done = runLoad(target, onProgress, () => cancelled).then(async (result) => {
      if (result.ok) {
        try {
          const upper = Math.min(target, knownTotalPage ?? target);
          const page = await sharedLoader.load(upper);
          const last = page.products[page.products.length - 1];
          if (last) scrollToProduct(String(last.id));
        } catch {
        }
      }
      return result;
    });
    return { cancel: () => cancelled = true, done };
  }
  function jumpToBottom() {
    var _a;
    const grid = findGrid();
    (_a = grid == null ? void 0 : grid.lastElementChild) == null ? void 0 : _a.scrollIntoView({ behavior: "smooth", block: "end" });
  }
  function jumpToTitle(query, onProgress) {
    let cancelled = false;
    const q2 = query.trim().toLowerCase();
    const done = (async () => {
      if (!q2) return { ok: false, error: "タイトルを入力してください" };
      try {
        let totalPage = 1;
        let totalCount = 0;
        let loadedCount = 0;
        for (let p2 = 1; p2 <= totalPage; p2++) {
          if (cancelled) return { ok: false, error: "キャンセルされました" };
          const page = await sharedLoader.load(p2);
          totalPage = page.total_page;
          totalCount = page.total_count;
          knownTotalPage = totalPage;
          loadedCount += page.products.length;
          injectProducts(page.products);
          onProgress == null ? void 0 : onProgress({ page: p2, totalPage, loadedCount, totalCount });
          const match = page.products.find((item) => item.title.toLowerCase().includes(q2));
          if (match) {
            scrollToProduct(String(match.id));
            return { ok: true };
          }
          if (p2 < totalPage) await sleep(150);
        }
        return { ok: false, error: "見つかりませんでした" };
      } catch (e2) {
        return { ok: false, error: e2 instanceof Error ? e2.message : String(e2) };
      }
    })();
    return { cancel: () => cancelled = true, done };
  }
  function genreKeyFromUrl() {
    const params = parseListParams(window.location.href);
    return params ? `${params.list_type}:${params.result_id}:${params.sort_type}` : null;
  }
  function usePikkomaState() {
    const [appState, setAppState] = d(getState());
    const [panelOpen, setPanelOpen] = d(false);
    const [progress, setProgress] = d(null);
    const [runError, setRunError] = d(null);
    const [activeRun, setActiveRun] = d(null);
    const [jumpTitleValue, setJumpTitleValue] = d("");
    const [importText, setImportText] = d("");
    const [importError, setImportError] = d(null);
    const [knownTotalPage2, setKnownTotalPage] = d(() => getKnownTotalPage());
    h(() => subscribe(() => setAppState(getState())), []);
    h(() => {
      setKnownTotalPage(getKnownTotalPage());
    }, [panelOpen]);
    h(() => {
      if (panelOpen) void resyncFromStorage();
    }, [panelOpen]);
    const togglePanel = q(() => setPanelOpen((v2) => !v2), []);
    const closePanel = q(() => setPanelOpen(false), []);
    const startRun = q((handle) => {
      setActiveRun(handle);
      setRunError(null);
      void handle.done.then((result) => {
        setActiveRun(null);
        setProgress(null);
        setKnownTotalPage(getKnownTotalPage());
        if (!result.ok) setRunError(result.error);
      });
    }, []);
    const doLoadAll = q(() => startRun(loadAll((p2) => setProgress(p2))), [startRun]);
    const doJumpBottom = q(() => jumpToBottom(), []);
    const doLoadUpTo = q(
      (targetPage) => startRun(loadUpTo(targetPage, (p2) => setProgress(p2))),
      [startRun]
    );
    const doJumpTitle = q(() => {
      if (!jumpTitleValue.trim()) return;
      startRun(jumpToTitle(jumpTitleValue, (p2) => setProgress(p2)));
    }, [jumpTitleValue, startRun]);
    const cancelRun = q(() => activeRun == null ? void 0 : activeRun.cancel(), [activeRun]);
    const tickPages = knownTotalPage2 ? computeTickPages(knownTotalPage2) : [];
    const toggleFilterMedium$1 = q((medium) => toggleFilterMedium(medium), []);
    const toggleExcludeAppOnly$1 = q(() => toggleExcludeAppOnly(), []);
    const toggleExcludeDuplicates$1 = q(() => toggleExcludeDuplicates(), []);
    const [exportOutput, setExportOutput] = d("");
    const doExport = q(() => {
      setExportOutput(doExportText());
      void doExportFile();
    }, []);
    const [importSuccess, setImportSuccess] = d(false);
    const flashImportSuccess = q(() => {
      setImportSuccess(true);
      setTimeout(() => setImportSuccess(false), 1500);
    }, []);
    const doImportText$1 = q(() => {
      const result = doImportText(importText);
      if (!result.ok) {
        setImportError(result.error);
        return;
      }
      setImportError(null);
      setImportText("");
      flashImportSuccess();
    }, [importText, flashImportSuccess]);
    const doImportFile$1 = q(
      async (file) => {
        const result = await doImportFile(file);
        if (!result.ok) {
          setImportError(result.error);
          return;
        }
        setImportError(null);
        flashImportSuccess();
      },
      [flashImportSuccess]
    );
    const toggleSavedStar = q(
      (item) => toggleStar(item),
      []
    );
    const deleteAllSaved$1 = q(() => deleteAllSaved(), []);
    const copyTitle = q((title) => {
      var _a;
      return (_a = navigator.clipboard) == null ? void 0 : _a.writeText(title).catch(() => void 0);
    }, []);
    const setSavedViewMode$1 = q((mode) => setSavedViewMode(mode), []);
    const setSavedGridColumns$1 = q((columns) => setSavedGridColumns(columns), []);
    return {
      appState,
      panelOpen,
      togglePanel,
      closePanel,
      progress,
      runError,
      isRunning: activeRun !== null,
      cancelRun,
      doLoadAll,
      doJumpBottom,
      knownTotalPage: knownTotalPage2,
      tickPages,
      doLoadUpTo,
      jumpTitleValue,
      setJumpTitleValue,
      doJumpTitle,
      toggleFilterMedium: toggleFilterMedium$1,
      toggleExcludeAppOnly: toggleExcludeAppOnly$1,
      toggleExcludeDuplicates: toggleExcludeDuplicates$1,
      savedItems: getState().saved_items.filter((i2) => i2.deleted_at === null),
      toggleSavedStar,
      deleteAllSaved: deleteAllSaved$1,
      copyTitle,
      savedViewMode: getSavedViewMode(),
      savedGridColumns: getSavedGridColumns(),
      setSavedViewMode: setSavedViewMode$1,
      setSavedGridColumns: setSavedGridColumns$1,
      lastViewedKey: (() => {
        var _a;
        const key = genreKeyFromUrl();
        return key ? ((_a = appState.last_viewed[key]) == null ? void 0 : _a.product_key) ?? null : null;
      })(),
      exportOutput,
      doExport,
      importText,
      setImportText,
      doImportText: doImportText$1,
      doImportFile: doImportFile$1,
      importError,
      importSuccess
    };
  }
  function StarOutlineIcon() {
    return /* @__PURE__ */ u$1("svg", { viewBox: "0 0 24 24", width: "15", height: "15", "aria-hidden": "true", children: /* @__PURE__ */ u$1(
      "path",
      {
        d: "M12 3.5l2.47 5.01 5.53.8-4 3.9.94 5.5L12 16.9l-4.94 2.6.94-5.5-4-3.9 5.53-.8L12 3.5z",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": "1.6",
        "stroke-linejoin": "round"
      },
      void 0,
      false,
      {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
        lineNumber: 7,
        columnNumber: 7
      },
      this
    ) }, void 0, false, {
      fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
      lineNumber: 6,
      columnNumber: 5
    }, this);
  }
  function StarFilledIcon() {
    return /* @__PURE__ */ u$1("svg", { viewBox: "0 0 24 24", width: "15", height: "15", "aria-hidden": "true", children: /* @__PURE__ */ u$1(
      "path",
      {
        d: "M12 3.5l2.47 5.01 5.53.8-4 3.9.94 5.5L12 16.9l-4.94 2.6.94-5.5-4-3.9 5.53-.8L12 3.5z",
        fill: "currentColor",
        stroke: "none"
      },
      void 0,
      false,
      {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
        lineNumber: 21,
        columnNumber: 7
      },
      this
    ) }, void 0, false, {
      fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
      lineNumber: 20,
      columnNumber: 5
    }, this);
  }
  function CloseIcon() {
    return /* @__PURE__ */ u$1("svg", { viewBox: "0 0 24 24", width: "16", height: "16", "aria-hidden": "true", children: [
      /* @__PURE__ */ u$1("line", { x1: "6", y1: "6", x2: "18", y2: "18", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round" }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
        lineNumber: 42,
        columnNumber: 7
      }, this),
      /* @__PURE__ */ u$1("line", { x1: "18", y1: "6", x2: "6", y2: "18", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round" }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
        lineNumber: 43,
        columnNumber: 7
      }, this)
    ] }, void 0, true, {
      fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
      lineNumber: 41,
      columnNumber: 5
    }, this);
  }
  function CopyIcon() {
    return /* @__PURE__ */ u$1("svg", { viewBox: "0 0 24 24", width: "15", height: "15", "aria-hidden": "true", children: [
      /* @__PURE__ */ u$1("rect", { x: "8", y: "8", width: "12", height: "12", rx: "1.5", fill: "none", stroke: "currentColor", "stroke-width": "1.6" }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
        lineNumber: 51,
        columnNumber: 7
      }, this),
      /* @__PURE__ */ u$1(
        "path",
        {
          d: "M5.5 15.5h-1a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v1",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "1.6",
          "stroke-linecap": "round"
        },
        void 0,
        false,
        {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
          lineNumber: 52,
          columnNumber: 7
        },
        this
      )
    ] }, void 0, true, {
      fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
      lineNumber: 50,
      columnNumber: 5
    }, this);
  }
  function CheckIcon() {
    return /* @__PURE__ */ u$1("svg", { viewBox: "0 0 24 24", width: "15", height: "15", "aria-hidden": "true", children: /* @__PURE__ */ u$1(
      "path",
      {
        d: "M5 12.5l4.5 4.5L19 7",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": "1.8",
        "stroke-linecap": "round",
        "stroke-linejoin": "round"
      },
      void 0,
      false,
      {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
        lineNumber: 66,
        columnNumber: 7
      },
      this
    ) }, void 0, false, {
      fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
      lineNumber: 65,
      columnNumber: 5
    }, this);
  }
  function GridIcon() {
    return /* @__PURE__ */ u$1("svg", { viewBox: "0 0 24 24", width: "14", height: "14", "aria-hidden": "true", children: [
      /* @__PURE__ */ u$1("rect", { x: "4", y: "4", width: "7", height: "7", rx: "1", fill: "none", stroke: "currentColor", "stroke-width": "1.6" }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
        lineNumber: 81,
        columnNumber: 7
      }, this),
      /* @__PURE__ */ u$1("rect", { x: "13", y: "4", width: "7", height: "7", rx: "1", fill: "none", stroke: "currentColor", "stroke-width": "1.6" }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
        lineNumber: 82,
        columnNumber: 7
      }, this),
      /* @__PURE__ */ u$1("rect", { x: "4", y: "13", width: "7", height: "7", rx: "1", fill: "none", stroke: "currentColor", "stroke-width": "1.6" }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
        lineNumber: 83,
        columnNumber: 7
      }, this),
      /* @__PURE__ */ u$1("rect", { x: "13", y: "13", width: "7", height: "7", rx: "1", fill: "none", stroke: "currentColor", "stroke-width": "1.6" }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
        lineNumber: 84,
        columnNumber: 7
      }, this)
    ] }, void 0, true, {
      fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
      lineNumber: 80,
      columnNumber: 5
    }, this);
  }
  function MoreIcon() {
    return /* @__PURE__ */ u$1("svg", { viewBox: "0 0 24 24", width: "16", height: "16", "aria-hidden": "true", children: [
      /* @__PURE__ */ u$1("circle", { cx: "12", cy: "5", r: "1.6", fill: "currentColor" }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
        lineNumber: 92,
        columnNumber: 7
      }, this),
      /* @__PURE__ */ u$1("circle", { cx: "12", cy: "12", r: "1.6", fill: "currentColor" }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
        lineNumber: 93,
        columnNumber: 7
      }, this),
      /* @__PURE__ */ u$1("circle", { cx: "12", cy: "19", r: "1.6", fill: "currentColor" }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
        lineNumber: 94,
        columnNumber: 7
      }, this)
    ] }, void 0, true, {
      fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
      lineNumber: 91,
      columnNumber: 5
    }, this);
  }
  function TrashIcon() {
    return /* @__PURE__ */ u$1("svg", { viewBox: "0 0 24 24", width: "14", height: "14", "aria-hidden": "true", children: [
      /* @__PURE__ */ u$1(
        "path",
        {
          d: "M5 7h14M9.5 7V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v2M18 7l-.8 12.1a2 2 0 0 1-2 1.9H8.8a2 2 0 0 1-2-1.9L6 7",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "1.6",
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        },
        void 0,
        false,
        {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
          lineNumber: 102,
          columnNumber: 7
        },
        this
      ),
      /* @__PURE__ */ u$1("line", { x1: "10", y1: "11", x2: "10", y2: "16.5", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round" }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
        lineNumber: 110,
        columnNumber: 7
      }, this),
      /* @__PURE__ */ u$1("line", { x1: "14", y1: "11", x2: "14", y2: "16.5", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round" }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
        lineNumber: 111,
        columnNumber: 7
      }, this)
    ] }, void 0, true, {
      fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
      lineNumber: 101,
      columnNumber: 5
    }, this);
  }
  function ListIcon() {
    return /* @__PURE__ */ u$1("svg", { viewBox: "0 0 24 24", width: "14", height: "14", "aria-hidden": "true", children: [
      /* @__PURE__ */ u$1("line", { x1: "4", y1: "6", x2: "20", y2: "6", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round" }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
        lineNumber: 119,
        columnNumber: 7
      }, this),
      /* @__PURE__ */ u$1("line", { x1: "4", y1: "12", x2: "20", y2: "12", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round" }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
        lineNumber: 120,
        columnNumber: 7
      }, this),
      /* @__PURE__ */ u$1("line", { x1: "4", y1: "18", x2: "20", y2: "18", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round" }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
        lineNumber: 121,
        columnNumber: 7
      }, this)
    ] }, void 0, true, {
      fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/icons.tsx",
      lineNumber: 118,
      columnNumber: 5
    }, this);
  }
  const MEDIUM_LABEL = { manga: "漫画", novel: "ノベル", webtoon: "Webtoon" };
  const MEDIA = ["manga", "novel", "webtoon"];
  const SAVED_GRID_COLUMNS = [2, 3, 4];
  function App() {
    const s2 = usePikkomaState();
    return /* @__PURE__ */ u$1(S, { children: [
      /* @__PURE__ */ u$1(
        "button",
        {
          type: "button",
          class: "pk-launch",
          "data-testid": "pk-launch",
          "aria-haspopup": "dialog",
          "aria-expanded": s2.panelOpen,
          "aria-label": s2.panelOpen ? "ピッコマ拡張パネルを閉じる" : "ピッコマ拡張パネルを開く",
          onClick: s2.togglePanel,
          children: /* @__PURE__ */ u$1(StarOutlineIcon, {}, void 0, false, {
            fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
            lineNumber: 35,
            columnNumber: 9
          }, this)
        },
        void 0,
        false,
        {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 26,
          columnNumber: 7
        },
        this
      ),
      s2.panelOpen ? /* @__PURE__ */ u$1(Panel, { state: s2 }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
        lineNumber: 37,
        columnNumber: 22
      }, this) : null
    ] }, void 0, true, {
      fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
      lineNumber: 25,
      columnNumber: 5
    }, this);
  }
  function Panel({ state: s2 }) {
    _(() => {
      const onKeyDown = (e2) => {
        if (e2.key === "Escape") s2.closePanel();
      };
      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
    }, [s2.closePanel]);
    return /* @__PURE__ */ u$1("div", { class: "pk-panel", "data-testid": "pk-panel", role: "dialog", "aria-label": "ピッコマ拡張パネル", children: [
      /* @__PURE__ */ u$1("header", { class: "pk-panel__header", children: [
        /* @__PURE__ */ u$1("h2", { class: "pk-panel__title", children: "ピッコマ拡張" }, void 0, false, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 54,
          columnNumber: 9
        }, this),
        /* @__PURE__ */ u$1("div", { class: "pk-status", children: [
          /* @__PURE__ */ u$1("span", { class: "pk-status__dot pk-status__dot--done", "aria-hidden": "true" }, void 0, false, {
            fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
            lineNumber: 56,
            columnNumber: 11
          }, this),
          /* @__PURE__ */ u$1("span", { children: "ローカル保存" }, void 0, false, {
            fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
            lineNumber: 57,
            columnNumber: 11
          }, this)
        ] }, void 0, true, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 55,
          columnNumber: 9
        }, this),
        /* @__PURE__ */ u$1(DataMenu, { state: s2 }, void 0, false, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 59,
          columnNumber: 9
        }, this),
        /* @__PURE__ */ u$1("button", { type: "button", class: "pk-panel__close", "aria-label": "パネルを閉じる", onClick: s2.closePanel, children: /* @__PURE__ */ u$1(CloseIcon, {}, void 0, false, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 61,
          columnNumber: 11
        }, this) }, void 0, false, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 60,
          columnNumber: 9
        }, this)
      ] }, void 0, true, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
        lineNumber: 53,
        columnNumber: 7
      }, this),
      /* @__PURE__ */ u$1("div", { class: "pk-panel__body", children: [
        /* @__PURE__ */ u$1("div", { class: "pk-panel__section pk-panel__section--filters", children: /* @__PURE__ */ u$1("div", { class: "pk-chips", role: "group", "aria-label": "表示する媒体", children: [
          MEDIA.map((medium) => /* @__PURE__ */ u$1(
            "button",
            {
              type: "button",
              class: `pk-chip${s2.appState.settings.filters.show[medium] ? " is-active" : ""}`,
              "data-testid": `pk-filter-${medium}`,
              "aria-pressed": s2.appState.settings.filters.show[medium],
              onClick: () => s2.toggleFilterMedium(medium),
              children: MEDIUM_LABEL[medium]
            },
            medium,
            false,
            {
              fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
              lineNumber: 70,
              columnNumber: 15
            },
            this
          )),
          /* @__PURE__ */ u$1(
            "button",
            {
              type: "button",
              class: `pk-chip pk-chip--ghost${s2.appState.settings.filters.excludeAppOnly ? " is-active" : ""}`,
              "data-testid": "pk-filter-apponly",
              "aria-pressed": s2.appState.settings.filters.excludeAppOnly,
              onClick: s2.toggleExcludeAppOnly,
              children: "アプリ限定除外"
            },
            void 0,
            false,
            {
              fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
              lineNumber: 81,
              columnNumber: 13
            },
            this
          ),
          /* @__PURE__ */ u$1(
            "button",
            {
              type: "button",
              class: `pk-chip pk-chip--ghost${s2.appState.settings.filters.excludeDuplicates ? " is-active" : ""}`,
              "data-testid": "pk-filter-duplicates",
              "aria-pressed": s2.appState.settings.filters.excludeDuplicates,
              onClick: s2.toggleExcludeDuplicates,
              children: "重複を除外"
            },
            void 0,
            false,
            {
              fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
              lineNumber: 90,
              columnNumber: 13
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 68,
          columnNumber: 11
        }, this) }, void 0, false, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 67,
          columnNumber: 9
        }, this),
        /* @__PURE__ */ u$1("div", { class: "pk-panel__section pk-panel__section--actions", children: [
          /* @__PURE__ */ u$1(
            "button",
            {
              type: "button",
              class: "pk-btn pk-btn--primary",
              "data-testid": "pk-load-all",
              disabled: s2.isRunning,
              onClick: s2.doLoadAll,
              children: "全件ロード"
            },
            void 0,
            false,
            {
              fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
              lineNumber: 103,
              columnNumber: 11
            },
            this
          ),
          /* @__PURE__ */ u$1("button", { type: "button", class: "pk-btn", "data-testid": "pk-jump-bottom", onClick: s2.doJumpBottom, children: "最下部へ" }, void 0, false, {
            fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
            lineNumber: 112,
            columnNumber: 11
          }, this),
          /* @__PURE__ */ u$1("label", { class: "pk-jumpto", children: [
            /* @__PURE__ */ u$1("span", { children: "作品名でジャンプ" }, void 0, false, {
              fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
              lineNumber: 116,
              columnNumber: 13
            }, this),
            /* @__PURE__ */ u$1(
              "input",
              {
                class: "pk-jumpto__input pk-jumpto__input--title",
                type: "text",
                inputMode: "search",
                "aria-label": "ジャンプ先の作品タイトル",
                "data-testid": "pk-jump-title-input",
                placeholder: "作品タイトル",
                value: s2.jumpTitleValue,
                disabled: s2.isRunning,
                onInput: (e2) => s2.setJumpTitleValue(e2.target.value),
                onKeyDown: (e2) => {
                  if (e2.key === "Enter") s2.doJumpTitle();
                }
              },
              void 0,
              false,
              {
                fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
                lineNumber: 117,
                columnNumber: 13
              },
              this
            )
          ] }, void 0, true, {
            fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
            lineNumber: 115,
            columnNumber: 11
          }, this),
          /* @__PURE__ */ u$1(
            "button",
            {
              type: "button",
              class: "pk-btn",
              "data-testid": "pk-jump-title",
              disabled: s2.isRunning || !s2.jumpTitleValue.trim(),
              onClick: s2.doJumpTitle,
              children: "ジャンプ"
            },
            void 0,
            false,
            {
              fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
              lineNumber: 132,
              columnNumber: 11
            },
            this
          ),
          s2.isRunning ? /* @__PURE__ */ u$1("span", { class: "pk-count", "data-testid": "pk-progress", children: [
            s2.progress ? `${s2.progress.page} / ${s2.progress.totalPage} ページ取得中（${s2.progress.loadedCount} / ${s2.progress.totalCount} 作品）` : "取得中…",
            /* @__PURE__ */ u$1("button", { type: "button", class: "pk-link", "data-testid": "pk-cancel-run", onClick: s2.cancelRun, children: "キャンセル" }, void 0, false, {
              fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
              lineNumber: 146,
              columnNumber: 15
            }, this)
          ] }, void 0, true, {
            fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
            lineNumber: 142,
            columnNumber: 13
          }, this) : null
        ] }, void 0, true, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 102,
          columnNumber: 9
        }, this),
        s2.knownTotalPage !== null && s2.knownTotalPage > 1 ? /* @__PURE__ */ u$1("div", { class: "pk-panel__section pk-panel__section--range", children: [
          /* @__PURE__ */ u$1("span", { class: "pk-range__label", children: [
            "指定ページまでロード（全 ",
            s2.knownTotalPage,
            " ページ）"
          ] }, void 0, true, {
            fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
            lineNumber: 155,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ u$1("div", { class: "pk-range__ticks", role: "group", "aria-label": "ロードするページを選択", children: s2.tickPages.map((page) => /* @__PURE__ */ u$1(
            "button",
            {
              type: "button",
              class: "pk-range__tick",
              "data-testid": "pk-range-tick",
              disabled: s2.isRunning,
              onClick: () => s2.doLoadUpTo(page),
              children: page
            },
            page,
            false,
            {
              fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
              lineNumber: 158,
              columnNumber: 17
            },
            this
          )) }, void 0, false, {
            fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
            lineNumber: 156,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 154,
          columnNumber: 11
        }, this) : null,
        s2.runError ? /* @__PURE__ */ u$1("div", { class: "pk-panel__section pk-panel__section--error", role: "alert", "data-testid": "pk-run-error", children: /* @__PURE__ */ u$1("span", { children: s2.runError }, void 0, false, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 175,
          columnNumber: 13
        }, this) }, void 0, false, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 174,
          columnNumber: 11
        }, this) : null,
        /* @__PURE__ */ u$1(SavedList, { state: s2 }, void 0, false, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 179,
          columnNumber: 9
        }, this)
      ] }, void 0, true, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
        lineNumber: 66,
        columnNumber: 7
      }, this)
    ] }, void 0, true, {
      fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
      lineNumber: 52,
      columnNumber: 5
    }, this);
  }
  function DataMenu({ state: s2 }) {
    const [open, setOpen] = d(false);
    const [textImportOpen, setTextImportOpen] = d(false);
    const menuRef = A(null);
    const triggerRef = A(null);
    const fileInputRef = A(null);
    _(() => {
      if (!open) return;
      const onPointerDown = (e2) => {
        const path = e2.composedPath();
        if (menuRef.current && path.includes(menuRef.current)) return;
        if (triggerRef.current && path.includes(triggerRef.current)) return;
        setOpen(false);
      };
      document.addEventListener("mousedown", onPointerDown);
      return () => document.removeEventListener("mousedown", onPointerDown);
    }, [open]);
    return /* @__PURE__ */ u$1("div", { class: "pk-data-menu", children: [
      /* @__PURE__ */ u$1(
        "button",
        {
          ref: triggerRef,
          type: "button",
          class: "pk-panel__close",
          "data-testid": "pk-data-menu-trigger",
          "aria-haspopup": "menu",
          "aria-expanded": open,
          "aria-label": "エクスポート/インポート",
          onClick: () => setOpen((v2) => !v2),
          children: /* @__PURE__ */ u$1(MoreIcon, {}, void 0, false, {
            fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
            lineNumber: 223,
            columnNumber: 9
          }, this)
        },
        void 0,
        false,
        {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 213,
          columnNumber: 7
        },
        this
      ),
      open ? /* @__PURE__ */ u$1("div", { ref: menuRef, class: "pk-data-menu__popover", role: "menu", "data-testid": "pk-data-menu", children: [
        /* @__PURE__ */ u$1("button", { type: "button", class: "pk-data-menu__item", "data-testid": "pk-export", onClick: s2.doExport, children: "エクスポート" }, void 0, false, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 227,
          columnNumber: 11
        }, this),
        s2.exportOutput ? /* @__PURE__ */ u$1(
          "textarea",
          {
            class: "pk-io__textarea",
            "data-testid": "pk-export-output",
            readOnly: true,
            value: s2.exportOutput
          },
          void 0,
          false,
          {
            fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
            lineNumber: 231,
            columnNumber: 13
          },
          this
        ) : null,
        /* @__PURE__ */ u$1(
          "button",
          {
            type: "button",
            class: "pk-data-menu__item",
            "data-testid": "pk-import-file-trigger",
            onClick: () => {
              var _a;
              return (_a = fileInputRef.current) == null ? void 0 : _a.click();
            },
            children: "インポート（ファイル）"
          },
          void 0,
          false,
          {
            fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
            lineNumber: 239,
            columnNumber: 11
          },
          this
        ),
        /* @__PURE__ */ u$1(
          "input",
          {
            ref: fileInputRef,
            type: "file",
            accept: ".json,application/json",
            "data-testid": "pk-import-file-input",
            style: { display: "none" },
            onChange: (e2) => {
              var _a;
              const file = (_a = e2.target.files) == null ? void 0 : _a[0];
              if (file) void s2.doImportFile(file);
              e2.target.value = "";
            }
          },
          void 0,
          false,
          {
            fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
            lineNumber: 247,
            columnNumber: 11
          },
          this
        ),
        /* @__PURE__ */ u$1(
          "button",
          {
            type: "button",
            class: "pk-data-menu__item",
            "data-testid": "pk-import-text-toggle",
            "aria-expanded": textImportOpen,
            onClick: () => setTextImportOpen((v2) => !v2),
            children: "テキストから取り込み"
          },
          void 0,
          false,
          {
            fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
            lineNumber: 260,
            columnNumber: 11
          },
          this
        ),
        textImportOpen ? /* @__PURE__ */ u$1("div", { class: "pk-data-menu__expand", children: [
          /* @__PURE__ */ u$1(
            "textarea",
            {
              class: "pk-io__textarea",
              "data-testid": "pk-import-input",
              placeholder: "JSON を貼り付け",
              value: s2.importText,
              onInput: (e2) => s2.setImportText(e2.target.value)
            },
            void 0,
            false,
            {
              fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
              lineNumber: 271,
              columnNumber: 15
            },
            this
          ),
          /* @__PURE__ */ u$1(
            "button",
            {
              type: "button",
              class: "pk-btn",
              "data-testid": "pk-import-apply",
              onClick: s2.doImportText,
              children: "取り込み"
            },
            void 0,
            false,
            {
              fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
              lineNumber: 278,
              columnNumber: 15
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 270,
          columnNumber: 13
        }, this) : null,
        s2.importError ? /* @__PURE__ */ u$1("p", { class: "pk-io__error", children: s2.importError }, void 0, false, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 288,
          columnNumber: 28
        }, this) : null,
        s2.importSuccess ? /* @__PURE__ */ u$1("p", { class: "pk-io__success", "data-testid": "pk-import-success", children: "取り込みました" }, void 0, false, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 290,
          columnNumber: 13
        }, this) : null
      ] }, void 0, true, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
        lineNumber: 226,
        columnNumber: 9
      }, this) : null
    ] }, void 0, true, {
      fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
      lineNumber: 212,
      columnNumber: 5
    }, this);
  }
  function SavedList({ state: s2 }) {
    const [confirmingDeleteAll, setConfirmingDeleteAll] = d(false);
    const doDeleteAll = () => {
      s2.deleteAllSaved();
      setConfirmingDeleteAll(false);
    };
    return /* @__PURE__ */ u$1("section", { class: "pk-panel__section pk-panel__section--saved", "data-testid": "pk-saved-list", "aria-label": "保存作品", children: [
      /* @__PURE__ */ u$1("div", { class: "pk-panel__saved-header", children: [
        /* @__PURE__ */ u$1("h3", { class: "pk-panel__saved-heading", children: [
          "保存一覧（",
          s2.savedItems.length,
          "）"
        ] }, void 0, true, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 311,
          columnNumber: 9
        }, this),
        s2.savedItems.length > 0 ? /* @__PURE__ */ u$1("div", { class: "pk-panel__saved-header-actions", children: [
          /* @__PURE__ */ u$1("div", { class: "pk-saved-view-controls", role: "group", "aria-label": "保存一覧の表示形式", children: [
            /* @__PURE__ */ u$1(
              "button",
              {
                type: "button",
                class: `pk-icon-btn${s2.savedViewMode === "grid" ? " is-active" : ""}`,
                "data-testid": "pk-saved-view-grid",
                "aria-label": "グリッド表示",
                "aria-pressed": s2.savedViewMode === "grid",
                onClick: () => s2.setSavedViewMode("grid"),
                children: /* @__PURE__ */ u$1(GridIcon, {}, void 0, false, {
                  fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
                  lineNumber: 324,
                  columnNumber: 17
                }, this)
              },
              void 0,
              false,
              {
                fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
                lineNumber: 316,
                columnNumber: 15
              },
              this
            ),
            /* @__PURE__ */ u$1(
              "button",
              {
                type: "button",
                class: `pk-icon-btn${s2.savedViewMode === "list" ? " is-active" : ""}`,
                "data-testid": "pk-saved-view-list",
                "aria-label": "リスト表示",
                "aria-pressed": s2.savedViewMode === "list",
                onClick: () => s2.setSavedViewMode("list"),
                children: /* @__PURE__ */ u$1(ListIcon, {}, void 0, false, {
                  fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
                  lineNumber: 334,
                  columnNumber: 17
                }, this)
              },
              void 0,
              false,
              {
                fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
                lineNumber: 326,
                columnNumber: 15
              },
              this
            ),
            s2.savedViewMode === "grid" ? SAVED_GRID_COLUMNS.map((n2) => /* @__PURE__ */ u$1(
              "button",
              {
                type: "button",
                class: `pk-size-btn${s2.savedGridColumns === n2 ? " is-active" : ""}`,
                "data-testid": `pk-saved-columns-${n2}`,
                "aria-label": `${n2}列表示`,
                "aria-pressed": s2.savedGridColumns === n2,
                onClick: () => s2.setSavedGridColumns(n2),
                children: n2
              },
              n2,
              false,
              {
                fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
                lineNumber: 338,
                columnNumber: 21
              },
              this
            )) : null
          ] }, void 0, true, {
            fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
            lineNumber: 315,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ u$1(
            "button",
            {
              type: "button",
              class: "pk-icon-btn pk-icon-btn--danger",
              "data-testid": "pk-saved-delete-all-trigger",
              "aria-label": "保存一覧を全て削除",
              "aria-expanded": confirmingDeleteAll,
              onClick: () => setConfirmingDeleteAll(true),
              children: /* @__PURE__ */ u$1(TrashIcon, {}, void 0, false, {
                fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
                lineNumber: 360,
                columnNumber: 15
              }, this)
            },
            void 0,
            false,
            {
              fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
              lineNumber: 352,
              columnNumber: 13
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 314,
          columnNumber: 11
        }, this) : null
      ] }, void 0, true, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
        lineNumber: 310,
        columnNumber: 7
      }, this),
      confirmingDeleteAll ? /* @__PURE__ */ u$1(
        "div",
        {
          class: "pk-confirm-banner",
          role: "alertdialog",
          "aria-label": "保存作品を全て削除しますか",
          "data-testid": "pk-saved-delete-all-confirm",
          children: [
            /* @__PURE__ */ u$1("p", { class: "pk-confirm-banner__text", children: "保存した作品を全て削除します。この操作は取り消せません。" }, void 0, false, {
              fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
              lineNumber: 373,
              columnNumber: 11
            }, this),
            /* @__PURE__ */ u$1("div", { class: "pk-confirm-banner__actions", children: [
              /* @__PURE__ */ u$1(
                "button",
                {
                  type: "button",
                  class: "pk-btn",
                  "data-testid": "pk-saved-delete-all-cancel",
                  onClick: () => setConfirmingDeleteAll(false),
                  children: "キャンセル"
                },
                void 0,
                false,
                {
                  fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
                  lineNumber: 375,
                  columnNumber: 13
                },
                this
              ),
              /* @__PURE__ */ u$1(
                "button",
                {
                  type: "button",
                  class: "pk-btn pk-btn--danger",
                  "data-testid": "pk-saved-delete-all-confirm-yes",
                  onClick: doDeleteAll,
                  children: "全て削除する"
                },
                void 0,
                false,
                {
                  fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
                  lineNumber: 383,
                  columnNumber: 13
                },
                this
              )
            ] }, void 0, true, {
              fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
              lineNumber: 374,
              columnNumber: 11
            }, this)
          ]
        },
        void 0,
        true,
        {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 367,
          columnNumber: 9
        },
        this
      ) : null,
      s2.savedItems.length === 0 ? /* @__PURE__ */ u$1("p", { class: "pk-panel__saved-empty", children: "保存した作品はまだありません。" }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
        lineNumber: 396,
        columnNumber: 9
      }, this) : /* @__PURE__ */ u$1(
        "div",
        {
          class: `pk-saved-grid${s2.savedViewMode === "list" ? " pk-saved-grid--list" : ""}`,
          "data-columns": s2.savedViewMode === "grid" ? s2.savedGridColumns : void 0,
          children: s2.savedItems.map((item) => /* @__PURE__ */ u$1(SavedCard, { item, state: s2 }, `${item.product_key}:${item.list_type}`, false, {
            fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
            lineNumber: 403,
            columnNumber: 13
          }, this))
        },
        void 0,
        false,
        {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 398,
          columnNumber: 9
        },
        this
      )
    ] }, void 0, true, {
      fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
      lineNumber: 309,
      columnNumber: 5
    }, this);
  }
  function SavedCard({ item, state: s2 }) {
    const [copied, setCopied] = d(false);
    const unstar = () => s2.toggleSavedStar({
      product_key: item.product_key,
      list_type: item.list_type,
      title: item.title,
      url: item.url,
      thumbnail_url: item.thumbnail_url
    });
    const copy = () => {
      void s2.copyTitle(item.title);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    };
    return /* @__PURE__ */ u$1("article", { class: "pk-card", "data-testid": "pk-card", "data-product-key": item.product_key, children: [
      /* @__PURE__ */ u$1("div", { class: "pk-card__thumb", children: [
        /* @__PURE__ */ u$1("a", { href: item.url, target: "_blank", rel: "noopener", children: item.thumbnail_url ? /* @__PURE__ */ u$1("img", { src: item.thumbnail_url, alt: "" }, void 0, false, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 434,
          columnNumber: 33
        }, this) : null }, void 0, false, {
          fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
          lineNumber: 433,
          columnNumber: 9
        }, this),
        /* @__PURE__ */ u$1(
          "button",
          {
            type: "button",
            class: "pk-overlay__badge pk-overlay__badge--star is-active",
            "data-testid": "pk-saved-unstar",
            "aria-pressed": "true",
            "aria-label": "お気に入りから外す",
            onClick: unstar,
            children: /* @__PURE__ */ u$1(StarFilledIcon, {}, void 0, false, {
              fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
              lineNumber: 444,
              columnNumber: 11
            }, this)
          },
          void 0,
          false,
          {
            fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
            lineNumber: 436,
            columnNumber: 9
          },
          this
        ),
        /* @__PURE__ */ u$1(
          "button",
          {
            type: "button",
            class: "pk-overlay__badge pk-overlay__badge--copy",
            "data-testid": "pk-saved-copy",
            "aria-label": "タイトルをコピー",
            onClick: copy,
            children: copied ? /* @__PURE__ */ u$1(CheckIcon, {}, void 0, false, {
              fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
              lineNumber: 453,
              columnNumber: 21
            }, this) : /* @__PURE__ */ u$1(CopyIcon, {}, void 0, false, {
              fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
              lineNumber: 453,
              columnNumber: 37
            }, this)
          },
          void 0,
          false,
          {
            fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
            lineNumber: 446,
            columnNumber: 9
          },
          this
        )
      ] }, void 0, true, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
        lineNumber: 432,
        columnNumber: 7
      }, this),
      /* @__PURE__ */ u$1("div", { class: "pk-card__body", children: /* @__PURE__ */ u$1("p", { class: "pk-card__title", children: /* @__PURE__ */ u$1("a", { href: item.url, target: "_blank", rel: "noopener", children: item.title }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
        lineNumber: 458,
        columnNumber: 11
      }, this) }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
        lineNumber: 457,
        columnNumber: 9
      }, this) }, void 0, false, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
        lineNumber: 456,
        columnNumber: 7
      }, this),
      /* @__PURE__ */ u$1("div", { class: "pk-card__list-actions", children: [
        /* @__PURE__ */ u$1(
          "button",
          {
            type: "button",
            class: "pk-overlay__badge pk-overlay__badge--star is-active",
            "data-testid": "pk-saved-unstar-list",
            "aria-pressed": "true",
            "aria-label": "お気に入りから外す",
            onClick: unstar,
            children: /* @__PURE__ */ u$1(StarFilledIcon, {}, void 0, false, {
              fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
              lineNumber: 474,
              columnNumber: 11
            }, this)
          },
          void 0,
          false,
          {
            fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
            lineNumber: 466,
            columnNumber: 9
          },
          this
        ),
        /* @__PURE__ */ u$1(
          "button",
          {
            type: "button",
            class: "pk-overlay__badge pk-overlay__badge--copy",
            "data-testid": "pk-saved-copy-list",
            "aria-label": "タイトルをコピー",
            onClick: copy,
            children: copied ? /* @__PURE__ */ u$1(CheckIcon, {}, void 0, false, {
              fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
              lineNumber: 483,
              columnNumber: 21
            }, this) : /* @__PURE__ */ u$1(CopyIcon, {}, void 0, false, {
              fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
              lineNumber: 483,
              columnNumber: 37
            }, this)
          },
          void 0,
          false,
          {
            fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
            lineNumber: 476,
            columnNumber: 9
          },
          this
        )
      ] }, void 0, true, {
        fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
        lineNumber: 465,
        columnNumber: 7
      }, this)
    ] }, void 0, true, {
      fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/ui/App.tsx",
      lineNumber: 429,
      columnNumber: 5
    }, this);
  }
  const tokensCss = ':where(:host,.pk-scope){--pk-color-neutral-0: #ffffff;--pk-color-neutral-50: #f7f7f7;--pk-color-neutral-100: #ececec;--pk-color-neutral-200: #d9d9d9;--pk-color-neutral-300: #bfbfbf;--pk-color-neutral-400: #999999;--pk-color-neutral-500: #757575;--pk-color-neutral-600: #545454;--pk-color-neutral-700: #383838;--pk-color-neutral-800: #242424;--pk-color-neutral-900: #161616;--pk-color-accent-100: #fbf8df;--pk-color-accent-600: #847201;--pk-color-accent-700: #6f6101;--pk-color-accent-800: #5b4f01;--pk-color-accent-bright: #fddd09;--pk-color-accent-on: #ffffff;--pk-color-accent-on-bright: var(--pk-color-neutral-900);--pk-color-danger-100: #fbe7e4;--pk-color-danger-600: #b3372b;--pk-color-danger-on: #ffffff;--pk-color-chrome-bg: var(--pk-color-neutral-900);--pk-color-chrome-bg-raised: var(--pk-color-neutral-800);--pk-color-chrome-border: var(--pk-color-neutral-700);--pk-color-chrome-text: var(--pk-color-neutral-50);--pk-color-chrome-text-muted: var(--pk-color-neutral-400);--pk-color-canvas-bg: var(--pk-color-neutral-50);--pk-color-card-bg: var(--pk-color-neutral-0);--pk-color-card-border: var(--pk-color-neutral-200);--pk-color-canvas-text: var(--pk-color-neutral-900);--pk-color-canvas-text-muted: var(--pk-color-neutral-600);--pk-color-overlay-scrim: rgba(22, 22, 22, .72);--pk-color-overlay-icon: var(--pk-color-neutral-0);--pk-color-overlay-icon-active: var(--pk-color-accent-bright);--pk-color-focus-ring: var(--pk-color-accent-600);--pk-font-family: -apple-system, BlinkMacSystemFont, "Hiragino Kaku Gothic ProN", "Hiragino Sans", "Segoe UI", Meiryo, system-ui, sans-serif;--pk-font-size-xs: 11px;--pk-font-size-sm: 13px;--pk-font-size-md: 15px;--pk-font-size-lg: 17px;--pk-line-height-tight: 1.25;--pk-line-height-normal: 1.5;--pk-font-weight-regular: 400;--pk-font-weight-medium: 500;--pk-font-weight-semibold: 600;--pk-space-1: 2px;--pk-space-2: 4px;--pk-space-3: 8px;--pk-space-4: 12px;--pk-space-5: 16px;--pk-space-6: 24px;--pk-space-7: 32px;--pk-space-8: 48px;--pk-radius-sm: 4px;--pk-radius-md: 8px;--pk-radius-lg: 14px;--pk-radius-full: 999px;--pk-shadow-panel: 0 4px 16px rgba(0, 0, 0, .28);--pk-shadow-card: 0 1px 2px rgba(0, 0, 0, .08);--pk-size-touch-min: 44px;--pk-size-launch-button: 48px;--pk-size-panel-width: 360px;--pk-size-panel-max-width: 92vw;--pk-size-panel-max-height: 78vh;--pk-size-overlay-badge: 28px;--pk-size-overlay-badge-inset: 6px;--pk-motion-fast: .12s;--pk-motion-normal: .2s;--pk-motion-spin: .9s;--pk-motion-ease: cubic-bezier(.2, 0, 0, 1);--pk-opacity-disabled: .45;--pk-z-overlay-root: 2147483000}';
  const panelCss = ':host{font-family:var(--pk-font-family)}:host *,:host *:before,:host *:after{box-sizing:border-box}.pk-launch{position:fixed;right:var(--pk-space-5);bottom:var(--pk-space-5);width:var(--pk-size-launch-button);height:var(--pk-size-launch-button);min-width:var(--pk-size-touch-min);min-height:var(--pk-size-touch-min);border-radius:var(--pk-radius-full);border:none;background:var(--pk-color-chrome-bg);color:var(--pk-color-chrome-text);box-shadow:var(--pk-shadow-panel);cursor:pointer;z-index:var(--pk-z-overlay-root);display:flex;align-items:center;justify-content:center}.pk-launch:hover{background:var(--pk-color-chrome-bg-raised)}.pk-launch svg{width:20px;height:20px}.pk-panel{position:fixed;right:var(--pk-space-5);bottom:var(--pk-space-5);width:var(--pk-size-panel-width);max-width:var(--pk-size-panel-max-width);max-height:var(--pk-size-panel-max-height);display:flex;flex-direction:column;border-radius:var(--pk-radius-lg);overflow:hidden;background:var(--pk-color-canvas-bg);box-shadow:var(--pk-shadow-panel);z-index:var(--pk-z-overlay-root)}.pk-panel__header{flex:none;display:flex;align-items:center;gap:var(--pk-space-3);padding:var(--pk-space-4) var(--pk-space-5);background:var(--pk-color-chrome-bg);color:var(--pk-color-chrome-text)}.pk-panel__title{margin:0;font-size:var(--pk-font-size-lg);font-weight:var(--pk-font-weight-semibold);line-height:var(--pk-line-height-tight)}.pk-panel__close{margin-left:auto;width:var(--pk-size-touch-min);height:var(--pk-size-touch-min);display:flex;align-items:center;justify-content:center;background:transparent;border:none;border-radius:var(--pk-radius-md);color:var(--pk-color-chrome-text-muted);cursor:pointer}.pk-panel__close:hover{background:var(--pk-color-chrome-bg-raised);color:var(--pk-color-chrome-text)}.pk-panel__body{flex:1 1 auto;overflow-y:auto;min-height:0}.pk-status{display:flex;align-items:center;gap:var(--pk-space-2);font-size:var(--pk-font-size-xs);color:var(--pk-color-chrome-text-muted)}.pk-status__dot{width:8px;height:8px;border-radius:var(--pk-radius-full);background:var(--pk-color-neutral-500);flex:none}.pk-status__dot--done{background:var(--pk-color-accent-600)}.pk-status__dot--error{background:var(--pk-color-danger-600)}.pk-panel__section{flex:none;padding:var(--pk-space-4) var(--pk-space-5);border-bottom:1px solid var(--pk-color-card-border)}.pk-chips{display:flex;flex-wrap:wrap;gap:var(--pk-space-2)}.pk-chip{min-height:var(--pk-size-touch-min);padding:var(--pk-space-2) var(--pk-space-4);border-radius:var(--pk-radius-full);border:1px solid var(--pk-color-card-border);background:var(--pk-color-card-bg);color:var(--pk-color-canvas-text-muted);font-size:var(--pk-font-size-sm);font-weight:var(--pk-font-weight-medium);cursor:pointer}.pk-chip:hover{border-color:var(--pk-color-accent-600)}.pk-panel__section--filters .pk-chip{padding-left:var(--pk-space-3);padding-right:var(--pk-space-3)}.pk-chip.is-active{background:var(--pk-color-accent-bright);border-color:var(--pk-color-accent-bright);color:var(--pk-color-accent-on-bright)}.pk-chip--ghost{color:var(--pk-color-canvas-text-muted)}.pk-btn{min-height:var(--pk-size-touch-min);padding:0 var(--pk-space-4);border-radius:var(--pk-radius-md);border:1px solid var(--pk-color-card-border);background:var(--pk-color-card-bg);color:var(--pk-color-canvas-text);font-size:var(--pk-font-size-sm);font-weight:var(--pk-font-weight-medium);cursor:pointer}.pk-btn:hover{border-color:var(--pk-color-accent-600)}.pk-btn--primary{background:var(--pk-color-accent-bright);border-color:var(--pk-color-accent-bright);color:var(--pk-color-accent-on-bright)}.pk-btn--primary:hover{background:var(--pk-color-accent-700);border-color:var(--pk-color-accent-700);color:var(--pk-color-accent-on)}.pk-btn--ghost{background:transparent}.pk-btn--danger{background:var(--pk-color-danger-600);border-color:var(--pk-color-danger-600);color:var(--pk-color-danger-on)}.pk-btn--danger:hover{background:var(--pk-color-danger-100);border-color:var(--pk-color-danger-600);color:var(--pk-color-danger-600)}.pk-btn[disabled]{cursor:not-allowed;opacity:var(--pk-opacity-disabled)}.pk-btn[disabled]:hover{border-color:var(--pk-color-card-border)}.pk-panel__section--actions{display:flex;flex-wrap:wrap;align-items:center;gap:var(--pk-space-3)}.pk-jumpto{display:flex;align-items:center;gap:var(--pk-space-2);font-size:var(--pk-font-size-sm);color:var(--pk-color-canvas-text-muted)}.pk-jumpto__input{min-height:var(--pk-size-touch-min);padding:0 var(--pk-space-3);border-radius:var(--pk-radius-md);border:1px solid var(--pk-color-card-border);background:var(--pk-color-card-bg);color:var(--pk-color-canvas-text);font-size:var(--pk-font-size-sm)}.pk-jumpto__input--title{width:10em}.pk-count{display:flex;align-items:center;gap:var(--pk-space-3);margin-left:auto;font-size:var(--pk-font-size-xs);color:var(--pk-color-canvas-text-muted);font-variant-numeric:tabular-nums}.pk-panel__section--range{display:flex;flex-direction:column;gap:var(--pk-space-2)}.pk-range__label{font-size:var(--pk-font-size-xs);color:var(--pk-color-canvas-text-muted)}.pk-range__ticks{display:flex;flex-wrap:wrap;gap:var(--pk-space-1)}.pk-range__tick{min-width:2.25em;min-height:28px;padding:0 var(--pk-space-2);border-radius:var(--pk-radius-sm);border:1px solid var(--pk-color-card-border);background:var(--pk-color-card-bg);color:var(--pk-color-canvas-text-muted);font-size:var(--pk-font-size-xs);font-variant-numeric:tabular-nums;cursor:pointer}.pk-range__tick:hover{border-color:var(--pk-color-accent-600);color:var(--pk-color-canvas-text)}.pk-range__tick[disabled]{cursor:not-allowed;opacity:var(--pk-opacity-disabled)}.pk-panel__section--error{display:flex;align-items:center;gap:var(--pk-space-3);background:var(--pk-color-danger-100);color:var(--pk-color-danger-600);font-size:var(--pk-font-size-sm)}.pk-confirm-banner{margin:0 0 var(--pk-space-3);padding:var(--pk-space-3) var(--pk-space-4);border-radius:var(--pk-radius-md);background:var(--pk-color-danger-100)}.pk-confirm-banner__text{margin:0 0 var(--pk-space-3);font-size:var(--pk-font-size-sm);color:var(--pk-color-danger-600)}.pk-confirm-banner__actions{display:flex;justify-content:flex-end;gap:var(--pk-space-2)}.pk-link{background:none;border:none;padding:0;color:inherit;font:inherit;font-weight:var(--pk-font-weight-semibold);text-decoration:underline;cursor:pointer;min-height:var(--pk-size-touch-min)}.pk-card{display:flex;flex-direction:column;border-radius:var(--pk-radius-md);overflow:hidden;background:var(--pk-color-card-bg);border:1px solid var(--pk-color-card-border);box-shadow:var(--pk-shadow-card)}.pk-card__thumb{position:relative;aspect-ratio:3 / 4;background:var(--pk-color-neutral-200);display:block}.pk-card__thumb>a{position:absolute;top:0;right:0;bottom:0;left:0;display:block}.pk-card__thumb img{width:100%;height:100%;object-fit:cover;display:block}.pk-card__body{padding:var(--pk-space-3);display:flex;flex-direction:column;gap:var(--pk-space-2)}.pk-card__title{margin:0;font-size:var(--pk-font-size-sm);line-height:var(--pk-line-height-normal);color:var(--pk-color-canvas-text);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.pk-overlay__badge{position:absolute;width:var(--pk-size-overlay-badge);height:var(--pk-size-overlay-badge);border-radius:var(--pk-radius-full);border:none;background:var(--pk-color-overlay-scrim);color:var(--pk-color-overlay-icon);display:flex;align-items:center;justify-content:center;cursor:pointer}.pk-overlay__badge svg{width:15px;height:15px}.pk-overlay__badge--star{top:var(--pk-size-overlay-badge-inset);right:var(--pk-size-overlay-badge-inset)}.pk-overlay__badge--star.is-active{color:var(--pk-color-overlay-icon-active)}.pk-overlay__badge--search{bottom:var(--pk-size-overlay-badge-inset);right:var(--pk-size-overlay-badge-inset)}.pk-overlay__badge--copy{top:var(--pk-size-overlay-badge-inset);left:var(--pk-size-overlay-badge-inset)}.pk-overlay__last-viewed{position:absolute;left:var(--pk-size-overlay-badge-inset);bottom:var(--pk-size-overlay-badge-inset);padding:var(--pk-space-1) var(--pk-space-2);border-radius:var(--pk-radius-sm);background:var(--pk-color-accent-bright);color:var(--pk-color-accent-on-bright);font-size:var(--pk-font-size-xs);font-weight:var(--pk-font-weight-medium)}.pk-panel__section--saved{flex:none;max-height:30vh;overflow-y:auto}.pk-panel__saved-header{display:flex;align-items:center;justify-content:space-between;gap:var(--pk-space-2);margin-bottom:var(--pk-space-3)}.pk-panel__saved-heading{margin:0;font-size:var(--pk-font-size-sm);font-weight:var(--pk-font-weight-semibold);color:var(--pk-color-canvas-text-muted)}.pk-panel__saved-empty{margin:0;font-size:var(--pk-font-size-xs);color:var(--pk-color-canvas-text-muted)}.pk-panel__saved-header-actions{display:flex;align-items:center;gap:var(--pk-space-3);flex:none}.pk-saved-view-controls{display:flex;align-items:center;gap:var(--pk-space-1);flex:none}.pk-icon-btn,.pk-size-btn{width:28px;height:28px;display:flex;align-items:center;justify-content:center;border-radius:var(--pk-radius-sm);border:1px solid var(--pk-color-card-border);background:var(--pk-color-card-bg);color:var(--pk-color-canvas-text-muted);font-size:var(--pk-font-size-xs);cursor:pointer}.pk-icon-btn svg{width:14px;height:14px}.pk-icon-btn.is-active,.pk-size-btn.is-active{background:var(--pk-color-accent-100);border-color:var(--pk-color-accent-600);color:var(--pk-color-accent-800)}.pk-icon-btn--danger{color:var(--pk-color-danger-600);border-color:var(--pk-color-danger-100)}.pk-icon-btn--danger:hover{background:var(--pk-color-danger-100);border-color:var(--pk-color-danger-600)}.pk-saved-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:var(--pk-space-3)}.pk-saved-grid[data-columns="3"]{grid-template-columns:repeat(3,1fr)}.pk-saved-grid[data-columns="4"]{grid-template-columns:repeat(4,1fr)}.pk-saved-grid--list{display:flex;flex-direction:column;gap:var(--pk-space-2)}.pk-saved-grid--list .pk-card{flex-direction:row;align-items:flex-start}.pk-saved-grid--list .pk-card__thumb{width:48px;aspect-ratio:3 / 4;flex:none}.pk-saved-grid--list .pk-card__thumb .pk-overlay__badge{display:none}.pk-saved-grid--list .pk-card__body{padding:var(--pk-space-2) var(--pk-space-3);flex:1 1 auto;min-width:0}.pk-saved-grid--list .pk-card__title{-webkit-line-clamp:2}.pk-card__list-actions{display:none}.pk-saved-grid--list .pk-card__list-actions{display:flex;flex-direction:column;gap:var(--pk-space-1);flex:none;align-self:flex-start;padding:var(--pk-space-2)}.pk-card__list-actions .pk-overlay__badge{position:static;background:var(--pk-color-card-bg);border:1px solid var(--pk-color-card-border);color:var(--pk-color-canvas-text-muted)}.pk-card__list-actions .pk-overlay__badge.is-active{color:var(--pk-color-accent-on-bright);background:var(--pk-color-accent-bright);border-color:var(--pk-color-accent-bright)}.pk-data-menu{position:relative;margin-left:auto}.pk-data-menu__popover{position:absolute;top:calc(100% + var(--pk-space-2));right:0;width:260px;max-width:80vw;display:flex;flex-direction:column;gap:var(--pk-space-2);padding:var(--pk-space-3);border-radius:var(--pk-radius-md);background:var(--pk-color-card-bg);color:var(--pk-color-canvas-text);box-shadow:var(--pk-shadow-panel);z-index:1}.pk-data-menu__item{min-height:var(--pk-size-touch-min);padding:0 var(--pk-space-3);border-radius:var(--pk-radius-md);border:1px solid var(--pk-color-card-border);background:var(--pk-color-card-bg);color:var(--pk-color-canvas-text);font-size:var(--pk-font-size-sm);text-align:left;cursor:pointer}.pk-data-menu__item:hover{border-color:var(--pk-color-accent-600)}.pk-data-menu__expand{display:flex;flex-direction:column;gap:var(--pk-space-2)}.pk-io__textarea{min-height:3.5em;padding:var(--pk-space-2) var(--pk-space-3);border-radius:var(--pk-radius-md);border:1px solid var(--pk-color-card-border);background:var(--pk-color-card-bg);color:var(--pk-color-canvas-text);font-family:ui-monospace,SF Mono,Menlo,monospace;font-size:var(--pk-font-size-xs);resize:vertical}.pk-io__error{margin:0;color:var(--pk-color-danger-600);font-size:var(--pk-font-size-xs)}.pk-io__success{margin:0;color:var(--pk-color-canvas-text-muted);font-size:var(--pk-font-size-xs)}:host *:focus-visible{outline:2px solid var(--pk-color-focus-ring);outline-offset:2px}@media(max-width:480px){.pk-panel{right:0;bottom:0;left:0;width:auto;max-width:100vw;border-radius:var(--pk-radius-lg) var(--pk-radius-lg) 0 0}}';
  const allStyles = `${tokensCss}
${panelCss}`;
  function currentGenreKey() {
    const params = parseListParams(window.location.href);
    return params ? `${params.list_type}:${params.result_id}:${params.sort_type}` : null;
  }
  const PROCESSED_ATTR = "data-pk-overlay";
  const STAR_OUTLINE = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M12 3.5l2.47 5.01 5.53.8-4 3.9.94 5.5L12 16.9l-4.94 2.6.94-5.5-4-3.9 5.53-.8L12 3.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const STAR_FILLED = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M12 3.5l2.47 5.01 5.53.8-4 3.9.94 5.5L12 16.9l-4.94 2.6.94-5.5-4-3.9 5.53-.8L12 3.5z" fill="currentColor" stroke="none"/></svg>';
  const SEARCH_ICON = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="1.6"/><line x1="15.2" y1="15.2" x2="20" y2="20" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  const COPY_ICON = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 15.5h-1a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  const CHECK_ICON = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function titleFromAnchor(anchor) {
    var _a, _b;
    const structured = (_b = (_a = anchor.querySelector(".PCOM-prdList_title span")) == null ? void 0 : _a.textContent) == null ? void 0 : _b.trim();
    if (structured) return structured;
    return anchor.getAttribute("aria-label") ?? anchor.title ?? "";
  }
  function thumbnailFromAnchor(anchor) {
    const img = anchor.querySelector("img");
    return (img == null ? void 0 : img.getAttribute("data-original")) || (img == null ? void 0 : img.getAttribute("src")) || "";
  }
  function decorateAnchor(anchor, productKey) {
    anchor.setAttribute(PROCESSED_ATTR, "1");
    const container = anchor.parentElement ?? anchor;
    if (getComputedStyle(container).position === "static") {
      container.style.position = "relative";
    }
    const host = document.createElement("span");
    host.style.cssText = "position:absolute;inset:0;pointer-events:none;";
    const shadow = host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = allStyles;
    shadow.appendChild(style);
    const starBtn = document.createElement("button");
    starBtn.type = "button";
    starBtn.setAttribute("data-testid", "pk-card-star");
    starBtn.className = "pk-overlay__badge pk-overlay__badge--star";
    starBtn.style.pointerEvents = "auto";
    const searchBtn = document.createElement("button");
    searchBtn.type = "button";
    searchBtn.setAttribute("data-testid", "pk-card-search");
    searchBtn.setAttribute("aria-label", "外部検索で開く");
    searchBtn.className = "pk-overlay__badge pk-overlay__badge--search";
    searchBtn.style.pointerEvents = "auto";
    searchBtn.innerHTML = SEARCH_ICON;
    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.setAttribute("data-testid", "pk-card-copy");
    copyBtn.setAttribute("aria-label", "タイトルをコピー");
    copyBtn.className = "pk-overlay__badge pk-overlay__badge--copy";
    copyBtn.style.pointerEvents = "auto";
    copyBtn.innerHTML = COPY_ICON;
    const lastViewedPill = document.createElement("span");
    lastViewedPill.className = "pk-overlay__last-viewed";
    lastViewedPill.textContent = "最後に見た";
    lastViewedPill.style.display = "none";
    const syncStarVisual = (savedNow) => {
      starBtn.innerHTML = savedNow ? STAR_FILLED : STAR_OUTLINE;
      starBtn.classList.toggle("is-active", savedNow);
      starBtn.setAttribute("aria-pressed", String(savedNow));
      starBtn.setAttribute("aria-label", savedNow ? "お気に入りから外す" : "お気に入りに追加");
    };
    const refresh = () => {
      var _a;
      syncStarVisual(isSaved(getState().saved_items, productKey, "favorite"));
      const genreKey = currentGenreKey();
      const isLastViewed = !!genreKey && ((_a = getState().last_viewed[genreKey]) == null ? void 0 : _a.product_key) === productKey;
      lastViewedPill.style.display = isLastViewed ? "" : "none";
    };
    refresh();
    if (!isLoaded()) void whenLoaded().then(refresh);
    const unsubscribe = subscribe(refresh);
    new MutationObserver((_muts, obs) => {
      if (!document.contains(host)) {
        unsubscribe();
        obs.disconnect();
      }
    }).observe(document.body, { childList: true, subtree: true });
    starBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      toggleStar({
        product_key: productKey,
        list_type: "favorite",
        title: titleFromAnchor(anchor),
        url: anchor.href,
        thumbnail_url: thumbnailFromAnchor(anchor)
      });
    });
    searchBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const links = buildSearchLinks(getState().settings.external_search_templates.items, titleFromAnchor(anchor));
      for (const link of links) window.open(link.url, "_blank", "noopener");
    });
    copyBtn.addEventListener("click", (event) => {
      var _a;
      event.preventDefault();
      event.stopPropagation();
      void ((_a = navigator.clipboard) == null ? void 0 : _a.writeText(titleFromAnchor(anchor)).then(() => {
        copyBtn.innerHTML = CHECK_ICON;
        setTimeout(() => {
          copyBtn.innerHTML = COPY_ICON;
        }, 1200);
      }).catch(() => void 0));
    });
    anchor.addEventListener("click", () => {
      const genreKey = currentGenreKey();
      if (!genreKey) return;
      recordLastViewed(genreKey, { product_key: productKey, title: titleFromAnchor(anchor), url: anchor.href });
    });
    shadow.append(starBtn, searchBtn, copyBtn, lastViewedPill);
    container.appendChild(host);
  }
  function scan() {
    const anchors = document.querySelectorAll(
      `a[href*="/web/product/"]:not([${PROCESSED_ATTR}])`
    );
    for (const anchor of anchors) {
      const key = productKeyFromUrl(anchor.href);
      if (key) decorateAnchor(anchor, key);
    }
  }
  function mountExtendedOverlay() {
    try {
      scan();
      const observer = new MutationObserver(() => {
        try {
          scan();
        } catch {
          observer.disconnect();
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    } catch {
    }
  }
  function mountPanel() {
    if (document.getElementById("pk-ext-root")) return;
    const host = document.createElement("div");
    host.id = "pk-ext-root";
    document.body.appendChild(host);
    const shadow = host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = allStyles;
    shadow.appendChild(style);
    const container = document.createElement("div");
    shadow.appendChild(container);
    R(/* @__PURE__ */ u$1(App, {}, void 0, false, {
      fileName: "/Users/masa669/Documents/project/pikkoma_extension/src/main.tsx",
      lineNumber: 24,
      columnNumber: 10
    }, this), container);
  }
  mountPanel();
  try {
    mountExtendedOverlay();
  } catch {
  }
  try {
    mountRealGridFiltering();
  } catch {
  }

})();