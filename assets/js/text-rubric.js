/* Enkel, lokal stikkordhjelp. Hver gruppe er et krav, ordene i gruppen er
   alternativer. Ingen språkmodell eller semantisk vurdering. */
(function () {
  "use strict";
  var IN = window.IN = window.IN || {};
  function normal(s) {
    return String(s || "").toLowerCase().replace(/<[^>]*>/g, " ")
      .replace(/ø/g, "o").replace(/æ/g, "ae").replace(/å/g, "a")
      .replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
  }
  function match(text, groups) {
    var value = " " + normal(text) + " ", found = [];
    var hit = !!(groups && groups.length) && groups.every(function (group) {
      var term = group.filter(function (word) {
        var w = normal(word);
        if (!w) return false;
        // Ordstart, men tillat bøyninger/stammer: «signer» treffer «signerer».
        return value.indexOf(" " + w + (/^\d+$/.test(w) ? " " : "")) >= 0;
      })[0];
      if (term) found.push(term);
      return !!term;
    });
    return { hit: hit, found: found };
  }
  function suggest(rules, checklist, answers) {
    return checklist.map(function (item, i) {
      var text = answers.filter(function (a) { return (a.del || "") === (item.del || ""); }).map(function (a) { return a.text; }).join("\n");
      return match(text, rules[i]);
    });
  }
  IN.textRubric = { match: match, suggest: suggest, normal: normal };
})();
