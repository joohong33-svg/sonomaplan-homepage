// 예식(Wedding) 페이지 3개를 만든다(메뉴 Wedding은 hotelwedding으로 연결): hotelwedding.html · hallwedding.html · smallwedding.html
// 머리글·바닥글은 베뉴 페이지와 같은 틀(scripts/venue-template.html)을 쓰고, 가운데 본문만 이 파일의 내용으로 채운다.
// 사진: assets/wedding/<key>.webp(크게) · <key>-m.webp(카드용). 크기는 scripts/wedding-sizes.json
// 실행: node scripts/build-wedding.mjs  (그 다음 node scripts/wedding-menu.mjs, npm run seo)
import fs from "node:fs";
import * as cheerio from "cheerio";

const FOOTER_ID = "69c0c57f0b3a309c3ac95c84";
const OVERLAY_ID = "6a4dc0b591ac94b33c571242";
const KAKAO = "https://pf.kakao.com/_xkwgGj/chat";
const sizes = JSON.parse(fs.readFileSync("scripts/wedding-sizes.json", "utf8"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const img = (key, alt, { big = false, eager = false } = {}) => {
  const [w, h] = sizes[key];
  return `<img src="assets/wedding/${key}${big ? "" : "-m"}.webp" width="${w}" height="${h}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
};

const TABS = [
  ["hotelwedding", "Hotel Wedding", "호텔웨딩"],
  ["hallwedding", "Hall Wedding", "웨딩홀 예식"],
  ["smallwedding", "Small Wedding", "스몰웨딩"],
];
const LIVE = JSON.parse(fs.readFileSync("scripts/wedding-live.json", "utf8"));
const tabs = (cur) => TABS.filter(([h]) => LIVE.includes(h)).length < 2 ? "" : `<nav class="wd-tabs" aria-label="예식 형태">${TABS.filter(([h]) => LIVE.includes(h)).map(([h, en]) => `<a href="${h}"${h === cur ? ' aria-current="page"' : ""}>${en}</a>`).join("")}</nav>`;

const hero = (en, ko, text, cur) => `
  <section class="wd-hero">
    <p class="wd-eyebrow">Wedding</p>
    <h2 class="wd-hero-en">${en}</h2>
    <p class="wd-hero-ko">${ko}</p>
    ${text ? `<p class="wd-hero-text">${text}</p>` : ""}
    ${cur !== undefined ? tabs(cur) : ""}
  </section>`;

const stats = () => `
  <section class="wd-stats" aria-label="소노마플랜의 경험">
    <div><b>20<small>년+</small></b><span>웨딩 경력</span></div>
    <div><b>수백<small>건+</small></b><span>실제 예식 운영</span></div>
    <div><b>7<small>곳</small></b><span>부산 주요 호텔 진행</span></div>
    <div><b>2017</b><span>소노마플랜 런칭</span></div>
  </section>`;

const head = (en, ko, desc) => `
    <header class="wd-head">
      <p class="wd-head-en">${en}</p>
      <h3 class="wd-head-ko">${ko}</h3>
      ${desc ? `<p class="wd-head-desc">${desc}</p>` : ""}
    </header>`;

const card = (c) => `
      <li class="wd-card">
        ${c.href ? `<a href="${c.href}" class="wd-card-link">` : `<div class="wd-card-link">`}
          <figure class="wd-card-img">${img(c.img, c.name + " 웨딩")}</figure>
          <div class="wd-card-body">
            ${c.area ? `<p class="wd-card-area">${esc(c.area)}</p>` : ""}
            <h4 class="wd-card-name">${esc(c.name)}</h4>
            ${c.line ? `<p class="wd-card-line">${esc(c.line)}</p>` : ""}
            ${c.fit ? `<p class="wd-card-fit"><span>이런 커플에게</span>${esc(c.fit)}</p>` : ""}
            ${c.more ? `<p class="wd-card-more">${esc(c.more)} <span aria-hidden="true">→</span></p>` : ""}
          </div>
        ${c.href ? `</a>` : `</div>`}
      </li>`;

const steps = (list) => `
    <ol class="wd-steps">${list.map(([t, d], i) => `
      <li><span class="wd-step-no">${String(i + 1).padStart(2, "0")}</span><b>${t}</b><p>${d}</p></li>`).join("")}
    </ol>`;

const faq = (list) => `
    <div class="wd-faq">${list.map(([q, a]) => `
      <details><summary>${q}</summary><p>${a}</p></details>`).join("")}
    </div>`;

const cta = (title, text, type) => `
  <section class="wd-cta">
    <p class="wd-cta-en">Consultation</p>
    <h3 class="wd-cta-title">${title}</h3>
    <p class="wd-cta-text">${text}</p>
    <div class="wd-cta-btns">
      <a class="wd-btn wd-btn-kakao" href="${KAKAO}" target="_blank" rel="noopener" data-wedding-type="${type}">카카오톡 상담</a>
      <a class="wd-btn" href="contact" data-wedding-type="${type}">상담 신청하기</a>
    </div>
  </section>`;

const credit = (t) => `<p class="wd-credit">${t}</p>`;

/* ---------- 허브 ---------- */
function hub() {
  const cards = [
    { href: "hotelwedding", img: "hotel-signiel", name: "Hotel Wedding", area: "호텔웨딩", line: "부산 주요 호텔 7곳의 예식을 경험으로 설계합니다.", more: "자세히 보기" },
    { href: "hallwedding", img: "hall-thebay101", name: "Hall Wedding", area: "웨딩홀 예식", line: "웨딩홀을 직접 운영해 본 팀이 홀 예식을 맡습니다.", more: "자세히 보기" },
    { href: "smallwedding", img: "small-spaceonez", name: "Small Wedding", area: "스몰웨딩", line: "하객은 적게, 순간은 깊게. 작아도 호텔급 운영으로.", more: "자세히 보기" },
  ];
  return `
<div class="wd-page">
${hero("The grace of a wedding<br>comes from experience.", "예식의 격은, 경험에서 나옵니다.", "20년, 수백 번의 예식이 두 사람의 단 하루를 준비합니다.")}
${stats()}
  <section class="wd-sec">
${head("Wedding Styles", "어떤 예식을 꿈꾸시나요", "호텔, 웨딩홀, 스몰웨딩. 규모와 장소는 달라도 소노마플랜의 기준은 같습니다.")}
    <ul class="wd-cards wd-cards-3">${cards.map(card).join("")}
    </ul>
  </section>
  <section class="wd-sec wd-values">
${head("Our Standard", "모든 예식에 같은 기준으로", "")}
    <ul class="wd-value-list">
      <li><b>본질에 집중하다</b><p>화려함을 더하기보다 두 사람의 이야기와 감정이 드러나는 예식을 만듭니다.</p></li>
      <li><b>디테일로, 완성하다</b><p>동선, 타이밍, 분위기, 연출까지 경험을 바탕으로 정교하게 설계합니다.</p></li>
      <li><b>신뢰로 함께하다</b><p>첫 상담부터 예식 후 정리까지, 충분한 소통과 체계적인 진행으로 함께합니다.</p></li>
    </ul>
  </section>
${cta("어떤 예식이 맞을지 함께 찾아드립니다", "예식 예정일과 예상 하객 수만 알려주셔도 첫 상담이 빨라집니다.", "hub")}
</div>
`;
}

/* ---------- 호텔웨딩 ---------- */
function hotel() {
  const hotels = [
    { img: "hotel-grand-josun", name: "그랜드조선 부산", area: "해운대 해변", line: "해운대 바다를 곁에 둔 클래식 호텔 웨딩", fit: "격식 있는 정통 호텔 예식을 원하는 커플" },
    { img: "hotel-westin-josun", name: "웨스틴조선 부산", area: "해운대 동백섬", line: "동백섬과 해운대 바다를 함께 담는 오션뷰 웨딩", fit: "바다 전망과 사진을 중요하게 생각하는 커플" },
    { img: "hotel-park-hyatt", name: "파크하얏트 부산", area: "해운대 마린시티", line: "마린시티 스카이라인 속 모던 럭셔리 웨딩", fit: "세련되고 모던한 분위기를 원하는 커플" },
    { img: "hotel-signiel", name: "시그니엘 부산", area: "해운대 엘시티", line: "해운대 고층에서 펼쳐지는 그랜드볼룸 웨딩", fit: "웅장한 스케일의 예식을 원하는 커플" },
    { img: "hotel-paradise", name: "파라다이스 호텔 부산", area: "해운대 해변", line: "해운대 바다를 바라보는 연회장 웨딩", fit: "바다 전망의 넓은 연회장을 원하는 커플" },
    { img: "hotel-ananti", name: "아난티 앳 부산 코브", area: "기장 오시리아", line: "기장 바다를 마주한 리조트 웨딩", fit: "여행 같은 하루, 리조트 감성을 원하는 커플" },
    { img: "hotel-wyndham", name: "윈덤 그랜드 부산", area: "서구 송도", line: "송도 바다 곁의 새로운 호텔 웨딩", fit: "새 공간에서 플라워 연출을 즐기고 싶은 커플" },
  ];
  return `
<div class="wd-page">
${hero("The grace of a hotel wedding<br>comes from experience.", "호텔 예식의 격은, 경험에서 나옵니다.", "20년, 수백 번의 예식이 두 사람의 단 하루를 준비합니다.", "hotelwedding")}
  <figure class="wd-wide">${img("hotel-hero", "호텔 그랜드볼룸 웨딩", { big: true, eager: true })}</figure>
${stats()}
  <section class="wd-sec wd-split">
${head("Why a Planner", "호텔은 공간을, 소노마플랜은 하루를 책임집니다", "")}
    <div class="wd-split-body">
      <div><b>호텔이 하는 일</b><p>예식 공간과 식음, 호텔 서비스를 제공합니다.</p></div>
      <div><b>소노마플랜이 하는 일</b><p>두 사람의 입장부터 마지막 하객 배웅까지, 예식의 흐름 전체를 설계하고 운영합니다. 동부건설 메리움에서 웨딩컨설팅과 F&amp;B를 총괄한 경험으로, 식음까지 아는 플래너가 함께합니다.</p></div>
    </div>
  </section>
  <section class="wd-sec">
${head("Experience Makes the Difference", "경험이 만드는 차이", "보이지 않는 곳에서 예식의 완성도가 결정됩니다.")}
    <ul class="wd-points">
      <li><b>동선과 타임테이블</b><p>입장, 식순, 식사, 사진까지 분 단위로 설계해 하객이 기다리지 않는 예식을 만듭니다.</p></li>
      <li><b>하객 수 변동 대응</b><p>보증 인원과 좌석 배치, 식음 준비를 호텔과 미리 맞춰 당일 변동에도 흔들리지 않습니다.</p></li>
      <li><b>호텔과의 사전 조율</b><p>호텔별 규정과 담당자 흐름을 알기에 연출, 업체, 리허설 일정을 앞서 조율합니다.</p></li>
      <li><b>당일 변수 대응</b><p>예식 전, 진행 중, 종료 후까지 생길 수 있는 변수에 현장에서 바로 대응합니다.</p></li>
    </ul>
  </section>
  <section class="wd-sec" id="hotels">
${head("Busan Hotel Guide", "부산 호텔웨딩 가이드", "소노마플랜이 예식을 진행해 온 부산 주요 호텔입니다. 두 사람에게 맞는 호텔을 함께 고릅니다.")}
    <ul class="wd-cards wd-cards-hotel">${hotels.map(card).join("")}
    </ul>
  </section>
  <section class="wd-sec">
${head("With the Hotels", "호텔이 함께한 플래너", "호텔이 파트너로 고른 플래너가 예식을 맡습니다.")}
    <ul class="wd-history">
      <li><time>2024.08</time><b>Grand Josun Busan Wedding Fair</b><span>그랜드조선 부산 웨딩페어 주최</span></li>
      <li><time>2025.12</time><b>Park Hyatt Busan 2026 Bridal Week</b><span>파크하얏트 부산 브라이덜 위크 주최</span></li>
    </ul>
  </section>
  <section class="wd-sec">
${head("Process", "진행 과정", "")}
${steps([
    ["첫 상담", "예식 날짜, 하객 규모, 원하는 분위기를 듣습니다."],
    ["호텔·날짜 제안", "조건에 맞는 호텔과 가능한 날짜를 정리해 드립니다."],
    ["호텔 투어 동행", "함께 호텔을 둘러보며 볼 것과 물어볼 것을 짚어 드립니다."],
    ["연출·동선 설계", "플라워, 조명, 식순과 동선을 하나의 흐름으로 설계합니다."],
    ["리허설", "호텔·업체와 최종 점검하고 리허설로 흐름을 맞춥니다."],
    ["당일 운영", "입장부터 하객 배웅까지 현장을 책임집니다."],
    ["사후 정리", "정산과 마무리까지 깔끔하게 정리해 드립니다."],
  ])}
  </section>
  <section class="wd-sec" id="faq">
${head("Q&amp;A", "부산 호텔웨딩, 자주 묻는 질문", "")}
${faq([
    ["호텔웨딩 비용은 어떻게 정해지나요?", "식대와 보증 인원, 대관료, 꽃장식, 음료와 주류를 합한 금액으로 정해집니다. 그중 식대는 하객 수만큼 늘어나 비중이 큰 편입니다. 대관료만 비교하기보다 같은 하객 수로 계산한 최종 금액을 비교해 보세요."],
    ["보증 인원은 무엇이고, 몇 명으로 정해야 하나요?", "보증 인원은 실제 참석자가 적어도 식대를 내기로 약속하는 최소 인원입니다. 계약한 뒤에는 줄이기 어려운 곳이 많아, 양가의 예상 하객을 먼저 정리하고 예상보다 조금 낮게 잡는 편이 안전합니다. 언제까지 몇 명을 바꿀 수 있는지도 계약 전에 확인하세요."],
    ["견적 외에 추가로 나가는 비용이 있나요?", "꽃장식 추가, 음료와 주류, 봉사료와 부가세, 시간 초과 비용이 따로 붙을 수 있습니다. 사진에서 본 꽃장식이 기본 견적에 포함되는지도 꼭 확인해 보세요. 부산웨딩컨설팅 소노마플랜은 견적 항목을 하나씩 함께 살펴보고, 예산 안에서 우선순위를 정리해 드립니다."],
    ["호텔 예식은 언제 예약해야 하나요?", "가능하면 예식 1년 전, 늦어도 6개월 전에는 상담을 시작하시길 권합니다. 봄과 가을 주말 점심처럼 인기 있는 시간은 먼저 마감됩니다. 날짜가 얼마 남지 않았다면 요일이나 시간대를 넓혀 가능한 호텔을 찾아보는 방법도 있습니다."],
    ["같은 시간에 다른 예식과 겹치지 않나요?", "호텔과 날짜에 따라 다릅니다. 다른 홀의 예식 시간, 앞뒤 예식과의 간격, 로비와 식사 공간을 함께 쓰는지를 확인해 보세요. 예식 간격이 넉넉할수록 사진 촬영과 하객 인사를 여유 있게 할 수 있습니다."],
    ["계약 전에 식사를 미리 맛볼 수 있나요?", "호텔마다 시식 시기와 조건이 다릅니다. 계약 전에도 가능한지, 몇 명까지 무료인지, 시식 메뉴가 예식 당일 메뉴와 같은지를 함께 물어보시면 좋습니다."],
    ["하객 100명 이하로도 호텔에서 예식할 수 있나요?", "네, 작은 연회장을 갖춘 호텔이라면 가능합니다. 다만 호텔과 홀, 날짜마다 최소 보증 인원이 다릅니다. 예상 하객 수를 알려주시면 규모에 맞는 호텔을 찾아 드립니다."],
  ])}
  </section>
${cta("원하는 날짜의 호텔 대안을 받아보세요", "예식 예정일과 예상 하객 수를 알려주시면, 가능한 호텔을 정리해 드립니다.", "hotel")}
</div>
`;
}

/* ---------- 웨딩홀 ---------- */
function hall() {
  const halls = [
    { img: "hall-avani", name: "아바니 센트럴 부산", area: "남구" },
    { img: "hall-grandblanc", name: "그랜드블랑 웨딩홀", area: "해운대구" },
    { img: "hall-marina", name: "마리나컨벤션 웨딩홀", area: "해운대구" },
    { img: "hall-centum", name: "센텀호텔 웨딩홀", area: "해운대구" },
    { img: "hall-commodore", name: "코모도호텔 웨딩홀", area: "중구" },
    { img: "hall-busanhotel", name: "부산호텔 컨벤션 웨딩홀", area: "중구" },
    { img: "hall-grandmoment", name: "그랜드모먼트 웨딩홀", area: "남구" },
    { img: "hall-lavalse", name: "라발스호텔 웨딩홀", area: "영도구" },
  ];
  return `
<div class="wd-page">
${hero("We know the hall<br>from the inside.", "홀을 운영해 본 팀이, 두 사람의 예식을 맡습니다.", "웨딩홀의 안쪽을 아는 팀만이 만들 수 있는 예식이 있습니다.", "hallwedding")}
  <figure class="wd-wide">${img("hall-thebay101-wide", "더베이101 루프탑 예식", { big: true, eager: true })}</figure>
  <section class="wd-sec">
${head("Our Track Record", "웨딩홀 운영 이력", "예식을 맡기 전에, 예식장을 직접 운영했습니다.")}
    <ul class="wd-history">
      <li><time>2017~2022</time><b>피아크 6층 스카이브릿지</b><span>부산 영도 야외웨딩 운영</span></li>
      <li><time>2023</time><b>그랜드모먼트</b><span>부산 남구 지정 협력사 등록</span></li>
      <li><time>2024</time><b>해그리다 · 이리스 웨딩홀</b><span>수영구·부산진구 웨딩홀 운영 대행</span></li>
      <li><time>2026</time><b>더베이101 웨딩</b><span>마린시티 더베이101 웨딩 런칭</span></li>
    </ul>
  </section>
  <section class="wd-sec" id="halls">
${head("Busan Wedding Halls", "소노마플랜이 함께하는 부산 웨딩홀", "운영하고 협력해 온 홀이라 공간의 장단점을 정확히 안내해 드립니다.")}
    <ul class="wd-cards wd-cards-4">${halls.map(card).join("")}
    </ul>
    ${credit("사진: 각 웨딩홀 · 소노마플랜")}
  </section>
  <section class="wd-sec wd-split">
${head("Hall, Like a Hotel", "홀 예식을 호텔처럼", "")}
    <div class="wd-split-body">
      <div><b>호텔에서 쌓은 기준</b><p>호텔 예식에서 다듬어 온 연출과 동선, 타임테이블의 기준을 홀 예식에도 그대로 적용합니다.</p></div>
      <div><b>홀을 아는 운영</b><p>홀의 동선, 식음, 직원 운영을 직접 해 봤기에 하객이 머무는 모든 순간을 세심하게 챙깁니다.</p></div>
    </div>
  </section>
  <section class="wd-sec">
${head("Process", "진행 과정", "")}
${steps([
    ["첫 상담", "예식 날짜, 하객 규모, 예산을 듣습니다."],
    ["홀 제안·투어", "조건에 맞는 홀을 골라 함께 둘러봅니다."],
    ["패키지·시식", "패키지 구성과 식사를 꼼꼼히 비교하고 시식을 돕습니다."],
    ["연출·동선 설계", "홀의 구조에 맞춰 연출과 동선을 설계합니다."],
    ["당일 운영", "입장부터 하객 배웅까지 현장을 책임집니다."],
  ])}
  </section>
${cta("홀 투어를 예약하세요", "원하는 날짜와 하객 규모를 알려주시면 맞는 홀과 투어 일정을 안내해 드립니다.", "hall")}
</div>
`;
}

/* ---------- 스몰웨딩 ---------- */
function small() {
  const hotelSmall = [
    { img: "small-grand-josun", name: "그랜드조선 부산", area: "호텔 스몰웨딩", line: "프라이빗 룸에서 가족과 함께하는 호텔 예식" },
    { img: "small-park-hyatt", name: "파크하얏트 부산", area: "호텔 스몰웨딩", line: "마린시티 야경 아래 디너 웨딩" },
    { img: "small-paradise", name: "파라다이스 호텔 부산", area: "호텔 스몰웨딩", line: "해운대 바다를 앞에 둔 테라스 예식" },
    { img: "small-wyndham", name: "윈덤 그랜드 부산", area: "호텔 스몰웨딩", line: "플라워로 채운 아늑한 스몰 웨딩룸" },
  ];
  const others = [
    { img: "small-spaceonez", name: "스페이스원지", area: "레스토랑·가든", line: "영도 봉래동 레스토랑에서 여는 웨딩 파티", href: "spaceonez", more: "베뉴 보기" },
    { img: "hall-hagrida", name: "해그리다 웨딩홀", area: "50명부터", line: "50명 스몰웨딩부터 가능한 아치 창가의 홀", href: "venue_list01", more: "베뉴 보기" },
    { img: "small-ananti", name: "아난티 앳 부산 코브", area: "가든·프라이빗", line: "바다를 마주한 잔디 위 야외 예식" },
  ];
  return `
<div class="wd-page">
${hero("Fewer guests,<br>deeper moments.", "하객은 적게, 순간은 깊게.", "작아도 호텔급 운영으로, 한 사람 한 사람이 기억하는 예식을 만듭니다.", "smallwedding")}
  <figure class="wd-wide">${img("small-spaceonez", "스페이스원지 스몰웨딩", { big: true, eager: true })}</figure>
  <section class="wd-sec">
${head("For You", "이런 커플에게 잘 맞습니다", "")}
    <ul class="wd-points">
      <li><b>가족 중심 예식</b><p>가까운 가족과 친구에게 집중하는 시간을 원하는 커플</p></li>
      <li><b>재혼·다문화 커플</b><p>국제결혼 프로그램 운영 경험으로 두 문화가 어울리는 예식을 준비합니다.</p></li>
      <li><b>큰 예식이 부담스러운 커플</b><p>형식보다 분위기와 대화가 있는 하루를 원하는 커플</p></li>
      <li><b>여행 같은 하루</b><p>바다, 가든, 레스토랑에서 자유로운 예식을 꿈꾸는 커플</p></li>
    </ul>
  </section>
  <section class="wd-sec" id="hotel-small">
${head("Hotel Small Wedding", "호텔 스몰웨딩", "호텔의 공간과 서비스를 소규모 예식으로 누립니다.")}
    <ul class="wd-cards wd-cards-4">${hotelSmall.map(card).join("")}
    </ul>
  </section>
  <section class="wd-sec" id="venue-small">
${head("Restaurant · Garden · Private", "레스토랑·가든·프라이빗", "호텔 밖에서도 같은 기준으로 운영합니다.")}
    <ul class="wd-cards wd-cards-3">${others.map(card).join("")}
    </ul>
    ${credit("사진: 각 호텔 · 소노마플랜 · 스페이스원지·해그리다는 소노마플랜 베뉴 자료")}
  </section>
  <section class="wd-sec wd-split">
${head("Details Matter More", "작은 예식일수록, 디테일이 더 보입니다", "")}
    <div class="wd-split-body">
      <div><b>하객 한 명 한 명이 보입니다</b><p>하객이 적을수록 동선, 음식, 연출, 사진의 완성도가 더 또렷하게 드러납니다.</p></div>
      <div><b>디테일로, 완성하다</b><p>좌석 하나, 음악 한 곡, 꽃 한 송이까지 두 사람의 이야기에 맞춰 설계합니다.</p></div>
    </div>
    <p class="wd-more-link"><a href="portfolio#spaceonez">스몰웨딩 포트폴리오 보기 <span aria-hidden="true">→</span></a></p>
  </section>
${cta("하객 수와 예산에 맞는 장소를 추천받으세요", "예상 하객 수와 원하는 분위기만 알려주셔도 어울리는 장소를 골라 드립니다.", "small")}
</div>
`;
}

const PAGES = [
  ["hotelwedding.html", hotel],
  ["hallwedding.html", hall],
  ["smallwedding.html", small],
];

const template = fs.readFileSync("scripts/venue-template.html", "utf8");
for (const [file, fn] of PAGES) {
  const own = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : template;
  const $own = cheerio.load(own, { decodeEntities: false });
  const $ = cheerio.load(template, { decodeEntities: false });
  $("head").replaceWith($own("head").clone());
  const main = $(".PageView_body__3JAYF").first();
  if (!main.length || !$(`section[data-section-id="${FOOTER_ID}"]`).length || !$(`section[data-section-id="${OVERLAY_ID}"]`).length) {
    throw new Error("틀 페이지 구조가 예상과 다릅니다");
  }
  main.empty().append(fn());
  let html = $.html();
  html = html
    .replace(/<link rel="stylesheet" href="assets\/css\/(venue|portfolio)\.css[^"]*">\n?/g, "")
    .replace(/<script src="assets\/js\/(venue|portfolio)\.js[^"]*" defer><\/script>\n?/g, "");
  if (!html.includes("assets/css/wedding.css")) html = html.replace("</head>", '<link rel="stylesheet" href="assets/css/wedding.css?v=2">\n</head>');
  fs.writeFileSync(file, html);
  console.log("built", file, html.length);
}
