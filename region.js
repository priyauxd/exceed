/* Region switch: UAE | KSA (top bar, next to the language switch).
 *
 * Page markup and mock data are authored for the UAE. For KSA this file supplies
 *   1. wording: RULES (English) and RULES_AR (Arabic) rewrite text as it enters the DOM (called from i18n.js);
 *   2. settings: REGION.cfg (currency, dial code, provinces, banks, ID check…) for code that behaves differently.
 *
 * Adding KSA-only content or behaviour:
 *   HTML  <div data-only-region="ksa">…</div>  /  data-only-region="uae"
 *   JS    if (REGION.is('ksa')) { … }   or add a key to both CFG blocks and read REGION.cfg.key
 *
 * Switching reloads the page, so the region never changes during a page's life.
 * A link can carry it: ?region=ksa / ?region=uae. Load this file before i18n.js. */
(function () {
  var KEY = 'exeed-region';
  // UAE only for now: the switch is not shown, and saved choices and ?region= links are ignored.
  // Set SWITCH to true to bring back the UAE | KSA switch and the KSA wording below.
  var SWITCH = false;
  var id = 'uae';
  if (SWITCH) {
    try { id = localStorage.getItem(KEY) === 'ksa' ? 'ksa' : 'uae'; } catch (e) {}
    var qs = /[?&]region=(uae|ksa)\b/.exec(location.search);
    if (qs) { id = qs[1]; try { localStorage.setItem(KEY, id); } catch (e) {} }
  }

  var CFG = {
    uae: {
      name: 'United Arab Emirates', iso3: 'ARE', locale: 'ar-AE', currency: 'AED', dial: '971',
      provinces: ['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah']
    },
    ksa: {
      name: 'Saudi Arabia', iso3: 'SAU', locale: 'ar-SA', currency: 'SAR', dial: '966',
      provinces: ['Riyadh', 'Makkah', 'Madinah', 'Eastern Province', 'Qassim', 'Asir', 'Tabuk', 'Hail', 'Northern Borders', 'Jazan', 'Najran', 'Al Baha', 'Al Jouf'],
      banks: [
        { n: 'Al Rajhi Bank', s: 'Islamic Auto Finance' }, { n: 'Saudi National Bank', s: 'Auto Finance' },
        { n: 'Riyad Bank', s: 'Auto Finance' }, { n: 'Saudi Awwal Bank', s: 'Auto Finance' },
        { n: 'Banque Saudi Fransi', s: 'Auto Finance' }, { n: 'Arab National Bank', s: 'Auto Finance' },
        { n: 'Alinma Bank', s: 'Islamic Auto Finance' }, { n: 'Bank Albilad', s: 'Islamic Auto Finance' }
      ]
    }
  };

  // Order matters: specific phrases before the single words inside them.
  // No output may match a rule again (text can pass through more than once).
  var RULES = [
    // identity, authorities, documents
    [/E-ID \/ UAE Pass/g, 'National ID / Nafath'], [/UAE Pass/g, 'Nafath'],
    [/Emirates ID, VIN/g, 'National ID, VIN'], [/Emirates ID/g, 'National ID / Iqama'],
    [/\b784-(?:19|20)(\d\d)-(\d{7})-\d\b/g, '1$2$1'], [/\b784-1985\b/g, '11234567'],
    [/Trade licence/g, 'Commercial registration'], [/\bICP\b/g, 'MOI'], [/\bFTA\b/g, 'ZATCA'], [/\bADDED\b/g, 'MC'],
    [/RTA Dubai/g, 'Muroor'], [/\bDXB-/g, 'RUH-'], [/\b(?:Dubai|Sharjah|Abu Dhabi) ([A-Z]) (\d{4})\d?\b/g, '$1 B D $2'],
    // banks and companies
    [/Emirates NBD/g, 'Al Rajhi Bank'], [/First Abu Dhabi Bank/g, 'Saudi National Bank'], [/Abu Dhabi Commercial Bank|\bADCB\b/g, 'Riyad Bank'],
    [/Abu Dhabi Islamic Bank/g, 'Bank Albilad'], [/Dubai Islamic Bank/g, 'Alinma Bank'], [/Emirates Islamic/g, 'Bank Aljazira'], [/Mashreq Bank/g, 'Saudi Awwal Bank'],
    [/Emirates Flight Catering/g, 'Najd Flight Catering'], [/Dubai Taxi Corporation/g, 'Riyadh Taxi Company'],
    // places
    [/United Arab Emirates/g, 'Saudi Arabia'], [/Northern Emirates/g, 'Eastern Province'],
    [/Sheikh Zayed R(?:oa)?d/g, 'King Fahd Road'], [/\bSZR\b/g, 'KFR'], [/Etihad Road/g, 'Al Tahlia Street'],
    [/Hamdan Bin Mohammed St/g, 'Prince Sultan St'], [/Dubai Investments Park/g, 'Riyadh Industrial City'],
    [/Al Quoz/g, 'Al Sulay'], [/Mussafah/g, 'Al Khumrah'], [/Al Barsha/g, 'Al Malqa'], [/Jumeirah/g, 'Hittin'], [/Al Reem/g, 'Obhur'],
    [/Dubai/g, 'Riyadh'], [/Abu ?[Dd]habi/g, 'Jeddah'], [/Sharjah/g, 'Dammam'], [/\bDeira\b/g, 'Olaya'], [/\bAl Ain\b/g, 'Makkah'],
    [/\bAjman\b/g, 'Taif'], [/Ras Al Khaimah/g, 'Tabuk'], [/Fujairah/g, 'Abha'], [/Umm Al Quwain/g, 'Hail'],
    [/\bDEI\b/g, 'OLY'], [/\bAUH\b/g, 'JED'], [/\bSHJ\b/g, 'DMM'], [/\bAAN\b/g, 'MKK'],
    // money, phone, email
    [/UAE Dirham/g, 'Saudi Riyal'], [/\bAED\b/g, 'SAR'], [/\bdirham/g, 'riyal'], [/\bDirham/g, 'Riyal'],
    [/\+971 4 /g, '+966 11 '], [/\+971 2 /g, '+966 12 '], [/\+971 6 /g, '+966 13 '], [/\+971/g, '+966'],
    [/(@[\w-]+)\.ae\b/g, '$1.sa'],
    [/\bUAE\b/g, 'KSA'], [/\bEmirates?\b/g, 'Province']
  ];
  var B = '(^|[^\\u0621-\\u064a])', E = '(?![\\u0621-\\u064a])';   // Arabic word boundaries ("مديرة" is not "ديرة")
  function city(from, to) {                                        // "دبي", "بدبي", "لدبي" (ل + ال → لل)
    var al = to.slice(0, 2) === 'ال';
    return [new RegExp(B + '([وف]?)([بلك]?)' + from + E, 'g'), function (_, b, w, p) { return b + w + (p === 'ل' && al ? 'لل' + to.slice(2) : p + to); }];
  }
  var RULES_AR = [
    [/UAE Pass|Nafath/g, 'نفاذ'],
    [/الهوية الإماراتية/g, 'الهوية الوطنية / الإقامة'], [/الإمارات العربية المتحدة/g, 'المملكة العربية السعودية'],
    [/الإمارات الشمالية/g, 'المنطقة الشرقية'], [/(شارع )?الشيخ زايد/g, function (_, s) { return s ? 'طريق الملك فهد' : 'الملك فهد'; }],
    city('دبي', 'الرياض'), city('أبو ?ظبي', 'جدة'), city('الشارقة', 'الدمام'), city('ديرة', 'العليا'), city('العين', 'مكة المكرمة'),
    [/د\.إ(?![\u0621-\u064a])/g, 'ر.س'], [/درهم إماراتي/g, 'ريال سعودي'], [/درهم/g, 'ريال'], [/الإمارة/g, 'المنطقة'], [/الإمارات/g, 'المملكة']
  ];

  function run(s, rules) { for (var i = 0; i < rules.length; i++) s = s.replace(rules[i][0], rules[i][1]); return s; }
  // Currency of the open record. A lead of a KSA company shows SAR while everything else stays as it is.
  var cur = /[?&]cur=SAR\b/.test(location.search) ? 'SAR' : 'AED', SYM = null;
  var CUR = [[/UAE Dirham/g, 'Saudi Riyal'], [/\bAED\b/g, 'SAR'], [/\bdirham/g, 'riyal'], [/\bDirham/g, 'Riyal'],
    [/د\.إ(?![\u0621-\u064a])/g, 'ر.س'], [/درهم إماراتي/g, 'ريال سعودي'], [/درهم/g, 'ريال']];
  function symbol() {   // no drawn riyal sign in the project yet, so the dirham symbol becomes "SAR"
    var sym = document.getElementById('dhSym'); if (!sym) return;
    if (SYM == null) SYM = sym.innerHTML;
    var sar = cur === 'SAR' || id === 'ksa';
    document.documentElement.setAttribute('data-currency', sar ? 'SAR' : 'AED');
    sym.style.overflow = sar ? 'visible' : '';   // inline, so <use> copies keep it
    sym.innerHTML = sar ? '<text x="500" y="790" text-anchor="middle" font-size="1000" font-weight="inherit" fill="currentColor">SAR</text>' : SYM;
  }
  function setCurrency(c) {
    if (c === cur) return;
    cur = c; symbol();
    if (window.I18N && I18N.refresh) I18N.refresh();
  }

  // UAE text → text for the current region.
  function text(s) {
    if (s == null) return s;
    if (id === 'uae') return cur === 'SAR' ? run(String(s), CUR) : s;
    s = String(s);
    if (/[\u0600-\u06ff]/.test(s)) s = run(s, RULES_AR);
    return run(s, RULES);
  }
  // What the user typed in this region → the form the UAE mock data is stored in (for search).
  function base(q) {
    if (id === 'uae') return q;
    return String(q || '')
      .replace(/^\s*1(\d{7})(\d\d)\s*$/, '19$2$1')
      .replace(/\+?966 ?11 ?(?=\d)/, '+971 4 ').replace(/\+?966 ?12 ?(?=\d)/, '+971 2 ').replace(/\+?966 ?13 ?(?=\d)/, '+971 6 ').replace(/\+?966/, '+971')
      .replace(/^\s*([A-Z]) B D (\d{4})\s*$/i, '$1 $2')
      .replace(/riyadh/ig, 'Dubai').replace(/jeddah/ig, 'Abu Dhabi').replace(/dammam/ig, 'Sharjah').replace(/(@[\w-]+)\.sa\b/i, '$1.ae');
  }

  function set(next) {
    if ((next !== 'uae' && next !== 'ksa') || next === id) return;
    try { localStorage.setItem(KEY, next); } catch (e) {}
    var u = new URL(location.href);
    u.searchParams.set('region', next);            // also covers browsers that block storage
    location.replace(u.href);
  }
  function inject() {
    if (!SWITCH || document.querySelector('.region-switch')) return;
    var host = document.querySelector('.topbar .actions') || document.querySelector('.topbar-right') || document.querySelector('.topbar') || document.querySelector('.page-header');
    if (!host) return;
    var box = document.createElement('div');
    box.className = 'region-switch'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Region / المنطقة');
    box.setAttribute('data-i18n-skip', '');
    box.innerHTML = [['uae', 'UAE', 'United Arab Emirates'], ['ksa', 'KSA', 'Kingdom of Saudi Arabia']].map(function (r) {
      return '<button type="button" data-region-id="' + r[0] + '" title="' + r[2] + '" aria-pressed="' + (r[0] === id) + '">' + r[1] + '</button>';
    }).join('');
    box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) set(b.getAttribute('data-region-id')); });
    host.insertBefore(box, host.firstChild);
  }

  document.documentElement.setAttribute('data-region', id);
  window.REGION = { id: id, cfg: CFG[id], is: function (r) { return r === id; }, cfgOf: function (r) { return CFG[r] || CFG[id]; }, text: text, base: base, set: set, setCurrency: setCurrency };
  // Registered before i18n.js's own handler, which then puts the language switch in front of this one.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { inject(); symbol(); }); else { inject(); symbol(); }
  window.addEventListener('pageshow', function (e) {
    var saved = id; try { saved = localStorage.getItem(KEY) || id; } catch (x) {}
    if (SWITCH && e.persisted && saved !== id) set(saved);
  });
})();
