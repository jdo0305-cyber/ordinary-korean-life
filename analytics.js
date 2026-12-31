/* Analytics loader: Microsoft Clarity + Google Analytics 4.
   Both tools set cookies, and this site has no cookie consent banner, so they
   are not loaded for visitors in the EEA, the UK or Switzerland.
   The country comes from Cloudflare's own /cdn-cgi/trace endpoint. If it cannot
   be read, nothing is loaded. */
(function () {
  "use strict";

  var CLARITY_ID = "100k8r9vpjq";
  var GA_ID = "G-9H2MY21VS9";

  var NO_ANALYTICS = (
    "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE " + // EU
    "IS LI NO " +                // rest of the EEA
    "GB GI GG JE IM CH " +       // UK and nearby territories, Switzerland
    "AX GF GP MF MQ RE YT"       // EU regions with their own country code
  ).split(" ");

  function addScript(src) {
    var s = document.createElement("script");
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }

  function start() {
    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    addScript("https://www.clarity.ms/tag/" + CLARITY_ID);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID);
    addScript("https://www.googletagmanager.com/gtag/js?id=" + GA_ID);
  }

  if (!window.fetch) return;
  fetch("/cdn-cgi/trace", { cache: "no-store" })
    .then(function (res) { return res.ok ? res.text() : ""; })
    .then(function (text) {
      var match = /^loc=([A-Z]{2})\s*$/m.exec(text);
      var country = match ? match[1] : "XX";
      if (country === "XX" || NO_ANALYTICS.indexOf(country) !== -1) return;
      start();
    })
    .catch(function () { /* country unknown: leave analytics off */ });
})();
