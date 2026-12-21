/* Arabic calendar for the date fields of the page. The browser's own picker follows the browser's
 * language, not the page's, so in Arabic a field and calendar of ours stand in for it.
 * The <input type="date"> keeps the value; in English it is shown as it is and nothing here is used. */
(function () {
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var DAYS = [['ن', 'الاثنين'], ['ث', 'الثلاثاء'], ['ر', 'الأربعاء'], ['خ', 'الخميس'], ['ج', 'الجمعة'], ['س', 'السبت'], ['ح', 'الأحد']];
  var css = '.dar-f{display:none}.dar-on>input[type=date]{display:none}.dar-on>.dar-f{display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:132px;border:1px solid var(--border,#e7eaee);border-radius:7px;padding:7px 9px;background:var(--surface,#fff);color:var(--ink,#14171c);font:inherit;font-size:12.5px;font-weight:400;letter-spacing:0;cursor:pointer}' +
    '.dar-f:focus-visible,.dar-f[aria-expanded="true"]{outline:none;border-color:var(--blue,#1b2a41)}.dar-f.empty>span{color:var(--ink-muted,#6b7280)}.dar-f svg{flex:none;width:14px;height:14px}' +
    '.dar-p{position:fixed;z-index:99999;box-sizing:border-box;width:272px;padding:12px;background:var(--surface,#fff);color:var(--ink,#14171c);border:1px solid var(--border,#e7eaee);border-radius:10px;box-shadow:0 12px 28px rgba(10,14,22,.22);font-family:inherit;font-size:13px}' +
    '.dar-p button{font:inherit;color:inherit;background:none;border:1px solid transparent;border-radius:7px;cursor:pointer;padding:0}.dar-p button:hover{background:var(--bg,#f4f6f8)}.dar-p button:focus-visible{outline:2px solid var(--blue,#1b2a41);outline-offset:-2px}' +
    '.dar-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;font-weight:700}.dar-h button{width:32px;height:32px;font-size:18px}' +
    '.dar-g{display:grid;grid-template-columns:repeat(7,1fr);text-align:center}.dar-g span{padding:6px 0;font-size:12px;font-weight:600;color:var(--ink-muted,#6b7280)}.dar-g button{height:32px}' +
    '.dar-p .dar-out{color:var(--ink-muted,#6b7280);opacity:.65}.dar-p .dar-sel{border-color:currentColor;font-weight:700}' +
    '.dar-b{display:flex;justify-content:space-between;margin-top:6px}.dar-b button{padding:6px 8px;font-weight:600}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var inp = null, pop = null, cur = null, native = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

  function ar() { return !!window.I18N && I18N.lang === 'ar'; }
  function two(n) { return ('0' + n).slice(-2); }
  function iso(d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }
  function parse(s) { var p = (s || '').split('-'); return p.length === 3 ? new Date(+p[0], p[1] - 1, +p[2]) : null; }
  function shift(d, days) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days); }
  function month(d, n) { var last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate(); return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last)); }

  function paint(i) {
    var d = parse(i.value), f = i.__dar, text = d ? two(d.getDate()) + '/' + two(d.getMonth() + 1) + '/' + d.getFullYear() : 'يوم/شهر/سنة';
    i.parentNode.classList.toggle('dar-on', ar());
    f.firstChild.textContent = text; f.firstChild.dir = d ? 'ltr' : 'rtl'; f.classList.toggle('empty', !d);
    f.setAttribute('aria-label', (i.id === 'dateTo' ? 'إلى' : 'من') + ': ' + text);
  }
  function close(refocus) {
    if (!pop) return;
    var i = inp; pop.remove(); pop = inp = null;
    i.__dar.setAttribute('aria-expanded', 'false'); if (refocus) i.__dar.focus();
  }
  function choose(v) {
    var i = inp; i.value = v;
    i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true }));
    close(true);
  }
  function draw(focus) {
    var first = new Date(cur.getFullYear(), cur.getMonth(), 1), d = shift(first, -((first.getDay() + 6) % 7)), sel = inp.value, today = iso(new Date());
    var h = '<div class="dar-h"><button type="button" data-m="-1" aria-label="الشهر السابق">›</button><span aria-live="polite">' + MONTHS[cur.getMonth()] + ' ' + cur.getFullYear() + '</span><button type="button" data-m="1" aria-label="الشهر التالي">‹</button></div><div class="dar-g">' +
      DAYS.map(function (x) { return '<span title="' + x[1] + '">' + x[0] + '</span>'; }).join('');
    for (var n = 0; n < 42; n++, d = shift(d, 1)) {
      var v = iso(d);
      h += '<button type="button" data-d="' + v + '" tabindex="' + (v === iso(cur) ? 0 : -1) + '" class="' + (d.getMonth() !== cur.getMonth() ? 'dar-out' : '') + (v === sel ? ' dar-sel' : '') + '"' + (v === sel ? ' aria-pressed="true"' : '') + (v === today ? ' aria-current="date"' : '') +
        ' aria-label="' + DAYS[(d.getDay() + 6) % 7][1] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear() + '">' + d.getDate() + '</button>';
    }
    pop.innerHTML = h + '</div><div class="dar-b"><button type="button" data-d="">مسح</button><button type="button" data-d="' + today + '">اليوم</button></div>';
    if (focus) pop.querySelector('.dar-g [data-d="' + iso(cur) + '"]').focus();
  }
  function open(i) {
    if (inp === i) { close(true); return; }
    close(); inp = i; cur = parse(i.value) || new Date();
    pop = document.createElement('div'); pop.className = 'dar-p'; pop.dir = 'rtl';
    pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'اختر التاريخ'); pop.setAttribute('data-i18n-skip', '');
    document.body.appendChild(pop); draw();
    var r = i.__dar.getBoundingClientRect(), hgt = pop.offsetHeight, w = pop.offsetWidth;
    pop.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + 'px';
    pop.style.top = (r.bottom + 4 + hgt > innerHeight && r.top > hgt + 8 ? r.top - hgt - 4 : r.bottom + 4) + 'px';
    i.__dar.setAttribute('aria-expanded', 'true');
    pop.querySelector('.dar-g [tabindex="0"]').focus({ preventScroll: true });
  }
  function setup(i) {
    var f = document.createElement('button'), focus = i.focus;
    f.type = 'button'; f.className = 'dar-f'; f.setAttribute('aria-haspopup', 'dialog'); f.setAttribute('aria-expanded', 'false'); f.setAttribute('data-i18n-skip', '');
    f.innerHTML = '<span></span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="2" y="3" width="12" height="11" rx="1.5"/><path d="M2 6.5h12M5 1.5v3M11 1.5v3"/></svg>';
    i.parentNode.insertBefore(f, i); i.__dar = f;
    f.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(i); });
    // The page sets and focuses the input from code: keep our field in step.
    Object.defineProperty(i, 'value', { configurable: true, get: function () { return native.get.call(i); }, set: function (v) { native.set.call(i, v); paint(i); } });
    i.focus = function (o) { if (ar()) f.focus(o); else focus.call(i, o); };
    i.addEventListener('change', function () { paint(i); });
    paint(i);
  }

  document.addEventListener('mousedown', function (e) { if (pop && !pop.contains(e.target) && !inp.__dar.contains(e.target)) close(); }, true);
  document.addEventListener('click', function (e) {
    if (!pop || !pop.contains(e.target)) return;
    e.preventDefault(); e.stopPropagation();   // the page closes its own panels on outside clicks
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.m) { var m = b.dataset.m; cur = month(cur, +m); draw(); pop.querySelector('[data-m="' + m + '"]').focus(); } else choose(b.dataset.d);
  }, true);
  document.addEventListener('keydown', function (e) {
    if (!pop) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); return; }
    if (e.key === 'Tab') { var bs = [].filter.call(pop.querySelectorAll('button'), function (b) { return b.tabIndex === 0; }), at = bs.indexOf(document.activeElement); e.preventDefault(); bs[(at + (e.shiftKey ? bs.length - 1 : 1)) % bs.length].focus(); return; }
    if (!e.target.closest('.dar-g')) return;
    var to = { ArrowRight: -1, ArrowLeft: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (to) cur = shift(cur, to); else if (e.key === 'PageUp') cur = month(cur, -1); else if (e.key === 'PageDown') cur = month(cur, 1); else return;
    e.preventDefault(); e.stopPropagation(); draw(true);
  }, true);
  window.addEventListener('resize', function () { close(); });
  window.addEventListener('scroll', function (e) { if (pop && !pop.contains(e.target)) close(); }, true);
  document.addEventListener('i18n:change', function () { close(); document.querySelectorAll('input[type=date]').forEach(function (i) { if (i.__dar) paint(i); }); });
  function ready() { document.querySelectorAll('.date-custom input[type=date]').forEach(setup); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
