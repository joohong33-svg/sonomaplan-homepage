// 베뉴 세부 페이지(해그리다·더베이101)를 만든다.
// 기존 페이지의 <head>(SEO)와 머리글·바닥글은 그대로 두고, 가운데 본문만 이 파일의 내용으로 바꾼다.
// 실행: node scripts/build-venues.mjs  (그 다음 npm run seo)
import fs from "node:fs";
import * as cheerio from "cheerio";

const HEADER_ID = "69c0c57f0b3a309c3ac95c8c";
const FOOTER_ID = "69c0c57f0b3a309c3ac95c84";
const OVERLAY_ID = "6a4dc0b591ac94b33c571242";

const VENUES = [
  { key: "hagrida", file: "venue_list01.html", href: "venue_list01", name: "해그리다 웨딩홀", place: "수영구 민락동" },
  { key: "thebay101", file: "thebay101.html", href: "thebay101", name: "더베이101 웨딩홀", place: "해운대 동백섬" },
  { key: "spaceonez", file: "spaceonez.html", href: "spaceonez", name: "스페이스원지", place: "영도구 봉래동" },
];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const PAGES = {
  spaceonez: {
    heroEn: "Space Onez",
    heroKo: "스페이스원지",
    video: "assets/venue/spaceonez/hero.mp4",
    poster: "assets/venue/spaceonez/hero-poster.jpg",
    introEn: "Space Onez",
    tagline: ["오랜 시간을 고스란히 담아낸 공간", "레스토랑에서 올리는 특별한 예식"],
    intro: [
      "예식은 공간이 주는 힘이 큽니다. 오래도록 기억에 남는 결혼식은 늘 조금 더 특별한 공간에서 시작됩니다.",
      "영도의 시간을 그대로 품은 스페이스원지는 넓은 무대를 쓸 수 있는 전면과 높은 천고, 바다와 부산의 명소가 보이는 유리창 너머의 채광이 돋보이는 레스토랑입니다.",
      "레스토랑을 예식 공간으로 바꾸는 디렉팅은 소노마플랜이 단독으로 맡아, 처음 만난 날 꿈꾸었던 장면을 두 분의 예식으로 완성합니다.",
    ],
    galleries: [
      {
        en: ["Gallery of", "Wedding Showcase"], ko: "웨딩 쇼케이스",
        text: ["소노마플랜이 스페이스원지에서 진행한 웨딩 쇼케이스입니다.", "플라워 컬러와 스타일링은 디자인과 예산에 맞춰 바꿀 수 있습니다."],
        imgs: ["onez-037", "onez-038", "onez-081", "onez-082", "onez-083", "onez-097", "onez-074", "onez-084"],
      },
      {
        en: ["Gallery of", "Arch Window"], ko: "아치 창가",
        text: ["높은 천고와 아치형 유리창으로 들어오는 빛이", "공간 전체를 환하게 채웁니다."],
        imgs: ["onez-090", "onez-092", "onez-093", "onez-089", "onez-050", "onez-086"],
      },
      {
        en: ["Gallery of", "Heritage Space"], ko: "오랜 시간을 담은 공간",
        text: ["세월이 그대로 남은 벽과 철골 구조가", "다른 곳에서는 만날 수 없는 장면을 만듭니다."],
        imgs: ["onez-024", "onez-013", "onez-010", "onez-026", "onez-031", "onez-035"],
      },
      {
        en: ["Gallery of", "Dining"], ko: "다이닝",
        text: ["스페이스원지가 직접 준비하는 파티 케이터링과", "든든한 스테이크·메인 메뉴로 하객을 맞이합니다."],
        imgs: ["onez-102", "onez-066", "onez-072", "onez-059", "onez-065", "onez-036"],
      },
    ],
    facts: [
      ["하객 규모", "최소 50명부터 최대 약 200석, 인원에 맞춘 테이블 세팅"],
      ["예식 타임", "하루 두 팀 (점심 또는 저녁)"],
      ["대관 시간", "예식 1시간 30분 전부터 예식 기준 2시간 (일부 조율 가능)"],
      ["식사", "스페이스원지 직접 제공, 스테이크류 또는 뷔페 (인원별 메뉴 선택)"],
    ],
    address: "부산 영도구 봉래나루로 214",
    mapQuery: "부산 영도구 봉래나루로 214 스페이스원지",
    directions: [
      ["위치", "영도구 봉래동, 바다와 부산의 명소가 보이는 곳"],
      ["주차", "건물 내 약 70~80대 (이중 주차 시 추가 가능), 외부 도로 주차도 가능해 여유롭습니다."],
      ["디렉팅", "예식 진행과 디렉팅은 소노마플랜이 맡으며, 웨딩 준비는 개별로도 가능합니다."],
    ],
  },
  hagrida: {
    heroEn: "Haegrida Wedding Hall",
    heroKo: "해그리다 웨딩홀",
    video: "assets/venue/hagrida/hero.mp4",
    poster: "assets/venue/hagrida/hero-poster.jpg",
    introEn: "Haegrida",
    tagline: ["수영강변을 품은 도심 속 비밀 정원", "햇살과 꽃으로 채우는 단 하나의 예식"],
    intro: [
      "통창 너머로 쏟아지는 햇살과 수영강의 풍경, 생화로 채운 버진로드가 자연 그대로의 아름다움을 만듭니다.",
      "점심과 저녁 단 한 타임씩만 예식을 올려, 앞뒤 팀에 쫓기지 않고 두 분의 이야기를 여유롭게 담을 수 있습니다.",
      "야외 감성을 그대로 옮긴 실내 홀이라 날씨 걱정 없이, 50명의 스몰웨딩부터 200여 명 규모까지 원하는 모습으로 완성합니다.",
    ],
    galleries: [
      {
        en: ["Gallery of", "Ceremony Hall"], ko: "예식 홀",
        text: ["높은 천고와 아치형 통창이 빛을 모으는", "하얀 예식 공간입니다."],
        imgs: ["hagrida-03", "hagrida-05", "hagrida-07", "hagrida-02"],
      },
      {
        en: ["Gallery of", "Garden Terrace"], ko: "가든 테라스",
        text: ["초록 정원과 테라스에서 이어지는", "자연스러운 장면을 남겨 보세요."],
        imgs: ["hagrida-01", "hagrida-04", "hagrida-06"],
      },
    ],
    facts: [
      ["예식 타임", "점심·저녁 하루 한 타임씩, 단독 예식"],
      ["하객 규모", "50명 스몰웨딩부터 200여 명까지"],
      ["예식 홀", "야외 감성의 실내 홀, 우천 걱정 없음"],
      ["연출", "생화·조화·커스텀 플라워 맞춤 스타일링"],
    ],
    address: "부산 수영구 민락수변로239번길 14 3층",
    mapQuery: "부산 수영구 민락수변로239번길 14",
    directions: [
      ["위치", "수영구 민락동, 수영강변 인근"],
      ["대중교통", "자세한 경로는 아래 네이버 지도·카카오맵 버튼으로 확인해 주세요."],
      ["주차", "건물 1층 주차장을 이용할 수 있습니다. 하객 수에 따른 주차 안내는 상담 시 도와드립니다."],
    ],
  },
  thebay101: {
    formDesc: "1st Reservation · 15쌍 한정 오픈특가 적용", // 상담신청 폼 제목 아래 문구 (없으면 contact.html 문구 그대로)
    heroEn: "Wedding Above the Bay",
    heroKo: "더베이101 웨딩홀",
    video: "assets/venue/thebay101/hero.mp4",
    poster: "assets/venue/thebay101/hero-poster.jpg",
    introEn: "The Bay 101",
    tagline: ["지붕 대신 하늘을, 벽 대신 바다를", "해운대 루프탑 테라스 웨딩"],
    intro: [
      "동백섬 입구, 해운대의 바다와 마린시티 스카이라인이 한 장면에 담기는 3층 루프탑에서 예식을 올립니다.",
      "하루 두 팀만 예식을 진행해 예식 1시간 전부터 예식 후 2시간까지, 세 시간을 온전히 두 분께 드립니다.",
      "예식은 루프탑에서, 식사는 1층 갤러리홀에서. 한 건물 안에서 예식과 식사가 자연스럽게 이어집니다.",
    ],
    galleries: [
      {
        en: ["Gallery of", "Roof 101"], ko: "3층 루프101 야외 베뉴",
        text: ["바다와 스카이라인을 배경으로 한 우드 데크 위,", "하늘이 그대로 천장이 되는 예식 공간입니다."],
        imgs: ["thebay-016", "thebay-033", "thebay-049", "thebay-090", "thebay-083", "thebay-097"],
      },
      {
        en: ["Gallery of", "Bridal Lounge"], ko: "신부대기실",
        text: ["생화로 꾸민 신부대기실을 선택하면", "예식장과 같은 무드로 이어집니다."],
        imgs: ["thebay-002", "thebay-003", "thebay-106", "thebay-001", "thebay-118"],
      },
      {
        en: ["Gallery of", "Day & Night"], ko: "데이 & 나이트",
        text: ["햇살 아래의 예식부터 노을 뒤 샴페인 타워까지,", "시간에 따라 두 번째 장면이 시작됩니다."],
        imgs: ["thebay-058", "thebay-065", "thebay-057", "thebay-124", "thebay-139", "thebay-135"],
      },
      {
        en: ["Gallery of", "Black Edition"], ko: "블랙 에디션",
        text: ["블랙 드레스와 실버 쿠프 잔, 은은한 조명으로", "익숙한 화이트 웨딩과 다른 장면을 연출합니다."],
        imgs: ["thebay-151", "thebay-153", "thebay-168", "thebay-143"],
      },
    ],
    facts: [
      ["예식 장소", "3층 루프101 야외 베뉴 (1층 갤러리홀 실내 예식 가능)"],
      ["예식 타임", "하루 두 팀, 데이·나이트 시작 시간 조율"],
      ["대관 시간", "3시간 — 예식 1시간 전부터 예식 후 2시간까지"],
      ["다이닝", "1층 갤러리홀 웨딩 뷔페, 보증 인원 100명"],
    ],
    address: "부산 해운대구 동백로 52 (우동 747-7)",
    mapQuery: "부산 해운대구 동백로 52 더베이101",
    directions: [
      ["지하철", "2호선 동백역 하차. 1호선 이용 시 서면역에서 2호선으로 환승"],
      ["버스", "일반 31, 38, 39, 40, 63, 100, 100-1, 115-1, 141, 181 (운촌 하차) · 급행 1003 (동백섬입구 하차)"],
      ["주차", "하객 무료 주차 2시간. 만차 시 인근 주차장 안내(주차비 별도)"],
    ],
  },
};

const arrowL = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const arrowR = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';

// 상담신청 폼은 contact.html 의 것을 그대로 가져다 쓴다 (항목을 고칠 땐 contact.html 을 고치고 다시 빌드)
const INQUIRY_PANEL = (() => {
  const $c = cheerio.load(fs.readFileSync("contact.html", "utf8"), { decodeEntities: false });
  const panel = $c(".inq-panel").first();
  if (!panel.length) throw new Error("contact.html 에서 상담신청 폼(.inq-panel)을 찾지 못했습니다");
  return $c.html(panel);
})();

function body(key) {
  const p = { form: true, ...PAGES[key] }; // 모든 베뉴: Location 오른쪽에 상담신청 폼 (끄려면 해당 홀에 form: false)
  const dir = `assets/venue/${key}/`;
  const tabs = VENUES.map((v) => `
      <a class="vn-tab${v.key === key ? " is-active" : ""}" href="${v.href}"${v.key === key ? ' aria-current="page"' : ""}>
        <span class="vn-tab-name">${esc(v.name)}</span>
        <span class="vn-tab-sub">${esc(v.place)}</span>
      </a>`).join("");
  const galleries = p.galleries.map((g, gi) => `
  <section class="vn-gallery${gi % 2 ? " is-reverse" : ""}" aria-label="${esc(g.ko)} 갤러리">
    <div class="vn-slider" data-vn-slider>
      <div class="vn-track">${g.imgs.map((im, i) => `
        <figure class="vn-slide"><img src="${dir}${im}.webp" alt="${esc(p.heroKo)} ${esc(g.ko)} 사진 ${i + 1}" loading="lazy" decoding="async"></figure>`).join("")}
      </div>
    </div>
    <div class="vn-gallery-text">
      <h3 class="vn-gallery-title">${g.en.map(esc).join("<br>")}</h3>
      <p class="vn-gallery-ko">${esc(g.ko)}</p>
      <p class="vn-gallery-desc">${g.text.map(esc).join("<br>")}</p>
      <div class="vn-nav">
        <button type="button" class="vn-btn" data-dir="-1" aria-label="이전 사진">${arrowL}</button>
        <span class="vn-count"><b>1</b> / ${g.imgs.length}</span>
        <button type="button" class="vn-btn" data-dir="1" aria-label="다음 사진">${arrowR}</button>
      </div>
    </div>
  </section>`).join("");
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(p.mapQuery)}&z=16&output=embed`;
  return `
<div class="vn-page" data-venue="${key}">
  <section class="vn-hero" aria-label="${esc(p.heroKo)} 소개 영상">
    <video class="vn-hero-video" data-bg-video src="${p.video}" poster="${p.poster}" autoplay muted loop playsinline preload="metadata"></video>
    <div class="vn-hero-shade"></div>
    <div class="vn-hero-text">
      <p class="vn-hero-en">${esc(p.heroEn)}</p>
      <h2 class="vn-hero-ko">${esc(p.heroKo)}</h2>
    </div>
  </section>

  <nav class="vn-tabs" aria-label="베뉴 선택">${tabs}
  </nav>

  <section class="vn-intro">
    <p class="vn-intro-en">${esc(p.introEn)}</p>
    <span class="vn-intro-line" aria-hidden="true"></span>
    <p class="vn-intro-tag">${p.tagline.map(esc).join("<br>")}</p>
    <div class="vn-intro-text">${p.intro.map((t) => `<p>${esc(t)}</p>`).join("")}</div>
  </section>
${galleries}

  <section class="vn-facts" aria-label="예식 안내">
    <h3 class="vn-sec-title">Wedding Info</h3>
    <dl class="vn-facts-grid">${p.facts.map(([k, v]) => `
      <div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}
    </dl>
  </section>

  <section class="vn-location" aria-label="오시는 길">
    <h3 class="vn-sec-title">Location</h3>
    <div class="vn-loc-wrap${p.form ? " has-form" : ""}">${p.form ? `
      <div class="vn-loc-main">` : ""}
      <div class="vn-map"><iframe src="${mapSrc}" title="${esc(p.heroKo)} 지도" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
      <div class="vn-loc-info">
        <p class="vn-addr">${esc(p.address)}</p>
        <p class="vn-tel">상담 문의 <a href="tel:0517512727">051-751-2727</a></p>
        <dl class="vn-dir">${p.directions.map(([k, v]) => `
          <div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}
        </dl>
        <div class="vn-mapbtns">
          <a href="https://map.naver.com/p/search/${encodeURIComponent(p.mapQuery)}" target="_blank" rel="noopener">네이버 지도</a>
          <a href="https://map.kakao.com/?q=${encodeURIComponent(p.mapQuery)}" target="_blank" rel="noopener">카카오맵</a>
        </div>
      </div>${p.form ? `
      </div>
      <div class="vn-inq" id="inquiry">${p.formDesc ? INQUIRY_PANEL.replace(/(<p class="inq-head-desc">)[\s\S]*?(<\/p>)/, (_, a, b) => a + esc(p.formDesc) + b) : INQUIRY_PANEL}</div>` : ""}
    </div>
  </section>
</div>
`;
}

// 원래 플랫폼에서 받은 베뉴 페이지 원본(머리글·바닥글·카카오 버튼 포함)을 틀로 쓴다
const template = fs.readFileSync("scripts/venue-template.html", "utf8");
for (const v of VENUES) {
  // 새 페이지는 아직 파일이 없으므로 틀의 head 를 쓰고, npm run seo 가 제목·설명을 채운다
  const own = fs.existsSync(v.file) ? fs.readFileSync(v.file, "utf8") : template;
  const $own = cheerio.load(own, { decodeEntities: false });
  const $ = cheerio.load(template, { decodeEntities: false });
  // 머리말(head)은 각 페이지 것을 유지
  $("head").replaceWith($own("head").clone());
  // 페이지 구조: 머리글 section · PageView_body(본문) · PageView_bottom(바닥글) · PageView_floating(카카오 버튼)
  // 본문 칸만 비우고 새 내용을 넣는다. 머리글·바닥글·카카오 버튼은 그대로 둔다.
  const main = $(".PageView_body__3JAYF").first();
  if (!main.length || !$(`section[data-section-id="${FOOTER_ID}"]`).length || !$(`section[data-section-id="${OVERLAY_ID}"]`).length) {
    throw new Error("틀 페이지 구조가 예상과 다릅니다: " + v.file);
  }
  main.empty().append(body(v.key));
  let html = $.html();
  if (!html.includes("assets/css/venue.css")) html = html.replace("</head>", '<link rel="stylesheet" href="assets/css/venue.css?v=2">\n</head>');
  if (!html.includes("assets/js/venue.js")) html = html.replace("</body>", '<script src="assets/js/venue.js?v=1" defer></script>\n</body>');
  fs.writeFileSync(v.file, html);
  console.log("built", v.file, html.length);
}
