/* ============================================================
   NextPrint — live prices, offers and online-payment switch
   Set from admin.html -> Pricing, read by every page.

   Database (under the existing "shop" path):
     shop/pricing        { blackAndWhite, color, photoPaper }
     shop/offers/<id>    { minPages, blackAndWhite, color, photoPaper, active }
     shop/offersManaged  true once offers are edited in admin, so that
                         "all offers deleted" does not bring back the
                         default offer from config.js
     shop/razorpay       false = online payment switched off

   config.js only supplies the starting values until you save in admin.
   ============================================================ */
(function () {
  var TYPES = { bw: 'blackAndWhite', color: 'color', photo: 'photoPaper' };

  function num(v) {
    if (v === null || v === undefined || v === '') return null;
    v = Number(v);
    return isFinite(v) && v > 0 ? v : null;
  }

  function read(shop) {
    shop = shop || {};
    var saved = shop.pricing || {}, defaults = CONFIG.pricing || {};
    var pricing = {};
    Object.keys(TYPES).forEach(function (t) {
      var k = TYPES[t];
      pricing[k] = num(saved[k]) || num(defaults[k]) || 0;
    });

    var raw = shop.offers || {};
    if (!shop.offersManaged && !shop.offers && CONFIG.offer) raw = { 'default': CONFIG.offer };
    var offers = Object.keys(raw).map(function (id) {
      var o = raw[id] || {};
      return {
        id: id,
        minPages: Math.floor(num(o.minPages) || 0),
        blackAndWhite: num(o.blackAndWhite),
        color: num(o.color),
        photoPaper: num(o.photoPaper),
        active: o.active !== false
      };
    }).filter(function (o) { return o.minPages > 0; })
      .sort(function (a, b) { return a.minPages - b.minPages; });

    var razorpay = typeof shop.razorpay === 'boolean' ? shop.razorpay : CONFIG.paymentsEnabled !== false;
    return { pricing: pricing, offers: offers, razorpay: razorpay };
  }

  var state = read(null);
  var listeners = [];
  var started = false;
  var resolveReady;

  var P = window.Pricing = {
    loaded: false,
    ready: new Promise(function (res) { resolveReady = res; }),

    // normal price per page. type: 'bw' | 'color' | 'photo'
    base: function (type) { return state.pricing[TYPES[type] || TYPES.bw]; },

    // price per page for an order of `pages` pages: the cheapest of the
    // normal price and every switched-on offer the order qualifies for
    rate: function (type, pages) {
      var key = TYPES[type] || TYPES.bw, best = state.pricing[key];
      state.offers.forEach(function (o) {
        if (o.active && pages >= o.minPages && o[key] !== null && o[key] < best) best = o[key];
      });
      return best;
    },

    offers: function () { return state.offers; },
    activeOffers: function () { return state.offers.filter(function (o) { return o.active; }); },
    razorpayOn: function () { return state.razorpay; },

    // cb runs on the first load and after every change made in admin
    watch: function (db, cb) {
      if (cb) { listeners.push(cb); if (P.loaded) cb(); }
      if (started || !db) return;
      started = true;
      function apply(shop) {
        state = read(shop);
        P.loaded = true;
        document.documentElement.classList.add('prices-ready');
        resolveReady();
        listeners.forEach(function (fn) { fn(); });
      }
      db.ref('shop').on('value',
        function (snap) { apply(snap.val()); },
        function (err) {
          console.warn('NextPrint: could not load prices, using config.js values.', err);
          apply(null);
        });
    }
  };
})();
