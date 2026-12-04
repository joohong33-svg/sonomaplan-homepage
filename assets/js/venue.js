/* 베뉴 세부 페이지: 사진 슬라이드 이전/다음, 히어로 영상 자동 재생 보조 */
(function () {
  "use strict";
  document.querySelectorAll("[data-vn-slider]").forEach(function (slider) {
    var track = slider.querySelector(".vn-track");
    var section = slider.closest(".vn-gallery");
    var slides = track.querySelectorAll(".vn-slide");
    var count = section.querySelector(".vn-count b");
    function current() {
      var x = track.scrollLeft, best = 0, bestD = Infinity;
      slides.forEach(function (s, i) { var d = Math.abs(s.offsetLeft - track.offsetLeft - x); if (d < bestD) { bestD = d; best = i; } });
      return best;
    }
    function go(i) {
      var n = slides.length;
      i = (i + n) % n;
      track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft, behavior: "smooth" });
    }
    section.querySelectorAll(".vn-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var maxX = track.scrollWidth - track.clientWidth;
        var dir = Number(btn.getAttribute("data-dir"));
        if (dir > 0 && track.scrollLeft >= maxX - 4) go(0);
        else go(current() + dir);
      });
    });
    var t;
    track.addEventListener("scroll", function () {
      clearTimeout(t);
      t = setTimeout(function () {
        var maxX = track.scrollWidth - track.clientWidth;
        var i = track.scrollLeft >= maxX - 4 ? slides.length - 1 : current();
        if (count) count.textContent = String(i + 1);
      }, 60);
    });
  });
  document.querySelectorAll("video[data-bg-video]").forEach(function (v) {
    v.muted = true;
    var p = v.play && v.play();
    if (p && p.catch) p.catch(function () {});
  });
})();
