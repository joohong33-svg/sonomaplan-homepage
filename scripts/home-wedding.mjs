// 메인(index.html)에 Wedding 섹션을 넣는다. 위치: About 다음, Projects 앞. 이미 있으면 새 내용으로 바꾼다.
// 사진은 예식 페이지와 같은 assets/wedding/*-m.webp 를 쓴다. 스타일: assets/css/custom.css 의 .sp-wedding
// 실행: node scripts/home-wedding.mjs
import fs from "node:fs";

const FILE = "index.html";
const PROJECTS_ID = "69c0c57f0b3a309c3ac95bbc";
const sizes = JSON.parse(fs.readFileSync("scripts/wedding-sizes.json", "utf8"));

const CARDS = [
  { href: "hotelwedding", img: "hotel-hero", en: "Hotel Wedding", ko: "호텔웨딩", line: "부산 주요 호텔 7곳의 예식을 경험으로 설계합니다." },
  { href: "hallwedding", img: "home-grandblanc", en: "Grand Hall Wedding", ko: "웨딩홀 예식", line: "웨딩홀을 직접 운영해 본 팀이 홀 예식을 맡습니다." },
  { href: "smallwedding", img: "home-park-small", en: "Small Wedding", ko: "스몰웨딩", line: "하객은 적게, 순간은 깊게. 작아도 호텔급 운영으로." },
];

const LIVE = JSON.parse(fs.readFileSync("scripts/wedding-live.json", "utf8"));
const cards = CARDS.map((c) => {
  const tag = LIVE.includes(c.href) ? `a href="${c.href}"` : "div";
  const end = LIVE.includes(c.href) ? "a" : "div";
  const [w, h] = sizes[c.img];
  return `<li><${tag}>
<figure><img src="assets/wedding/${c.img}-m.webp" width="${w}" height="${h}" alt="${c.ko}" loading="lazy" decoding="async"></figure>
<p class="sp-wedding-ko">${c.ko}</p>
<h3>${c.en}</h3>
<p class="sp-wedding-line">${c.line}</p>
</${end}></li>`;
}).join("\n");

const section = `<!-- WEDDING:START (scripts/home-wedding.mjs 가 생성) -->
<section class="sp-wedding" aria-labelledby="sp-wedding-title">
<div class="sp-wedding-inner">
<div class="sp-wedding-head">
<h2 id="sp-wedding-title">Wedding</h2>
<p class="sp-wedding-lead">예식의 격은, 경험에서 나옵니다.</p>
<p class="sp-wedding-desc">20년, 수백 번의 예식이 두 사람의 단 하루를 준비합니다. <br>호텔, 웨딩홀, 스몰웨딩. 규모와 장소는 달라도 소노마플랜의 기준은 같습니다.</p>
</div>
<ul class="sp-wedding-stats">
<li><b>20<small>년+</small></b><span>웨딩 경력</span></li>
<li><b>수백<small>건+</small></b><span>실제 예식 운영</span></li>
<li><b>7<small>곳</small></b><span>부산 주요 호텔 진행</span></li>
<li><b>2017</b><span>소노마플랜 런칭</span></li>
</ul>
<ul class="sp-wedding-cards">
${cards}
</ul>
<div class="sp-wedding-more"><a href="hotelwedding">Wedding more →</a></div>
</div>
</section>
<!-- WEDDING:END -->`;

let html = fs.readFileSync(FILE, "utf8");
const re = /<!-- WEDDING:START[\s\S]*?<!-- WEDDING:END -->/;
if (re.test(html)) {
  html = html.replace(re, section);
} else {
  const anchor = `<section data-section-id="${PROJECTS_ID}"`;
  if (!html.includes(anchor)) throw new Error("Projects 섹션을 찾지 못했습니다");
  html = html.replace(anchor, section + anchor);
}
fs.writeFileSync(FILE, html);
console.log("home wedding section updated");
