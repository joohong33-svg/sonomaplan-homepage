/* Sonoma Plan static site — restores the interactions the original platform
   handled with its own runtime: mobile menu, FAQ accordion, marquee, sliders. */
(function () {
  "use strict";

  /* ---------- Mobile / hamburger menu ---------- */
  document.querySelectorAll(".mobilemenubtn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".mainmenumobile").forEach(function (m) {
        m.classList.remove("slideout");
        m.classList.add("slidein");
      });
      document.body.style.overflow = "hidden";
    });
  });
  document.querySelectorAll(".mainmenumobileclose").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".mainmenumobile").forEach(function (m) {
        m.classList.remove("slidein");
        m.classList.add("slideout");
      });
      document.body.style.overflow = "";
    });
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faqItem").forEach(function (item) {
    var heading = item.querySelector(".faqHeading") || item;
    var desc = item.querySelector(".faqDescription");
    item.classList.remove("open");
    if (desc) desc.style.minHeight = "";
    heading.style.cursor = "pointer";
    heading.addEventListener("click", function () {
      var open = item.classList.toggle("open");
      var text = desc && desc.querySelector(".DescriptionText");
      if (desc) desc.style.minHeight = open ? (text ? text.offsetHeight : desc.scrollHeight) + "px" : "";
    });
  });

  /* ---------- Marquee (전광판) ---------- */
  // 복제본(#marqueeClone)은 원본 바로 뒤에 이어 붙임. 두 줄이 같은 위치에서 겹치지 않게 한다.
  function placeClones() {
    document.querySelectorAll(".messagesbox").forEach(function (box) {
      var list = box.querySelectorAll(".marquee");
      for (var i = 1; i < list.length; i++) {
        list[i].removeAttribute("data-m");
        list[i].style.left = (list[i - 1].offsetLeft + list[i - 1].offsetWidth) + "px";
      }
    });
  }
  window.addEventListener("load", placeClones);
  window.addEventListener("resize", placeClones);

  document.querySelectorAll(".marquee").forEach(function (mq) {
    if (mq.previousElementSibling && mq.previousElementSibling.classList.contains("marquee")) {
      // 복제본은 원본과 같은 transform만 따라감
      var lead = mq.previousElementSibling;
      (function follow() { mq.style.transform = lead.style.transform; requestAnimationFrame(follow); })();
      return;
    }
    var block = mq.closest("[data-property]");
    var cfg = {};
    try { cfg = JSON.parse(block.getAttribute("data-property")); } catch (e) {}
    var speed = parseFloat(cfg.speed) || 1.5;
    var gap = parseFloat(cfg.itemGap) || 0;
    var dir = cfg.RunningDirection === "2" ? 1 : -1;
    mq.removeAttribute("data-m");
    mq.style.left = "0px";
    var x = 0, hover = false;
    mq.addEventListener("mouseenter", function () { hover = true; });
    mq.addEventListener("mouseleave", function () { hover = false; });
    function step() {
      var first = mq.firstElementChild;
      var unit = first ? first.getBoundingClientRect().width + gap : 0;
      if (unit > 0) {
        x += dir * speed * (hover && cfg.runningHoverFunction === "slow" ? 0.3 : 1);
        if (dir < 0 && x <= -unit) x += unit;
        if (dir > 0 && x >= 0) x -= unit;
        mq.style.transform = "translateX(" + x + "px)";
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });

  /* ---------- Sliders (Swiper) ---------- */
  function resetSwiperDom(el) {
    el.querySelectorAll("[data-m]").forEach(function (n) { n.removeAttribute("data-m"); });
    el.classList.remove("swiper-initialized", "swiper-horizontal", "swiper-backface-hidden", "swiper-watch-progress", "swiper-ios");
    var wrapper = el.querySelector(".swiper-wrapper");
    if (wrapper) wrapper.removeAttribute("style");
    el.querySelectorAll(".swiper-slide").forEach(function (s) {
      s.removeAttribute("style");
      s.classList.remove("swiper-slide-active", "swiper-slide-next", "swiper-slide-prev", "swiper-slide-visible", "swiper-slide-fully-visible");
    });
    el.querySelectorAll(".swiper-pagination").forEach(function (p) { p.innerHTML = ""; });
    el.querySelectorAll(".swiper-notification").forEach(function (n) { n.remove(); });
  }

  function initSwipers() {
    if (typeof Swiper === "undefined") return;
    document.querySelectorAll(".swiper").forEach(function (el) {
      if (el.closest(".media-popup")) return;
      var slides = el.querySelectorAll(".swiper-slide").length;
      var blockName = (el.closest("[data-block-name]") || {}).getAttribute ? el.closest("[data-block-name]").getAttribute("data-block-name") : "";
      resetSwiperDom(el);
      var pag = el.querySelector(".swiper-pagination") || (el.parentElement && el.parentElement.querySelector(".swiper-pagination"));
      var next = el.querySelector(".swiper-button-next") || (el.parentElement && el.parentElement.querySelector(".swiper-button-next"));
      var prev = el.querySelector(".swiper-button-prev") || (el.parentElement && el.parentElement.querySelector(".swiper-button-prev"));
      var opts = { speed: 600, observer: true };
      if (pag) opts.pagination = { el: pag, clickable: true };
      if (next && prev) opts.navigation = { nextEl: next, prevEl: prev };
      if (/미디어 갤러리/.test(blockName)) {
        Object.assign(opts, {
          slidesPerView: 2, spaceBetween: 1, loop: slides > 4,
          breakpoints: { 768: { slidesPerView: 3 }, 1024: { slidesPerView: 4 } }
        });
      } else if (slides > 1) {
        Object.assign(opts, { loop: true, autoplay: { delay: 4000, disableOnInteraction: false } });
      }
      new Swiper(el, opts);
    });
  }
  if (document.readyState === "complete") initSwipers();
  else window.addEventListener("load", initSwipers);

  /* ---------- 문의 폼: 서버가 없으므로 새로고침 대신 안내 ---------- */
  document.querySelectorAll("form").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var missing = [].filter.call(form.querySelectorAll("[data-required='true']"), function (el) {
        return el.type === "checkbox" ? !el.checked : !String(el.value || "").trim();
      });
      if (missing.length) {
        var name = missing[0].getAttribute("data-inputname") || "필수 항목";
        if (name === "username") name = "이름";
        alert((name === "개인정보수집동의" ? "개인정보 수집 및 이용에 동의" : name + " 항목을 입력") + "해 주세요.");
        if (missing[0].focus) missing[0].focus();
        return;
      }
      alert("현재 온라인 문의 접수는 준비 중입니다.\n카카오톡 채널 또는 전화(051-751-2727)로 문의해 주세요.");
    });
  });

  /* ---------- Videos: show poster, play on button click (as original) ---------- */
  document.querySelectorAll("video").forEach(function (v) {
    var wrap = v.parentElement;
    var btn = wrap && wrap.querySelector("[class*=play-button]");
    v.playsInline = true;
    function toggle() {
      if (v.paused) { v.controls = true; v.play(); if (btn) btn.style.display = "none"; }
    }
    if (btn) btn.addEventListener("click", toggle);
    v.addEventListener("click", toggle);
  });
})();
