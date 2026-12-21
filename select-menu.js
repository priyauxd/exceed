/* Dropdown menu in the app's own design, in place of the browser's list.
 * Works on every <select> of the page: the <select> keeps the value and its onchange,
 * only the list that opens is ours. Touch screens keep their native picker. */
(function () {
  var css = '.sm-menu{position:fixed;z-index:99999;box-sizing:border-box;overflow:auto;padding:4px;background:var(--surface,var(--panel2,#fff));border:1px solid var(--border,var(--line,#e7eaee));border-radius:10px;box-shadow:0 12px 28px rgba(10,14,22,.22);font-family:inherit;text-align:start}' +
    '.sm-opt{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 10px;min-height:34px;box-sizing:border-box;border-radius:6px;font-size:13px;font-weight:500;line-height:1.35;color:var(--ink,#14171c);cursor:pointer}' +
    '.sm-opt.hl{background:var(--bg,#f4f6f8)}.sm-opt[aria-selected="true"]{font-weight:700}.sm-opt[aria-disabled="true"]{opacity:.45;cursor:default}' +
    '.sm-opt svg{flex:none;width:16px;height:16px;visibility:hidden}.sm-opt[aria-selected="true"] svg{visibility:visible}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var sel = null, menu = null, hl = -1, typed = '', typedAt = 0, touch = false;

  function rows() { return menu ? menu.children : []; }
  function mark(i) {
    if (!menu || !rows()[i]) return;
    if (rows()[hl]) rows()[hl].classList.remove('hl');
    hl = i; rows()[i].classList.add('hl'); rows()[i].scrollIntoView({ block: 'nearest' });
    sel.setAttribute('aria-activedescendant', rows()[i].id);
  }
  function close() {
    if (!menu) return;
    menu.remove(); menu = null; hl = -1;
    sel.removeAttribute('aria-expanded'); sel.removeAttribute('aria-activedescendant'); sel.removeAttribute('aria-controls');
    sel = null;
  }
  function open(s) {
    close(); if (s.disabled || !s.options.length) return;
    sel = s; menu = document.createElement('div');
    menu.className = 'sm-menu'; menu.id = 'sm-menu'; menu.setAttribute('role', 'listbox'); menu.setAttribute('data-i18n-skip', '');   // labels are copied already translated
    menu.setAttribute('aria-label', s.getAttribute('aria-label') || '');
    menu.dir = getComputedStyle(s).direction;
    Array.prototype.forEach.call(s.options, function (o, i) {
      var d = document.createElement('div'), t = document.createElement('span');
      d.className = 'sm-opt'; d.id = 'sm-opt-' + i; d.setAttribute('role', 'option'); d.setAttribute('aria-selected', String(i === s.selectedIndex));
      if (o.disabled) d.setAttribute('aria-disabled', 'true');
      t.textContent = o.text; d.appendChild(t);
      d.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 5"/></svg>');
      menu.appendChild(d);
    });
    document.body.appendChild(menu);
    // Under the field, or above it when there is more room there.
    var r = s.getBoundingClientRect(), below = innerHeight - r.bottom - 12, above = r.top - 12, want = Math.min(menu.scrollHeight + 2, 300), up = below < want && above > below;
    menu.style.minWidth = r.width + 'px'; menu.style.maxWidth = Math.max(r.width, Math.min(360, innerWidth - 16)) + 'px';
    menu.style.maxHeight = Math.min(300, up ? above : below) + 'px';
    var w = menu.offsetWidth, x = menu.dir === 'rtl' ? r.right - w : r.left;
    menu.style.left = Math.max(8, Math.min(x, innerWidth - w - 8)) + 'px';
    if (up) menu.style.bottom = (innerHeight - r.top + 4) + 'px'; else menu.style.top = (r.bottom + 4) + 'px';
    s.setAttribute('aria-expanded', 'true'); s.setAttribute('aria-controls', 'sm-menu');
    mark(Math.max(0, s.selectedIndex));
  }
  function pick(i) {
    var s = sel; if (!s || !s.options[i] || s.options[i].disabled) return;
    var changed = i !== s.selectedIndex, id = s.id, prop = s.getAttribute('data-prop');
    close();
    if (changed) { s.selectedIndex = i; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); }
    // The page may have redrawn the field: put the focus back on it.
    var f = s.isConnected ? s : id ? document.getElementById(id) : prop ? document.querySelector('select[data-prop="' + prop + '"]') : null;
    if (f) f.focus({ preventScroll: true });
  }
  function step(d) { var n = rows().length, i = hl; do { i += d; } while (i >= 0 && i < n && sel.options[i].disabled); if (i >= 0 && i < n) mark(i); }
  function swallow(e) { e.preventDefault(); e.stopPropagation(); }
  function selectAt(e) { var s = e.target.closest && e.target.closest('select'); return s && !s.multiple && s.size < 2 ? s : null; }

  addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; }, true);
  addEventListener('mousedown', function (e) {
    if (menu && menu.contains(e.target)) { swallow(e); return; }
    var s = selectAt(e), was = sel;
    if (s && !touch && e.button === 0) { e.preventDefault(); s.focus({ preventScroll: true }); if (was === s) close(); else open(s); return; }
    close();
  }, true);
  addEventListener('click', function (e) {
    if (!menu || !menu.contains(e.target)) return;
    swallow(e);
    var o = e.target.closest('.sm-opt'); if (o) pick(Array.prototype.indexOf.call(rows(), o));
  }, true);
  addEventListener('mousemove', function (e) {
    var o = menu && e.target.closest && e.target.closest('.sm-opt'); if (o) { var i = Array.prototype.indexOf.call(rows(), o); if (i !== hl && !sel.options[i].disabled) mark(i); }
  }, true);
  addEventListener('keydown', function (e) {
    var k = e.key;
    if (!menu) {
      var s = selectAt(e);
      if (s && !e.ctrlKey && !e.metaKey && (k === ' ' || k === 'Enter' || k === 'ArrowDown' || k === 'ArrowUp')) { swallow(e); open(s); }
      return;
    }
    if (k === 'Tab') { close(); return; }
    if (k === 'Escape') { swallow(e); close(); }
    else if (k === 'Enter' || (k === ' ' && !typed)) { swallow(e); pick(hl); }
    else if (k === 'ArrowDown') { swallow(e); step(1); }
    else if (k === 'ArrowUp') { swallow(e); step(-1); }
    else if (k === 'Home') { swallow(e); mark(0); }
    else if (k === 'End') { swallow(e); mark(rows().length - 1); }
    else if (k.length === 1 && !e.ctrlKey && !e.metaKey) {   // type to jump
      swallow(e); var now = Date.now(); typed = now - typedAt > 700 ? k : typed + k; typedAt = now;
      for (var i = 0; i < sel.options.length; i++) if (sel.options[i].text.replace(/[\u2066-\u2069]/g, '').trim().toLowerCase().indexOf(typed.toLowerCase()) === 0) { mark(i); break; }
      setTimeout(function () { if (Date.now() - typedAt >= 700) typed = ''; }, 720);
    }
  }, true);
  addEventListener('scroll', function (e) { if (menu && !(e.target.nodeType === 1 && menu.contains(e.target))) close(); }, true);
  addEventListener('resize', close); addEventListener('blur', close);
})();
