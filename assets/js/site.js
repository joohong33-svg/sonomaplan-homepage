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

  /* ---------- 스크롤하면 머리글 로고를 필기체로 (부드러운 전환은 custom.css) ---------- */
  // 머리글 높이가 바뀌며 스크롤 위치가 살짝 움직여도 깜빡이지 않게 켜는 기준(80)과 끄는 기준(20)을 다르게 둔다.
  (function () {
    var root = document.documentElement, on = false, ticking = false;
    function update() {
      ticking = false;
      var y = window.pageYOffset || root.scrollTop;
      if (!on && y > 80) { on = true; root.classList.add("sp-scrolled"); }
      else if (on && y < 20) { on = false; root.classList.remove("sp-scrolled"); }
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  })();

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

  /* ---------- 개인정보 동의: 수집 내용 펼치기 ---------- */
  document.querySelectorAll(".inq-agree-toggle").forEach(function (btn) {
    var box = document.getElementById(btn.getAttribute("aria-controls"));
    if (!box) return;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      box.hidden = open;
    });
  });

  /* ---------- GA4·메타 픽셀 전환 이벤트 ---------- */
  // gtag 는 <head> 의 GA4 태그(scripts/seo.mjs 가 넣음)가 정의합니다.
  function track(name, params) {
    try { if (typeof window.gtag === "function") window.gtag("event", name, params || {}); } catch (err) {}
  }
  // 메타 픽셀 표준 이벤트 (fbq 는 <head> 의 픽셀 기본 코드가 정의)
  function fbTrack(name) {
    try { if (typeof window.fbq === "function") window.fbq("track", name); } catch (err) {}
  }
  // 메타 픽셀 맞춤 이벤트 (광고관리자 열 맞춤설정 > 맞춤 이벤트에 이름 그대로 표시)
  function fbCustom(name) {
    try { if (typeof window.fbq === "function") window.fbq("trackCustom", name); } catch (err) {}
  }
  // 카카오톡 문의: 카카오톡 채널 링크(pf.kakao.com) 클릭
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="pf.kakao.com"]');
    if (a) { track("kakao_inquiry", { link_url: a.href }); fbTrack("Contact"); fbCustom("KakaoInquiry"); }
  }, true);

  /* ---------- 유입경로: 이번 방문의 첫 페이지에서 어디서 왔는지 기록 (상담신청과 함께 전송) ---------- */
  var REF_KEY = "sp_referral";
  function readReferral() { try { return JSON.parse(sessionStorage.getItem(REF_KEY) || "null"); } catch (err) { return null; } }
  (function () {
    if (readReferral()) return;
    var q = new URLSearchParams(location.search), ref = "";
    try { if (document.referrer && new URL(document.referrer).hostname.replace(/^www\./, "") !== location.hostname.replace(/^www\./, "")) ref = document.referrer; } catch (err) {}
    var data = {
      referrer: ref.slice(0, 300),
      utmSource: q.get("utm_source") || "", utmMedium: q.get("utm_medium") || "",
      utmCampaign: q.get("utm_campaign") || "", utmTerm: q.get("utm_term") || q.get("n_keyword") || q.get("n_query") || "",
      click: q.get("n_media") || q.get("NaPm") ? "n_media" : q.get("gclid") ? "gclid" : q.get("fbclid") ? "fbclid" : "",
      landing: location.pathname
    };
    try { sessionStorage.setItem(REF_KEY, JSON.stringify(data)); } catch (err) {}
  })();

  /* ---------- 문의 폼: 접수 서버(sonomaplan-api, Vercel)로 전송 → 저장 + 슬랙 #소노마플랜 알림 ---------- */
  // 서버 코드는 비공개 저장소 joohong33-svg/sonomaplan-api 에 있습니다. 관리자 페이지: /admin
  var FORM_ENDPOINT = "https://sonomaplan-api.vercel.app/api/lead";
  // 어느 페이지에서 신청했는지 (관리자 화면의 소노마플랜 / 해그리다 / 더베이101 / 원지 구분)
  function leadSource() {
    var p = location.pathname.replace(/\.html$/, "");
    if (/\/venue_list01$/.test(p)) return "hagrida";
    if (/\/thebay101$/.test(p)) return "thebay101";
    if (/\/spaceonez$/.test(p)) return "onez";
    return "sonomaplan";
  }
  document.querySelectorAll("form").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.dataset.sending) return;
      var missing = [].filter.call(form.querySelectorAll("[data-required='true']"), function (el) {
        if (el.type === "radio") return !form.querySelector("[name='" + el.name + "']:checked");
        return el.type === "checkbox" ? !el.checked : !String(el.value || "").trim();
      });
      if (missing.length) {
        var name = missing[0].getAttribute("data-inputname") || "필수 항목";
        alert((name === "개인정보수집동의" ? "개인정보 수집 및 이용에 동의" : name + (missing[0].type === "radio" ? " 항목을 선택" : " 항목을 입력")) + "해 주세요.");
        if (missing[0].focus) missing[0].focus();
        return;
      }
      var val = function (n) { var el = form.querySelector("[name='" + n + "']:checked") || form.querySelector("[name='" + n + "']:not([type=radio])"); return el ? String(el.value).trim() : ""; };
      var phone = val("연락처");
      if (phone.replace(/[^0-9]/g, "").length < 9) {
        alert("휴대폰번호를 정확히 입력해 주세요.");
        form.querySelector("[name='연락처']").focus();
        return;
      }
      var btn = form.querySelector("button[type=submit]");
      var label = btn ? btn.textContent : "";
      form.dataset.sending = "1";
      if (btn) { btn.disabled = true; btn.textContent = "보내는 중..."; }
      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          source: leadSource(),
          weddingPeriod: val("결혼예정일"),
          name: val("이름"),
          phone: phone,
          agreePrivacy: true,
          page: document.title.split("|")[0].trim() + " (" + location.pathname + ")",
          website: val("_honey"),
          referral: readReferral()
        })
      })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok || d.ok !== true) throw d; });
        })
        .then(function () {
          form.reset();
          // 상담완료: 문의가 실제로 접수된 뒤에만 기록
          track("consult_complete", { form_location: location.pathname });
          fbTrack("Lead");
          alert("문의가 접수되었습니다.\n확인 후 남겨주신 연락처로 빠르게 연락드리겠습니다.");
        })
        .catch(function (err) {
          // 서버가 알려준 이유(예: 휴대폰번호 형식)가 있으면 그대로 보여 줌
          var msg = err && typeof err.message === "string" && /[가-힣]/.test(err.message) ? err.message : "";
          alert(msg || "전송 중 문제가 발생했습니다.\n잠시 후 다시 시도하시거나 전화(051-751-2727)로 문의해 주세요.");
        })
        .then(function () {
          delete form.dataset.sending;
          if (btn) { btn.disabled = false; btn.textContent = label; }
        });
    });
  });

  /* ---------- Videos: show poster, play on button click (as original) ---------- */
  document.querySelectorAll("video:not([data-bg-video])").forEach(function (v) {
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
