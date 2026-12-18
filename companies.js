/* Companies a lead can belong to. Edit this list only: the lead forms, header Location, and
 * currency all read from it.
 *   code, name   shown as "code - name"
 *   country      'UAE' or 'KSA'
 *   currency     'AED' or 'SAR'
 *   showrooms    options of the Showroom field for this company ("Place Type — City") */
(function () {
  var UAE = { country: 'UAE', currency: 'AED' }, KSA = { country: 'KSA', currency: 'SAR' };
  function c(code, name, where, showrooms) { return { code: code, name: name, country: where.country, currency: where.currency, showrooms: showrooms }; }

  window.COMPANIES = [
    c('6610', 'Al Ghurair Motors LLC', UAE, ['Deira Showroom — Dubai', 'Al Quoz Showroom — Dubai', 'Mussafah Showroom — Abu Dhabi']),
    c('6611', 'AG Used Vehicle Trading', UAE, ['Al Awir Showroom — Dubai', 'Industrial Area Showroom — Sharjah']),
    c('6612', 'AG Auto Vehicle Trading', UAE, ['Corniche Showroom — Abu Dhabi', 'Mussafah Showroom — Abu Dhabi']),
    c('6613', 'AG AUTO TRADING LLC - Dealership', UAE, ['Al Quoz Showroom — Dubai', 'Al Wahda Showroom — Sharjah']),
    c('6614', 'AG Auto Spare Parts', UAE, ['Al Quoz Parts Centre — Dubai', 'Mussafah Parts Centre — Abu Dhabi']),
    c('6621', 'AG Auto Services LLC', UAE, ['Al Quoz Service Centre — Dubai', 'Mussafah Service Centre — Abu Dhabi']),
    c('6631', 'AG Cars Services LLC', UAE, ['Deira Service Centre — Dubai', 'Industrial Area Service Centre — Sharjah']),
    c('6632', 'AG Car Care General Trading LLC', UAE, ['Al Quoz Service Centre — Dubai', 'Al Wahda Service Centre — Sharjah']),
    c('6633', 'AG Cars vehicle testing centre (VTC)', UAE, ['Al Quoz Testing Centre — Dubai', 'Al Awir Testing Centre — Dubai']),
    c('6634', 'AG car centre - Vehicle testing', UAE, ['Deira Testing Centre — Dubai', 'Mussafah Testing Centre — Abu Dhabi']),
    c('6651', 'AG AUTO TRADING LLC - Exeed', UAE, ['EXEED Dubai', 'EXEED Abu Dhabi', 'EXEED Sharjah']),
    c('6656', 'Lepas UAE', UAE, ['Al Quoz Showroom — Dubai', 'Corniche Showroom — Abu Dhabi']),
    c('6686', 'MHERO UAE', UAE, ['Sheikh Zayed Road Showroom — Dubai', 'Corniche Showroom — Abu Dhabi']),
    c('6643', 'WA Dealership Sales', UAE, ['Deira Showroom — Dubai', 'Al Wahda Showroom — Sharjah']),
    c('6644', 'WA After Sales Service', UAE, ['Al Quoz Service Centre — Dubai', 'Industrial Area Service Centre — Sharjah']),
    c('6645', 'WA Multi brand trading Parts', UAE, ['Al Quoz Parts Centre — Dubai', 'Industrial Area Parts Centre — Sharjah']),
    c('6617', 'Western Auto Company Ltd', UAE, ['Deira Showroom — Dubai', 'Mussafah Showroom — Abu Dhabi']),
    c('6661', 'Arabian Heritage Motors', KSA, ['Olaya Showroom — Riyadh', 'Tahlia Street Showroom — Jeddah', 'Corniche Showroom — Dammam']),
    c('6671', 'AG Auto Trading - RELY', UAE, ['Al Quoz Showroom — Dubai', 'Al Wahda Showroom — Sharjah']),
    c('6681', 'Arabian Frontier - MHERO', KSA, ['King Fahd Road Showroom — Riyadh', 'Madinah Road Showroom — Jeddah']),
    c('6691', 'Arabian Frontier - VOYAH', KSA, ['Khurais Road Showroom — Riyadh', 'Prince Sultan Road Showroom — Jeddah', 'Corniche Showroom — Al Khobar'])
  ];
  window.COMPANY_DEFAULT = '6651';   // existing mock leads are EXEED UAE
})();
