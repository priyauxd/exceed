/* English ↔ Arabic UI switch.
 * Strings live in i18n-ar.js (window.I18N_AR). The page's own markup and render
 * functions stay in English; this layer translates text nodes and UI attributes
 * as they enter the DOM, so switching language never re-renders or resets state.
 * Record data (names, notes, emails, phones, IDs) is not in the dictionary and
 * passes through untouched, as it would in Dynamics 365. */
(function () {
  var KEY = 'exeed-lang';
  var ATTRS = ['placeholder', 'title', 'aria-label', 'data-title', 'data-tip'];
  var SKIP = 'script,style,textarea,code,.material-symbols-outlined,.material-icons,.mi,[contenteditable="true"],[data-i18n-skip]';
  var LRI = '\u2066', PDI = '\u2069';
  // Directional glyphs mirror in RTL (Fluent/Material bidi guidance); objects, clocks,
  // media, phones, search, charts and checkmarks keep their orientation.
  var FLIP = /^(arrow_back|arrow_forward|arrow_right_alt|chevron_left|chevron_right|navigate_next|navigate_before|keyboard_arrow_left|keyboard_arrow_right|first_page|last_page|send|reply|forward_to_inbox|undo|redo|sort|list_alt|checklist|edit_note|open_in_new|splitscreen_right|view_sidebar|menu_open|login|logout|phone_forwarded)$/;
  var ICON = '.material-symbols-outlined,.material-icons,.mi';
  function markIcon(el) { el.classList.toggle('i18n-flip', FLIP.test((el.textContent || '').trim())); }
  // Runs that must read left-to-right: percentages (after Arabic letters digits turn into
  // Arabic numbers and the % would jump to the left), phone numbers, date+time stamps, emails, URLs.
  // Inside an RTL paragraph the spaces between digit groups resolve RTL and reorder
  // the groups ("+971 50 123 4567" → "4567 123 50 +971"), so each run gets an LTR isolate.
  var LTR_RUN = /([−+-]?\d+(?:[.,]\d+)?%|\+?\d[\d.,:\/-]*(?:[ \u00a0]+\+?\d[\d.,:\/-]*)+(?:[ \u00a0]?[AaPp][Mm]\b)?|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|https?:\/\/\S+)/g;
  var LTR_VALUE = /^\s*(\+\d[\d ()\u00a0-]*|\d[\d ()\u00a0-]{6,}|[\w.+-]+@[\w-]+(\.[\w-]+)+|https?:\/\/\S+)\s*$/;

  var lang = 'en';
  try { lang = localStorage.getItem(KEY) === 'ar' ? 'ar' : 'en'; } catch (e) {}
  // A shared link can carry the language (?lang=ar / ?lang=en); it wins over the saved choice and becomes it.
  var qs = /[?&]lang=(ar|en)\b/.exec(location.search);
  if (qs) { lang = qs[1]; try { localStorage.setItem(KEY, lang); } catch (e) {} }

  var dict = null, patterns = [], contexts = [], post = null;
  function load() {
    if (dict) return;
    var src = window.I18N_AR || { strings: {}, patterns: [] };
    contexts = src.contexts || [];
    post = src.post || null;
    dict = Object.create(null);
    Object.keys(src.strings).forEach(function (k) { dict[norm(k)] = src.strings[k]; });
    patterns = src.patterns || [];
  }
  // "SZR — Sheikh Zayed Road" inside "Walks — SZR — Sheikh Zayed Road": a dictionary pair split by
  // the same separator stays one segment, so the branch code is not translated on its own.
  function joinKnown(parts, sep) {
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      if (i + 1 < parts.length && dict[parts[i] + sep + parts[i + 1]] != null) { out.push(parts[i] + sep + parts[i + 1]); i++; }
      else out.push(parts[i]);
    }
    return out;
  }
  // Region wording (region.js) is applied last, on the English or Arabic result.
  function region(s) { return window.REGION ? REGION.text(s) : s; }
  function norm(s) { return s.replace(/[\s\u00a0]+/g, ' ').trim(); }

  function lookup(key) {
    if (dict[key] != null) return dict[key];
    for (var i = 0; i < patterns.length; i++) {
      var m = key.match(patterns[i][0]);
      if (m) {
        var to = patterns[i][1];
        // In string replacements, captured text is translated too ("Abu Dhabi · 7 deals").
        var r = typeof to === 'function' ? to.apply(null, m.concat([tr])) : to.replace(/\$(\d)/g, function (_, g) {
          var v = m[+g] || ''; if (v === key || !/[A-Za-z]/.test(v)) return v; var t = tr(v); return t == null ? v : t;
        });
        if (r != null) return r;
      }
    }
    return null;
  }
  // Exact match, then pattern, then without leading/trailing marks, then a
  // " · "-separated list translated segment by segment.
  function tr(text) {
    var key = norm(text);
    if (!key || !/[A-Za-z]/.test(key)) return null;
    var hit = lookup(key);
    if (hit != null) return hit;
    var lead = key.match(/^([·•—–|✓✗]\s*)(.+)$/), tail = key.match(/^(.+?)(\s*[›→…:·.—]+)$/);
    if (lead) { var t1 = tr(lead[2]); if (t1 != null) return lead[1] + t1; }
    // ‹ › are Bidi_Mirrored and flip on their own in RTL; → is not.
    if (tail) { var t2 = tr(tail[1]); if (t2 != null) return t2 + tail[2].replace('→', '←'); }
    var seps = [' · ', ' — ', ' – ', ' | '];
    for (var s = 0; s < seps.length; s++) {
      if (key.indexOf(seps[s]) < 0) continue;
      var segs = joinKnown(key.split(seps[s]), seps[s]);
      if (segs.length < 2) continue;
      var any = false, parts = segs.map(function (p) {
        var t = tr(p); if (t != null) { any = true; return t; } return p;
      });
      if (any) return parts.join(seps[s]);
    }
    return null;
  }
  // Untranslated Latin-only text (names, models) is isolated whole, so trailing
  // punctuation stays with it ("Mariam K." not ".Mariam K"); list separators (·, —, |)
  // stay outside the isolate so they keep their place in the RTL reading order.
  function isolate(s) {
    if (/[A-Za-z]/.test(s) && !/[\u0600-\u06ff]/.test(s)) {
      var m = s.match(/^(\s*(?:[·•—–|]\s*)?)([\s\S]*?)((?:\s*[·•—–|])?\s*)$/);
      return m[2] ? m[1] + LRI + m[2] + PDI + m[3] : s;
    }
    return s.replace(LTR_RUN, function (m) { return LRI + m + PDI; });
  }

  // The lead name in the record header is editable, but still reads in Arabic script until it is focused.
  function nameOk(el) { return el && el.matches && el.matches('.dp-name') && document.activeElement !== el; }
  function skipped(el) { return !el || (el.closest && el.closest(SKIP) && !nameOk(el)); }

  function doText(n) {
    var p = n.parentNode;
    if (!p || p.nodeType !== 1 || skipped(p)) return;
    // "ours" = still holding our translation; otherwise the page wrote fresh English.
    var ours = n.__ar != null && n.data === n.__ar;
    var src = ours ? n.__en : n.data;
    if (!ours) n.__en = n.__ar = null;
    if (ours && n.__lang === lang) return;
    var out = src;
    if (lang === 'ar') {
      var t = ctxTr(norm(src), p);
      if (t == null) t = tr(src);
      if (t != null) {
        var m = src.match(/^(\s*)[\s\S]*?(\s*)$/);
        out = m[1] + t + m[2];
      }
      if (post) out = post(out);
      out = isolate(region(out));
    } else out = region(src);
    if (out === src) { if (ours) { n.__ar = n.__en = null; n.data = src; } return; }
    n.__en = src; n.__ar = out; n.__lang = lang; n.data = out;
    if (p.tagName === 'OPTION' && !p.hasAttribute('value')) p.setAttribute('value', norm(src));
  }
  // Scoped wording: [selector, 'exact text' | /pattern/, arabic]. Like tr(), it also matches through
  // a leading "· " or a trailing " ›", so "· Compliance vs targets" picks up the dashboard's wording.
  function ctxTr(key, p) {
    if (!key) return null;
    for (var c = 0; c < contexts.length; c++) {
      var k = contexts[c][1], hit = typeof k === 'string' ? key === k : k.test(key);
      if (hit && p.closest(contexts[c][0])) return typeof k === 'string' ? contexts[c][2] : key.replace(k, contexts[c][2]);
    }
    var lead = key.match(/^([·•—–|✓✗]\s*)(.+)$/), tail = key.match(/^(.+?)(\s*[›→…:·.—]+)$/);
    if (lead) { var t1 = ctxTr(lead[2], p); if (t1 != null) return lead[1] + t1; }
    if (tail) { var t2 = ctxTr(tail[1], p); if (t2 != null) return t2 + tail[2].replace('→', '←'); }
    // a " · " list: scoped wording for the parts that have it, the general dictionary for the rest
    var seps = [' · ', ' — ', ' | '];
    for (var s = 0; s < seps.length; s++) {
      if (key.indexOf(seps[s]) < 0) continue;
      var segs = joinKnown(key.split(seps[s]), seps[s]);
      if (segs.length < 2) continue;
      var any = false, parts = segs.map(function (q) {
        var c = ctxTr(q, p); if (c != null) { any = true; return c; }
        var g = tr(q); return g != null ? g : q;
      });
      if (any) return parts.join(seps[s]);
    }
    return null;
  }
  // Values already saved in form fields read in Arabic too. The English value is kept on the field:
  // page code that saves a field reads it with I18N.value(el), so only what the user typed is stored.
  // Company and showroom lookups (.org-lk) write their own Arabic; single names stay as entered.
  var VALUE_SEL = '[data-role="cc-agent"] .es-fld input, input.dp-if-input, textarea.dp-if-input, #bfNotes';
  function valueTr(src, el) {
    var t = ctxTr(norm(src), el); if (t == null) t = tr(src);
    if (t == null && !/[ \d]/.test(norm(src))) return null;
    var out = post ? post(t == null ? src : t) : t;
    return t == null && /[A-Za-z]/.test(out) ? null : out;
  }
  function doValue(el) {
    if (!el.matches || !el.matches(VALUE_SEL) || el.closest('.org-lk') || document.activeElement === el) return;
    var area = el.tagName === 'TEXTAREA'; if (!area && !el.hasAttribute('value')) return;
    var cur = area ? el.value : el.getAttribute('value'), ours = el.__ar_value != null && el.__ar_value === cur, src = ours ? el.__en_value : cur;
    function put(v, was) { if (area) el.value = v; else { el.setAttribute('value', v); if (el.value === was) el.value = v; } }
    if (lang !== 'ar') { if (ours) { el.__ar_value = null; put(src, cur); } return; }
    if (ours || !src || !/[A-Za-z]/.test(src) || /@/.test(src)) return;
    var t = valueTr(src, el);
    if (t != null && t !== src) { el.__en_value = src; el.__ar_value = t; put(t, src); }
  }
  // What a field holds, in English when it still shows our translation.
  function value(el) { return el.__ar_value != null && el.value === el.__ar_value ? el.__en_value : el.value; }
  // Pre-filled text inputs (phone, city, currency…) start with the region's value.
  function doRegionValue(el) {
    if (el.tagName !== 'INPUT' || !/^(text|tel|email|search)$/.test(el.type) || document.activeElement === el) return;
    var v = el.getAttribute('value'), r = v && region(v);
    if (v && r !== v) { if (el.value === v) el.value = r; el.setAttribute('value', r); }
  }
  function doAttrs(el) {
    doRegionValue(el);
    doValue(el);
    if (el.closest('[data-i18n-skip]')) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i]; if (!el.hasAttribute(a)) continue;
      var en = '__en_' + a, ar = '__ar_' + a, cur = el.getAttribute(a);
      var ours = el[ar] != null && el[ar] === cur, src = ours ? el[en] : cur;
      var t = lang === 'ar' ? tr(src) : null;
      t = region(t == null ? src : t);
      if (t !== src) { if (t !== cur) { el[en] = src; el[ar] = t; el.setAttribute(a, t); } }
      else if (ours) { el[ar] = null; el.setAttribute(a, src); }
    }
    if (el.tagName === 'INPUT') ltrInput(el);
  }

  function ltrInput(el) {
    var on = lang === 'ar' && (/^(tel|email|url|number)$/.test(el.type) || LTR_VALUE.test(el.value || el.placeholder || ''));
    if (on && !el.hasAttribute('dir')) { el.setAttribute('dir', 'ltr'); el.__ltr = true; }
    else if (!on && el.__ltr) { el.removeAttribute('dir'); el.__ltr = false; }
  }

  function walk(root) {
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) {
      if (root.matches(ICON)) { markIcon(root); doAttrs(root); return; }
      if (skipped(root)) { if (!root.closest('[data-i18n-skip]')) doAttrs(root); return; }
      doAttrs(root);
    }
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (n.nodeType !== 1 || !n.matches(SKIP) || nameOk(n)) return NodeFilter.FILTER_ACCEPT;
        if (n.matches(ICON)) markIcon(n);
        if (!n.matches('script,style,[data-i18n-skip]')) doAttrs(n);
        return NodeFilter.FILTER_REJECT;
      }
    });
    var n; while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
  }

  var busy = false;
  var mo = new MutationObserver(function (list) {
    if (busy) return;
    busy = true;
    try {
      for (var i = 0; i < list.length; i++) {
        var r = list[i];
        var el = r.target.nodeType === 1 ? r.target : r.target.parentNode;
        if (el && el.nodeType === 1 && el.matches(ICON)) { markIcon(el); continue; }   // ligature changed
        if (r.type === 'childList') { for (var j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]); }
        else if (r.type === 'characterData') doText(r.target);
        else doAttrs(r.target);
      }
    } finally { mo.takeRecords(); busy = false; }
  });

  function applyRoot() {
    var html = document.documentElement;
    html.setAttribute('lang', lang === 'ar' ? (window.REGION ? REGION.cfg.locale : 'ar-AE') : 'en');
    html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    var sw = document.querySelectorAll('.lang-switch button');
    for (var i = 0; i < sw.length; i++) sw[i].setAttribute('aria-pressed', sw[i].getAttribute('data-lang') === lang ? 'true' : 'false');
  }

  function set(next) {
    next = next === 'ar' ? 'ar' : 'en';
    if (next === lang) return;
    lang = next;
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    load(); applyRoot();
    busy = true;
    try { walk(document.body); } finally { mo.takeRecords(); busy = false; }
    document.dispatchEvent(new CustomEvent('i18n:change', { detail: { lang: lang } }));
  }

  // English source text of an element, for page code that reads labels back from the DOM.
  function text(el) {
    if (!el) return '';
    var out = '', w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) out += n.__en != null ? n.__en : n.data;
    return out.replace(/[\u2066-\u2069]/g, '');
  }

  function injectSwitch() {
    if (document.querySelector('.lang-switch')) return;
    var host = document.querySelector('.topbar .actions') || document.querySelector('.topbar-right') || document.querySelector('.topbar') || document.querySelector('.page-header');
    if (!host) return;
    var box = document.createElement('div');
    box.className = 'lang-switch'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Language / اللغة');
    box.setAttribute('data-i18n-skip', '');
    box.innerHTML = '<button type="button" data-lang="en" lang="en" dir="ltr">English</button><span aria-hidden="true">|</span><button type="button" data-lang="ar" lang="ar" dir="rtl">العربية</button>';
    box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) set(b.getAttribute('data-lang')); });
    host.insertBefore(box, host.firstChild);
    applyRoot();
  }

  // Re-applies wording to everything on the page (the currency of the open lead changed).
  function refresh() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) n.__lang = null;
    busy = true;
    try { walk(document.body); } finally { mo.takeRecords(); busy = false; }
  }

  window.I18N = {
    refresh: refresh,
    get lang() { return lang; }, set: set, text: text, value: value,
    t: function (s) { if (lang !== 'ar') return region(s); load(); var r = tr(s); return region(r == null ? s : r); }
  };

  applyRoot();
  if (lang === 'ar') load();
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  function ready() { load(); injectSwitch(); busy = true; try { walk(document.body); } finally { mo.takeRecords(); busy = false; } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
  // A page restored from the back/forward cache (or open in another tab) keeps the language it
  // was left in; re-read the saved choice whenever it is shown again.
  function sync() { var saved = 'en'; try { saved = localStorage.getItem(KEY) === 'ar' ? 'ar' : 'en'; } catch (e) {} if (saved !== lang) set(saved); }
  window.addEventListener('pageshow', function (e) { if (e.persisted) sync(); });
  window.addEventListener('storage', function (e) { if (e.key === KEY) sync(); });
})();
