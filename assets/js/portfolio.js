// 포트폴리오 사진 크게 보기 (프로젝트 안에서 이전/다음, 키보드 ←→ Esc, 밀어서 넘기기)
(function () {
  var box = document.querySelector("[data-pf-lightbox]");
  if (!box) return;
  var img = box.querySelector("img");
  var cap = box.querySelector("figcaption");
  var list = [], idx = 0, lastFocus = null;

  function show(i) {
    idx = (i + list.length) % list.length;
    var a = list[idx];
    img.src = a.getAttribute("href");
    img.alt = a.querySelector("img").alt;
    cap.textContent = (idx + 1) + " / " + list.length;
  }
  function open(a) {
    list = Array.prototype.slice.call(a.closest("[data-pf-group]").querySelectorAll("[data-pf-item]"));
    lastFocus = a;
    show(list.indexOf(a));
    box.hidden = false;
    document.documentElement.style.overflow = "hidden";
    box.querySelector("[data-pf-close]").focus();
  }
  function close() {
    box.hidden = true;
    img.removeAttribute("src");
    document.documentElement.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-pf-item]");
    if (a) { e.preventDefault(); open(a); return; }
    if (box.hidden) return;
    var d = e.target.closest("[data-pf-dir]");
    if (d) { show(idx + Number(d.getAttribute("data-pf-dir"))); return; }
    if (e.target.closest("[data-pf-close]") || e.target === box) close();
  });
  document.addEventListener("keydown", function (e) {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(idx - 1);
    else if (e.key === "ArrowRight") show(idx + 1);
  });
  var sx = null;
  box.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1));
    sx = null;
  });
})();
