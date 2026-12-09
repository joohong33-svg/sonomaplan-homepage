// 포트폴리오 페이지(portfolio.html)를 만든다.
// 머리글·바닥글은 베뉴 페이지와 같은 틀(scripts/venue-template.html)을 쓰고, 가운데 본문만 이 파일의 내용으로 채운다.
// 사진: assets/portfolio/<key>/01.webp(크게 보기용) · 01-s.webp(목록용). 크기는 scripts/portfolio-sizes.json
// 실행: node scripts/build-portfolio.mjs  (그 다음 npm run seo)
import fs from "node:fs";
import * as cheerio from "cheerio";

const FILE = "portfolio.html";
const FOOTER_ID = "69c0c57f0b3a309c3ac95c84";
const OVERLAY_ID = "6a4dc0b591ac94b33c571242";

const PROJECTS = [
  { key: "grand-josun", role: "", title: "Grand Josun Busan Concept Shoot", ko: "그랜드조선 부산 컨셉촬영", photo: "이경호" },
  { key: "westin-josun", role: "", title: "The Westin Josun Busan Concept Shoot", ko: "웨스틴조선 부산 컨셉촬영", photo: "이경호" },
  { key: "spaceonez", role: "주최", title: "Wedding Evening Party · SpaceOnez", ko: "웨딩 이브닝 파티 · 스페이스원지", photo: "이경호" },
  { key: "park-hyatt", role: "주최", title: "Park Hyatt Busan 2026 Bridal Week", ko: "파크하얏트 부산 2026 브라이덜 위크", photo: "류무환" },
  { key: "thebay101", role: "", title: "The Bay101 Wedding Launching", ko: "마린시티 더베이101 웨딩 런칭", photo: "류무환" },
];

const sizes = JSON.parse(fs.readFileSync("scripts/portfolio-sizes.json", "utf8"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function body() {
  const nav = PROJECTS.map((p) => `<a href="#${p.key}">${esc(p.ko)}</a>`).join("");
  const sections = PROJECTS.map((p) => {
    const dir = `assets/portfolio/${p.key}/`;
    const items = sizes[p.key].map(([w, h], i) => {
      const n = String(i + 1).padStart(2, "0");
      const sw = w >= h ? 720 : Math.round((720 * w) / h);
      const sh = w >= h ? Math.round((720 * h) / w) : 720;
      return `
      <li><a href="${dir}${n}.webp" data-pf-item data-w="${w}" data-h="${h}"><img src="${dir}${n}-s.webp" width="${sw}" height="${sh}" alt="${esc(p.ko)} 사진 ${i + 1}" loading="lazy" decoding="async"></a></li>`;
    }).join("");
    return `
  <section class="pf-project" id="${p.key}" aria-labelledby="pf-${p.key}">
    <header class="pf-head">
      ${p.role ? `<p class="pf-meta">${esc(p.role)}</p>` : ""}
      <h3 class="pf-title" id="pf-${p.key}">${esc(p.title)}</h3>
      <p class="pf-ko">${esc(p.ko)}</p>
      <p class="pf-credit">Photo by <b>작가 ${esc(p.photo)}</b></p>
    </header>
    <ul class="pf-grid" data-pf-group>${items}
    </ul>
  </section>`;
  }).join("");
  return `
<div class="pf-page">
  <section class="pf-hero">
    <p class="pf-hero-en">Portfolio</p>
    <h2 class="pf-hero-ko">소노마플랜이 기획한 웨딩의 장면들</h2>
    <p class="pf-hero-text">고객을 위해, 다양한 기업과 함께 만든 프로젝트입니다.</p>
    <nav class="pf-nav" aria-label="프로젝트 바로가기">${nav}</nav>
  </section>
${sections}
  <div class="pf-lightbox" data-pf-lightbox hidden role="dialog" aria-modal="true" aria-label="사진 크게 보기">
    <button type="button" class="pf-lb-close" data-pf-close aria-label="닫기">&times;</button>
    <button type="button" class="pf-lb-btn pf-lb-prev" data-pf-dir="-1" aria-label="이전 사진">&#8249;</button>
    <figure class="pf-lb-fig"><img alt=""><figcaption></figcaption></figure>
    <button type="button" class="pf-lb-btn pf-lb-next" data-pf-dir="1" aria-label="다음 사진">&#8250;</button>
  </div>
</div>
`;
}

const template = fs.readFileSync("scripts/venue-template.html", "utf8");
const own = fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8") : template;
const $own = cheerio.load(own, { decodeEntities: false });
const $ = cheerio.load(template, { decodeEntities: false });
$("head").replaceWith($own("head").clone());
const main = $(".PageView_body__3JAYF").first();
if (!main.length || !$(`section[data-section-id="${FOOTER_ID}"]`).length || !$(`section[data-section-id="${OVERLAY_ID}"]`).length) {
  throw new Error("틀 페이지 구조가 예상과 다릅니다");
}
main.empty().append(body());
let html = $.html();
html = html.replace(/<link rel="stylesheet" href="assets\/css\/venue\.css[^"]*">\n?/, "").replace(/<script src="assets\/js\/venue\.js[^"]*" defer><\/script>\n?/, "");
if (!html.includes("assets/css/portfolio.css")) html = html.replace("</head>", '<link rel="stylesheet" href="assets/css/portfolio.css?v=1">\n</head>');
if (!html.includes("assets/js/portfolio.js")) html = html.replace("</body>", '<script src="assets/js/portfolio.js?v=1" defer></script>\n</body>');
fs.writeFileSync(FILE, html);
console.log("built", FILE, html.length);
