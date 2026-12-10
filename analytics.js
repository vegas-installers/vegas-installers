// Site analytics. Fill in an ID to turn that service on; an empty ID loads nothing.
const VI_ANALYTICS = {
  ga4: 'G-EGJEQ57SR7',  // Google Analytics 4 measurement ID (property vegasinstallers.com, account Vegas Installers)
  googleAds: 'AW-18626981389',  // Google Ads account 263-663-7015
  adsBooking: 'AW-18626981389/6lvGCIuNqskdEI3chLJF',  // Google Ads conversion: a booking completed on the site
  adsCalls: 'AW-18626981389/IhB2CI6NqskdEI3chLJF',  // Google Ads conversion: a call from the site (ad visitors see a Google forwarding number)
  metaPixel: '1331361555790920',  // Meta Pixel ID ("Vegas Installers Pixel", ad account 68681682)
  cfBeacon: ''    // not needed: Cloudflare injects Web Analytics automatically for vegasinstallers.com
};

(function () {
  // A coupon code in the link (?code=XXXX) is remembered from whichever page the visitor lands on: ads can link to any page.
  var code = '';
  try {
    var linked = (new URLSearchParams(location.search).get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (linked) sessionStorage.setItem('vi_code', linked);
    code = sessionStorage.getItem('vi_code') || '';
  } catch (e) {}

  if (VI_ANALYTICS.ga4) {
    var g = document.createElement('script');
    g.async = true;
    g.src = 'https://www.googletagmanager.com/gtag/js?id=' + VI_ANALYTICS.ga4;
    document.head.appendChild(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', VI_ANALYTICS.ga4, code ? { coupon: code } : {});
    if (VI_ANALYTICS.googleAds) {
      gtag('config', VI_ANALYTICS.googleAds);
      if (VI_ANALYTICS.adsCalls) gtag('config', VI_ANALYTICS.adsCalls, { phone_conversion_number: '725-425-8324' });
    }
  }

  if (VI_ANALYTICS.metaPixel) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', VI_ANALYTICS.metaPixel);
    fbq('track', 'PageView');
  }

  if (VI_ANALYTICS.cfBeacon) {
    var c = document.createElement('script');
    c.defer = true;
    c.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    c.setAttribute('data-cf-beacon', JSON.stringify({ token: VI_ANALYTICS.cfBeacon }));
    document.head.appendChild(c);
  }

  // Calls, texts and Book clicks are the leads; report them to every service that is on.
  function lead(method) {
    if (window.gtag) gtag('event', 'generate_lead', { method: method, coupon: code || undefined });
    if (window.fbq) fbq('track', 'Contact', { method: method, coupon: code || undefined });
  }
  // Bookings made in the embedded Zenbooker form (Zenbooker.js widget events): started, time chosen, completed.
  // A completed booking is the conversion: it carries the total and any coupon code.
  function ev(name, p) { if (window.gtag) gtag('event', name, p); }
  var tries = 0;
  (function hook() {
    if (!window.Zenbooker || typeof Zenbooker.on !== 'function') { if (tries++ < 40) setTimeout(hook, 500); return; }
    Zenbooker.on('service_area_check', function (e) {
      var loc = e.customer_location || {};
      ev('booking_started', { in_service_area: !!e.within_service_area, territory: e.territory_name || undefined, zip: loc.postal_code || undefined, coupon: code || undefined });
    });
    Zenbooker.on('timeslot_selected', function () { ev('booking_time_selected', { coupon: code || undefined }); });
    Zenbooker.on('step_changed', function (e) { e = e || {}; ev('booking_step', { step: e.step_name || e.step || e.name || e.to || undefined, coupon: code || undefined }); });
    Zenbooker.on('coupon_applied', function (e) { ev('booking_coupon_applied', { coupon: (e && e.coupon_code) || code || undefined }); });
    Zenbooker.on('submission', function (e) {
      var total = Number(e.booking_total) || 0;
      // Enhanced conversions: when the form hands back the customer's contact details, Google matches the booking to the ad click.
      var c = e.customer || {}, email = e.customer_email || c.email || e.email, phone = e.customer_phone || c.phone || e.phone;
      if (window.gtag && (email || phone)) gtag('set', 'user_data', { email: email || undefined, phone_number: phone || undefined });
      if (VI_ANALYTICS.adsBooking) ev('conversion', { send_to: VI_ANALYTICS.adsBooking, value: total, currency: 'USD' });
      ev('booking_completed', { value: total, currency: 'USD', service: e.service_name, booking_flow: e.booking_flow, coupon: e.coupon_code || code || undefined });
      if (window.fbq) fbq('track', 'Schedule', { value: total, currency: 'USD', content_name: e.service_name, coupon: e.coupon_code || code || undefined });
    });
  })();

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('tel:') === 0) lead('call');
    else if (href.indexOf('sms:') === 0) lead('text');
    else if (a.id === 'hero-cta') { if (window.gtag) gtag('event', 'check_pricing', { coupon: code || undefined }); }
    else if (/#book$/.test(href)) lead('book');
  });
})();
