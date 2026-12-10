// Site analytics. Fill in an ID to turn that service on; an empty ID loads nothing.
const VI_ANALYTICS = {
  ga4: 'G-EGJEQ57SR7',  // Google Analytics 4 measurement ID (property vegasinstallers.com, account Vegas Installers)
  metaPixel: '1331361555790920',  // Meta Pixel ID ("Vegas Installers Pixel", ad account 68681682)
  cfBeacon: ''    // not needed: Cloudflare injects Web Analytics automatically for vegasinstallers.com
};

(function () {
  var code = '';
  try { code = sessionStorage.getItem('vi_code') || ''; } catch (e) {}

  if (VI_ANALYTICS.ga4) {
    var g = document.createElement('script');
    g.async = true;
    g.src = 'https://www.googletagmanager.com/gtag/js?id=' + VI_ANALYTICS.ga4;
    document.head.appendChild(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', VI_ANALYTICS.ga4, code ? { coupon: code } : {});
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
    Zenbooker.on('service_area_check', function (e) { ev('booking_started', { in_service_area: !!e.within_service_area, coupon: code || undefined }); });
    Zenbooker.on('timeslot_selected', function () { ev('booking_time_selected', { coupon: code || undefined }); });
    Zenbooker.on('submission', function (e) {
      var total = Number(e.booking_total) || 0;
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
