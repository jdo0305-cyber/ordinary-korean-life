/* ==========================================================================
   Ordinary Korean Life — small, dependency-free interactions
   1. Mobile navigation toggle
   2. Stories: category tabs (All / Korea vs US Prices / Everyday Life / Family Travel / Places Beyond Seoul)
      + pagination (6 cards per page)
   3. Reading progress bar + TOC highlighting on guide pages
   4. Contact form: opens the visitor's email app (no backend required)
   5. Footer year
   6. Footer visitor counter (Today / Total)
   ========================================================================== */

(function () {
  "use strict";

  var doc = document;

  /* ---------- 1. Mobile navigation ---------- */
  var navToggle = doc.querySelector(".nav-toggle");
  var primaryNav = doc.getElementById("primary-nav");

  function setNav(open) {
    if (!navToggle || !primaryNav) return;
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    primaryNav.classList.toggle("is-open", open);
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", function () {
      var open = navToggle.getAttribute("aria-expanded") !== "true";
      setNav(open);
    });
    primaryNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setNav(false);
    });
    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setNav(false);
        navToggle.focus();
      }
    });
    doc.addEventListener("click", function (event) {
      if (
        navToggle.getAttribute("aria-expanded") === "true" &&
        !event.target.closest(".site-header")
      ) {
        setNav(false);
      }
    });
  }

  /* ---------- 2. Stories: 4 category tabs + pagination (6 per page; all cards stay in the DOM) ---------- */
  var storiesSection = doc.getElementById("stories");
  var storiesGrid = storiesSection ? storiesSection.querySelector(".card-grid") : null;
  var pager = doc.querySelector("[data-pagination]");
  var categoryTabs = Array.prototype.slice.call(doc.querySelectorAll("[data-category-tab]"));

  if (storiesSection && storiesGrid) {
    var storyCards = Array.prototype.slice.call(storiesGrid.querySelectorAll(".guide-card"));
    var PER_PAGE = 6;
    var CATEGORY_LABELS = {
      "all": "All",
      "prices": "Korea vs US Prices",
      "everyday": "Everyday Life",
      "family-travel": "Family Travel",
      "beyond-seoul": "Places Beyond Seoul"
    };
    var activeCategory = "all";
    var currentPage = 1;
    var totalPages = 1;

    var pageStatus = pager ? pager.querySelector("[data-page-status]") : null;
    var pageNumbers = pager ? pager.querySelector("[data-page-numbers]") : null;
    var prevBtn = pager ? pager.querySelector("[data-page-prev]") : null;
    var nextBtn = pager ? pager.querySelector("[data-page-next]") : null;

    var cardCategory = function (card) {
      var value = card.getAttribute("data-category") || "";
      return value !== "all" && CATEGORY_LABELS[value] ? value : "";
    };

    // Counts come from the cards already in the markup.
    var counts = { "all": storyCards.length, "prices": 0, "everyday": 0, "family-travel": 0, "beyond-seoul": 0 };
    storyCards.forEach(function (card) {
      var cat = cardCategory(card);
      if (cat) counts[cat] += 1;
    });
    categoryTabs.forEach(function (tab) {
      var key = tab.getAttribute("data-category-tab");
      var countEl = tab.querySelector("[data-category-count]");
      if (countEl && typeof counts[key] === "number") countEl.textContent = "(" + counts[key] + ")";
    });

    var categoryCards = function () {
      if (activeCategory === "all") return storyCards.slice();
      return storyCards.filter(function (card) { return cardCategory(card) === activeCategory; });
    };

    var syncTabs = function () {
      categoryTabs.forEach(function (tab) {
        var pressed = tab.getAttribute("data-category-tab") === activeCategory;
        tab.setAttribute("aria-pressed", pressed ? "true" : "false");
      });
    };

    var renderPageNumbers = function () {
      if (!pager) return;
      pager.hidden = totalPages <= 1;
      if (!pageNumbers) return;
      pageNumbers.textContent = "";
      for (var i = 1; i <= totalPages; i++) {
        var btn = doc.createElement("button");
        btn.type = "button";
        btn.className = "page-btn page-num" + (i === currentPage ? " is-current" : "");
        btn.textContent = String(i);
        btn.setAttribute("data-page", String(i));
        btn.setAttribute("aria-label", "Page " + i);
        if (i === currentPage) btn.setAttribute("aria-current", "page");
        pageNumbers.appendChild(btn);
      }
    };

    var showPage = function (page, opts) {
      opts = opts || {};
      var list = categoryCards();
      totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
      if (page < 1) page = 1;
      if (page > totalPages) page = totalPages;
      currentPage = page;

      var start = (page - 1) * PER_PAGE;
      var end = Math.min(start + PER_PAGE, list.length);
      storyCards.forEach(function (card) { card.setAttribute("hidden", ""); });
      list.slice(start, end).forEach(function (card) { card.removeAttribute("hidden"); });

      if (pageStatus) {
        pageStatus.textContent =
          list.length === 0
            ? "No stories in this category yet"
            : "Showing " + (start + 1) + "\u2013" + end + " of " + list.length +
              (activeCategory === "all" ? " stories" : " in " + CATEGORY_LABELS[activeCategory]);
      }
      if (prevBtn) prevBtn.disabled = page === 1;
      if (nextBtn) nextBtn.disabled = page === totalPages;
      syncTabs();
      renderPageNumbers();

      if (opts.updateUrl !== false && window.history && window.history.replaceState) {
        try {
          var url = new URL(window.location.href);
          if (activeCategory === "all") url.searchParams.delete("category");
          else url.searchParams.set("category", activeCategory);
          if (page === 1) url.searchParams.delete("page");
          else url.searchParams.set("page", String(page));
          url.hash = "stories";
          window.history.replaceState(null, "", url.toString());
        } catch (e) { /* keep the URL as it is */ }
      }

      if (opts.scroll) {
        var header = doc.querySelector(".site-header");
        var offset = (header ? header.offsetHeight : 0) + 12;
        var top = storiesSection.getBoundingClientRect().top +
          (window.pageYOffset || doc.documentElement.scrollTop || 0) - offset;
        var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        try {
          window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "instant" : "smooth" });
        } catch (e) {
          window.scrollTo(0, Math.max(0, top));
        }
      }
    };

    categoryTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var key = tab.getAttribute("data-category-tab");
        if (!CATEGORY_LABELS[key]) key = "all";
        if (key === activeCategory && currentPage === 1) return;
        activeCategory = key;
        showPage(1, { scroll: false });
      });
    });

    // Hero shortcut buttons (Korea vs US Prices / Places Koreans Actually Visit / Everyday Life in Korea):
    // slide down to Stories on the matching tab and keep ?category=... in the URL.
    Array.prototype.forEach.call(doc.querySelectorAll("[data-stories-jump]"), function (btn) {
      btn.addEventListener("click", function (event) {
        var key = btn.getAttribute("data-stories-jump");
        if (!CATEGORY_LABELS[key]) key = "all";
        event.preventDefault();
        activeCategory = key;
        showPage(1, { scroll: true });
      });
    });

    if (pager) {
      pager.addEventListener("click", function (event) {
        var target = event.target.closest ? event.target.closest("button") : null;
        if (!target || target.disabled) return;
        if (target.hasAttribute("data-page-prev")) showPage(currentPage - 1, { scroll: true });
        else if (target.hasAttribute("data-page-next")) showPage(currentPage + 1, { scroll: true });
        else if (target.hasAttribute("data-page")) {
          var wanted = parseInt(target.getAttribute("data-page"), 10);
          if (wanted && wanted !== currentPage) showPage(wanted, { scroll: true });
        }
      });
    }

    try {
      var params = new URLSearchParams(window.location.search);
      var catParam = params.get("category");
      if (catParam && CATEGORY_LABELS[catParam]) activeCategory = catParam;
      var pageParam = parseInt(params.get("page"), 10);
      showPage(pageParam || 1, { updateUrl: false });
    } catch (e) {
      showPage(1, { updateUrl: false });
    }
  }

  /* ---------- 3. Reading progress + TOC active state ---------- */
  var progressFill = doc.querySelector(".progress-bar span");
  if (progressFill) {
    var updateProgress = function () {
      var scrollTop = window.scrollY || doc.documentElement.scrollTop;
      var height = doc.documentElement.scrollHeight - window.innerHeight;
      var pct = height > 0 ? Math.min(100, Math.max(0, (scrollTop / height) * 100)) : 0;
      progressFill.style.width = pct + "%";
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();
  }

  var tocLinks = Array.prototype.slice.call(doc.querySelectorAll(".toc a[href^='#']"));
  if (tocLinks.length && "IntersectionObserver" in window) {
    var linkFor = {};
    tocLinks.forEach(function (link) {
      linkFor[link.getAttribute("href").slice(1)] = link;
    });
    var headings = tocLinks
      .map(function (link) { return doc.getElementById(link.getAttribute("href").slice(1)); })
      .filter(Boolean);

    var setActive = function (id) {
      tocLinks.forEach(function (link) {
        link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
      });
    };

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-20% 0px -70% 0px", threshold: 0 }
    );
    headings.forEach(function (h) { observer.observe(h); });
  }

  /* ---------- 4. Contact form (mailto) ---------- */
  var mailForm = doc.querySelector("form[data-mailto-form]");
  if (mailForm) {
    mailForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var to = mailForm.getAttribute("data-recipient") || "";
      var name = (mailForm.elements.name && mailForm.elements.name.value || "").trim();
      var email = (mailForm.elements.email && mailForm.elements.email.value || "").trim();
      var topic = (mailForm.elements.topic && mailForm.elements.topic.value || "General question").trim();
      var message = (mailForm.elements.message && mailForm.elements.message.value || "").trim();
      var status = mailForm.querySelector(".form-status");

      if (!name || !email || !message) {
        if (status) {
          status.textContent = "Please fill in your name, email address and message.";
          status.style.color = "#9e3920";
        }
        return;
      }
      var subject = "[Ordinary Korean Life] " + topic;
      var body = message + "\n\n— " + name + "\n" + email;
      var href = "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      window.location.href = href;
      if (status) {
        status.style.color = "";
        status.textContent = "Opening your email app… If nothing happens, please email us directly at " + to + ".";
      }
    });
  }

  /* ---------- 5. Footer year ---------- */
  Array.prototype.forEach.call(doc.querySelectorAll("[data-year]"), function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- 6. Footer visitor counter (Today / Total) ---------- */
  var todayEl = doc.getElementById("visit-today");
  var totalEl = doc.getElementById("visit-total");
  if (todayEl || totalEl) {
    var COUNTER_API = "https://abacus.jasoncameron.dev";
    var COUNTER_NS = "ordinary-korean-life-jdo0305";
    var COUNTER_CACHE_KEY = "okl-visitor-counter";

    var pad2 = function (n) { return n < 10 ? "0" + n : String(n); };
    var now = new Date();
    var todayDate = now.getFullYear() + "-" + pad2(now.getMonth() + 1) + "-" + pad2(now.getDate());
    var todayKey = "today-" + todayDate;

    var formatCount = function (n) {
      try { return Number(n).toLocaleString("en-US"); } catch (e) { return String(n); }
    };

    var readCache = function () {
      try {
        var raw = window.sessionStorage.getItem(COUNTER_CACHE_KEY);
        var data = raw ? JSON.parse(raw) : null;
        return data && typeof data === "object" ? data : {};
      } catch (e) { return {}; }
    };
    var writeCache = function (data) {
      try { window.sessionStorage.setItem(COUNTER_CACHE_KEY, JSON.stringify(data)); } catch (e) { /* storage unavailable */ }
    };

    var cache = readCache();

    var paint = function (el, value) {
      if (!el) return;
      if (typeof value === "number" && isFinite(value)) el.textContent = formatCount(value);
      else el.textContent = "—";
    };

    var requestCount = function (action, key) {
      return new Promise(function (resolve, reject) {
        var controller = "AbortController" in window ? new AbortController() : null;
        var timer = setTimeout(function () {
          if (controller) controller.abort();
          reject(new Error("timeout"));
        }, 6000);
        fetch(COUNTER_API + "/" + action + "/" + COUNTER_NS + "/" + encodeURIComponent(key), {
          cache: "no-store",
          signal: controller ? controller.signal : undefined
        })
          .then(function (res) {
            if (!res.ok) throw new Error("HTTP " + res.status);
            return res.json();
          })
          .then(function (data) {
            if (!data || typeof data.value !== "number" || !isFinite(data.value)) {
              throw new Error("Unexpected response");
            }
            clearTimeout(timer);
            resolve(data.value);
          })
          .catch(function (err) {
            clearTimeout(timer);
            reject(err);
          });
      });
    };

    // Show values already counted in this tab session right away.
    if (cache.totalCounted && typeof cache.total === "number") paint(totalEl, cache.total);
    if (cache.todayDate === todayDate && cache.todayCounted && typeof cache.today === "number") {
      paint(todayEl, cache.today);
    }

    // Total: increment once per tab session; reuse the stored value afterwards.
    if (!(cache.totalCounted && typeof cache.total === "number")) {
      requestCount("hit", "total")
        .then(function (value) {
          cache.total = value;
          cache.totalCounted = true;
          writeCache(cache);
          paint(totalEl, value);
        })
        .catch(function () {
          if (typeof cache.total !== "number") paint(totalEl, null);
        });
    }

    // Today: increment once per day per tab session; reuse the stored value afterwards.
    if (!(cache.todayDate === todayDate && cache.todayCounted && typeof cache.today === "number")) {
      requestCount("hit", todayKey)
        .then(function (value) {
          cache.todayDate = todayDate;
          cache.today = value;
          cache.todayCounted = true;
          writeCache(cache);
          paint(todayEl, value);
        })
        .catch(function () {
          if (!(cache.todayDate === todayDate && typeof cache.today === "number")) paint(todayEl, null);
        });
    }
  }
})();
