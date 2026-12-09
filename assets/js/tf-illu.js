/* Små illustrasjoner til forklaringer i sant/usant-oppgaver.
   IN.tfIllu.html(spec) gir en HTML-streng (figure med inline SVG), så samme figur kan stå i
   en forklaringstekst i Løsning-fanen, i Inspera-visningen og i IN.tfTest.
   Fargene kommer fra CSS-variablene i styles.css via tf-illu.css, så lys og mørk modus følger temaet.
   Figurene er data: se assets/js/exam-sets/h2025-tf.js.

   Felles felt: { type, alt (tekst for skjermleser), cap? (bildetekst, html) }
   type "tree":  { root: { v, cls?, note?, edge?, l?, r? } }  binærtre; l/r kan mangle.
                 cls: "hi" | "ok" | "bad" | "ny" (stiplet ny plass) | "dim". edge: klasse på kanten opp til forelderen.
   type "graph": { w, h, nodes: [{ id, x, y, cls? }], edges: [{ a, b, cls?, dir?, bend? }],
                   groups?: [{ x, y, w, h, t? }], labels?: [{ x, y, t, cls? }] }
                 dir: true tegner pil fra a til b. bend: buer kanten sidelengs (piksler; for en kant mot høyre er negativ bend opp).
   type "array": { cells: [{ v, cls? }], idx?: true (indekser under), note?: [{ i, t }] }
   type "rows":  { rows: [{ t (radnavn), cells: [{ v, sub?, cls? }] }] }
*/
(function () {
  "use strict";
  var IN = window.IN = window.IN || {};
  var R = 15;

  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function cl(base, c) { return base + (c ? " " + String(c).split(/\s+/).map(function (x) { return "is-" + x; }).join(" ") : ""); }
  function f(n) { return Math.round(n * 10) / 10; }

  function wrap(w, h, body, spec) {
    var alt = spec.alt || "";
    return '<figure class="tf-illu">' +
      '<svg class="tf-illu-svg" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '" style="max-width:' + w + 'px" role="img" aria-label="' + esc(alt) + '">' +
      "<title>" + esc(alt) + "</title>" + body + "</svg>" +
      (spec.cap ? "<figcaption>" + spec.cap + "</figcaption>" : "") + "</figure>";
  }

  function nodeSvg(x, y, v, c) {
    return '<g class="' + cl("tfi-n", c) + '"><circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + R + '"/>' +
      '<text x="' + f(x) + '" y="' + f(y) + '" dy=".35em">' + esc(v) + "</text></g>";
  }
  function noteSvg(x, y, t, anchor) {
    return '<text class="tfi-note" x="' + f(x) + '" y="' + f(y) + '" dy=".35em" text-anchor="' + (anchor || "start") + '">' + esc(t) + "</text>";
  }
  // Linje mellom to sirkler, forkortet med radius i begge ender. Pil som egen trekant (ingen marker-id-er).
  function edgeSvg(a, b, c, dir, bend) {
    var dx = b.x - a.x, dy = b.y - a.y, L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L;
    var out = "", tip, back;
    if (bend) {
      var mx = (a.x + b.x) / 2 - uy * bend, my = (a.y + b.y) / 2 + ux * bend;
      var s1x = mx - a.x, s1y = my - a.y, l1 = Math.sqrt(s1x * s1x + s1y * s1y) || 1;
      var s2x = b.x - mx, s2y = b.y - my, l2 = Math.sqrt(s2x * s2x + s2y * s2y) || 1;
      var p1 = { x: a.x + s1x / l1 * R, y: a.y + s1y / l1 * R }, p2 = { x: b.x - s2x / l2 * R, y: b.y - s2y / l2 * R };
      out = '<path class="' + cl("tfi-e", c) + '" d="M' + f(p1.x) + " " + f(p1.y) + " Q" + f(mx) + " " + f(my) + " " + f(p2.x) + " " + f(p2.y) + '"/>';
      tip = p2; back = { x: s2x / l2, y: s2y / l2 };
    } else {
      var q1 = { x: a.x + ux * R, y: a.y + uy * R }, q2 = { x: b.x - ux * R, y: b.y - uy * R };
      out = '<line class="' + cl("tfi-e", c) + '" x1="' + f(q1.x) + '" y1="' + f(q1.y) + '" x2="' + f(q2.x) + '" y2="' + f(q2.y) + '"/>';
      tip = q2; back = { x: ux, y: uy };
    }
    if (dir) {
      var bx = tip.x - back.x * 9, by = tip.y - back.y * 9, px = -back.y * 4.5, py = back.x * 4.5;
      out += '<polygon class="' + cl("tfi-arrow", c) + '" points="' + f(tip.x) + "," + f(tip.y) + " " + f(bx + px) + "," + f(by + py) + " " + f(bx - px) + "," + f(by - py) + '"/>';
    }
    return out;
  }

  function tree(spec) {
    var DX = 44, DY = 52, PAD = 22, i = 0, maxD = 0, nodes = [];
    (function walk(n, d, parent) {
      if (!n) return;
      var me = { n: n, d: d, parent: parent };
      walk(n.l, d + 1, me);
      me.i = i++; nodes.push(me); if (d > maxD) maxD = d;
      walk(n.r, d + 1, me);
    })(spec.root, 0, null);
    var hasNote = nodes.some(function (m) { return m.n.note; });
    var w = PAD * 2 + (i - 1) * DX + (hasNote ? 56 : 0), h = PAD * 2 + maxD * DY;
    nodes.forEach(function (m) { m.x = PAD + m.i * DX; m.y = PAD + m.d * DY; });
    var e = "", v = "", t = "";
    nodes.forEach(function (m) {
      if (m.parent) e += edgeSvg(m.parent, m, m.n.edge);
      v += nodeSvg(m.x, m.y, m.n.v, m.n.cls);
      if (m.n.note) t += noteSvg(m.x + R + 4, m.y, m.n.note);
    });
    return wrap(Math.max(w, 60), h, e + v + t, spec);
  }

  function graph(spec) {
    var by = {}, g = "", e = "", v = "", t = "";
    spec.nodes.forEach(function (n) { by[n.id] = n; });
    (spec.groups || []).forEach(function (gr) {
      g += '<rect class="tfi-grp" x="' + gr.x + '" y="' + gr.y + '" width="' + gr.w + '" height="' + gr.h + '" rx="14"/>';
      if (gr.t) g += '<text class="tfi-note" x="' + (gr.x + gr.w / 2) + '" y="' + (gr.y + gr.h - 9) + '" text-anchor="middle">' + esc(gr.t) + "</text>";
    });
    spec.edges.forEach(function (ed) { e += edgeSvg(by[ed.a], by[ed.b], ed.cls, ed.dir || spec.directed, ed.bend); });
    spec.nodes.forEach(function (n) { v += nodeSvg(n.x, n.y, n.v != null ? n.v : n.id, n.cls); });
    (spec.labels || []).forEach(function (l) { t += '<text class="' + cl("tfi-note", l.cls) + '" x="' + l.x + '" y="' + l.y + '" text-anchor="' + (l.anchor || "middle") + '">' + esc(l.t) + "</text>"; });
    return wrap(spec.w, spec.h, g + e + v + t, spec);
  }

  function array(spec) {
    var CW = 32, CH = 32, PAD = 6, n = spec.cells.length, top = spec.note ? 22 : PAD;
    var w = PAD * 2 + n * CW, h = top + CH + (spec.idx ? 22 : PAD), s = "";
    spec.cells.forEach(function (c, i) {
      var x = PAD + i * CW;
      s += '<g class="' + cl("tfi-c", c.cls) + '"><rect x="' + x + '" y="' + top + '" width="' + CW + '" height="' + CH + '"/>' +
        '<text x="' + (x + CW / 2) + '" y="' + (top + CH / 2) + '" dy=".35em">' + esc(c.v == null ? "" : c.v) + "</text></g>";
      if (spec.idx) s += '<text class="tfi-idx" x="' + (x + CW / 2) + '" y="' + (top + CH + 14) + '" text-anchor="middle">' + i + "</text>";
    });
    (spec.note || []).forEach(function (nt) { s += '<text class="tfi-note" x="' + (PAD + nt.i * CW + CW / 2) + '" y="13" text-anchor="middle">' + esc(nt.t) + "</text>"; });
    return wrap(w, h, s, spec);
  }

  function rows(spec) {
    var LW = 66, CW = 40, CH = 30, GAP = 8, PAD = 4, maxN = 0, s = "";
    spec.rows.forEach(function (r) { if (r.cells.length > maxN) maxN = r.cells.length; });
    spec.rows.forEach(function (r, ri) {
      var y = PAD + ri * (CH + GAP);
      s += '<text class="tfi-rl" x="' + (LW - 8) + '" y="' + (y + CH / 2) + '" dy=".35em" text-anchor="end">' + esc(r.t) + "</text>";
      r.cells.forEach(function (c, ci) {
        var x = LW + ci * (CW + 4);
        s += '<g class="' + cl("tfi-c", c.cls) + '"><rect x="' + x + '" y="' + y + '" width="' + CW + '" height="' + CH + '" rx="5"/>' +
          '<text x="' + (x + CW / 2) + '" y="' + (y + CH / 2) + '" dy=".35em">' + esc(c.v) +
          (c.sub ? '<tspan class="tfi-sub" dy=".3em">' + esc(c.sub) + "</tspan>" : "") + "</text></g>";
      });
    });
    return wrap(LW + maxN * (CW + 4) + PAD, PAD * 2 + spec.rows.length * (CH + GAP) - GAP, s, spec);
  }

  var TYPES = { tree: tree, graph: graph, array: array, rows: rows };
  IN.tfIllu = {
    html: function (spec) {
      if (!spec || !TYPES[spec.type]) return "";
      try { return TYPES[spec.type](spec); } catch (e) { if (window.console) console.error(e); return ""; }
    }
  };
})();
