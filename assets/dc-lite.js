/*!
 * dc-lite.js — a tiny template runtime for the MDC Pulse dashboard.
 * Renders the <template id="dc-template"> markup with the <script type="text/x-dc"> logic class, using Preact.
 *
 * Template features: {{path.to.value}} holes in text and attributes (a whole-attribute hole passes the raw value,
 * e.g. an event handler), <sc-for list="{{items}}" as="item">, <sc-if value="{{flag}}">, <helmet> (moved into <head>),
 * on* event attributes. hint-* attributes and <dc-import> placeholders are ignored.
 */
(function () {
  'use strict';
  var h = preact.h, render = preact.render, Component = preact.Component;
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g, WHOLE = /^\{\{\s*([^}]+?)\s*\}\}$/;
  var EVENT_ALIAS = { ondoubleclick: 'ondblclick' };

  function lookup(scope, path) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    var parts = path.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  }
  function interp(str, scope) {
    var m = WHOLE.exec(str);
    if (m) return lookup(scope, m[1]);
    return str.replace(HOLE, function (_, p) { var v = lookup(scope, p); return v == null ? '' : String(v); });
  }
  function child(scope, name, value) { var s = Object.create(scope); s[name] = value; return s; }

  // ---- compile the template DOM once into a light descriptor tree ----
  function compile(node) {
    if (node.nodeType === 3) {
      var t = node.nodeValue;
      return { k: 'text', s: t, dyn: t.indexOf('{{') >= 0 };
    }
    if (node.nodeType !== 1) return null;
    var tag = node.localName;
    if (tag === 'helmet' || tag === 'dc-import' || tag === 'script') return null;
    var kids = [];
    for (var c = node.firstChild; c; c = c.nextSibling) { var d = compile(c); if (d) kids.push(d); }
    if (tag === 'sc-for') {
      var listExpr = (node.getAttribute('list') || '').replace(/^\{\{\s*|\s*\}\}$/g, '');
      return { k: 'for', list: listExpr, as: node.getAttribute('as') || 'item', kids: kids };
    }
    if (tag === 'sc-if') {
      return { k: 'if', value: (node.getAttribute('value') || '').replace(/^\{\{\s*|\s*\}\}$/g, ''), kids: kids };
    }
    var attrs = [];
    for (var i = 0; i < node.attributes.length; i++) {
      var a = node.attributes[i], name = a.name;
      if (name.indexOf('hint-') === 0) continue;
      var lower = name.toLowerCase();
      if (lower.indexOf('on') === 0 && lower.length > 2) name = EVENT_ALIAS[lower] || lower;
      attrs.push([name, a.value, a.value.indexOf('{{') >= 0]);
    }
    return { k: 'el', tag: tag, attrs: attrs, kids: kids };
  }

  function renderKids(kids, scope, out) {
    for (var i = 0; i < kids.length; i++) renderNode(kids[i], scope, out);
    return out;
  }
  function renderNode(d, scope, out) {
    if (d.k === 'text') { out.push(d.dyn ? interp(d.s, scope) : d.s); return; }
    if (d.k === 'if') { if (lookup(scope, d.value)) renderKids(d.kids, scope, out); return; }
    if (d.k === 'for') {
      var list = lookup(scope, d.list) || [];
      for (var j = 0; j < list.length; j++) {
        var item = list[j], sub = [];
        renderKids(d.kids, child(scope, d.as, item), sub);
        var key = item && item.id != null ? item.id : j;
        for (var q = 0; q < sub.length; q++) {
          var vn = sub[q];
          if (vn && typeof vn === 'object' && vn.props) { vn.key = key + ':' + q; }
          out.push(vn);
        }
      }
      return;
    }
    var props = {};
    for (var i = 0; i < d.attrs.length; i++) {
      var at = d.attrs[i], v = at[2] ? interp(at[1], scope) : at[1];
      if (v === undefined || v === null) continue;
      props[at[0]] = v;
    }
    out.push(h.apply(null, [d.tag, props].concat(renderKids(d.kids, scope, []))));
  }

  function boot() {
    var tpl = document.getElementById('dc-template');
    var logic = document.getElementById('dc-logic');
    var frag = tpl.content;
    // <helmet>: fonts + styles go into <head>
    var helmet = frag.querySelector('helmet');
    if (helmet) Array.prototype.forEach.call(helmet.children, function (n) { document.head.appendChild(n.cloneNode(true)); });
    var root = [];
    for (var c = frag.firstChild; c; c = c.nextSibling) { var d = compile(c); if (d) root.push(d); }

    function DCLogic(props) { Component.call(this, props); }
    DCLogic.prototype = Object.create(Component.prototype);
    DCLogic.prototype.constructor = DCLogic;
    DCLogic.prototype.render = function () {
      var vals = this.renderVals ? this.renderVals() : {};
      return h(preact.Fragment, null, renderKids(root, vals, []));
    };
    // ES class syntax in the logic needs a real class to extend
    var Base = (new Function('DCLogic', 'return class extends DCLogic {};'))(DCLogic);
    var Logic = (new Function('DCLogic', logic.textContent + '\nreturn Component;'))(Base);
    render(h(Logic, null), document.getElementById('app'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
