// SEO 적용 스크립트: seo.config.json 을 읽어 모든 페이지의 메타태그·구조화 데이터를 갱신하고
// sitemap.xml, robots.txt, rss.xml, 404.html 을 생성합니다. 여러 번 실행해도 결과가 같습니다.
// 실행: npm run seo
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "seo.config.json"), "utf8"));
const base = cfg.siteUrl.replace(/\/+$/, "");
const abs = (p) => base + (p.startsWith("/") ? p : "/" + p);
const today = new Date().toISOString().slice(0, 10);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const b = cfg.business;
const ORG_ID = abs("/#organization");
const SITE_ID = abs("/#website");
const linkMap = Object.fromEntries(cfg.pages.map((p) => [p.file, p.path === "/" ? "./" : p.path.slice(1)]));

const organization = {
  "@type": ["LocalBusiness", "ProfessionalService"],
  "@id": ORG_ID,
  name: b.name,
  legalName: b.legalName,
  alternateName: [cfg.siteName, cfg.siteNameEn],
  url: abs("/"),
  logo: abs(cfg.favicon),
  image: abs(cfg.ogImage),
  description: cfg.pages[0].description,
  telephone: b.telephone,
  taxID: b.taxID,
  founder: { "@type": "Person", name: b.founder },
  foundingDate: b.foundingDate,
  address: { "@type": "PostalAddress", ...Object.fromEntries(Object.entries(b.address).filter(([, v]) => v)) },
  areaServed: b.areaServed,
  priceRange: b.priceRange,
  sameAs: b.sameAs,
};

// Google 태그(GA4) — seo.config.json 의 analytics.googleTag 가 있을 때만. GA 의 '직접 설치' 안내 코드와 동일
const GTAG = (cfg.analytics && cfg.analytics.googleTag) || "";
const gaTag = GTAG ? [
  `<script async src="https://www.googletagmanager.com/gtm.js?id=${esc(GTAG)}"></script>`,
  `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());</script>`,
].join("\n") : "";

// 메타(페이스북) 픽셀 — seo.config.json 의 analytics.metaPixel 이 있을 때만. 메타 이벤트 관리자의 기본 코드와 동일
const PIXEL = (cfg.analytics && cfg.analytics.metaPixel) || "";
const pixelTag = PIXEL ? [
  `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");fbq("init","${esc(PIXEL)}");fbq("track","PageView");</script>`,
  `<noscript><img height="1" width="1" style="display:none" alt="" src="https://www.facebook.com/tr?id=${esc(PIXEL)}&amp;ev=PageView&amp;noscript=1"></noscript>`,
].join("\n") : "";
const trackTags = [gaTag, pixelTag].filter(Boolean).join("\n");

function headBlock(page, $) {
  const url = abs(page.path);
  const lines = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}">`,
    `<meta name="keywords" content="${esc(cfg.keywords)}">`,
    `<meta name="robots" content="index,follow,max-image-preview:large">`,
    `<link rel="canonical" href="${url}">`,
    ...cfg.verification.naver.map((c) => `<meta name="naver-site-verification" content="${esc(c)}">`),
    ...cfg.verification.google.map((c) => `<meta name="google-site-verification" content="${esc(c)}">`),
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${esc(cfg.siteName)}">`,
    `<meta property="og:locale" content="${cfg.locale}">`,
    `<meta property="og:title" content="${esc(page.title)}">`,
    `<meta property="og:description" content="${esc(page.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${abs(cfg.ogImage)}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(cfg.siteName)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(page.title)}">`,
    `<meta name="twitter:description" content="${esc(page.description)}">`,
    `<meta name="twitter:image" content="${abs(cfg.ogImage)}">`,
    `<link rel="icon" href="${abs("/favicon.ico")}" sizes="48x48">`,
    `<link rel="icon" type="image/png" href="${abs("/assets/images/favicon-192.png")}" sizes="192x192">`,
    `<link rel="apple-touch-icon" href="${abs("/assets/images/apple-touch-icon.png")}">`,
    `<link rel="alternate" type="application/rss+xml" title="${esc(cfg.siteName)}" href="${abs("/rss.xml")}">`,
    `<link rel="sitemap" type="application/xml" href="${abs("/sitemap.xml")}">`,
  ];

  const graph = [];
  if (page.path === "/") {
    graph.push(organization, {
      "@type": "WebSite", "@id": SITE_ID, url: abs("/"), name: cfg.siteName,
      alternateName: cfg.siteNameEn, inLanguage: "ko-KR", publisher: { "@id": ORG_ID },
    });
  } else {
    graph.push(organization);
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "홈", item: abs("/") },
        { "@type": "ListItem", position: 2, name: page.breadcrumb || page.h1, item: url },
      ],
    });
  }
  graph.push({
    "@type": "WebPage", "@id": url + "#webpage", url, name: page.title, description: page.description,
    inLanguage: "ko-KR", isPartOf: { "@id": SITE_ID }, about: { "@id": ORG_ID },
    primaryImageOfPage: abs(cfg.ogImage),
  });

  // FAQ 블록이 있으면 FAQPage 구조화 데이터 추가 (구글 리치결과)
  const faqs = [];
  $(".faqItem").each((_, el) => {
    const q = $(el).find(".faqHeading .heading").text().replace(/\s+/g, " ").trim();
    const a = $(el).find(".DescriptionText p").map((_, p) => $(p).text().replace(/\s+/g, " ").trim()).get().filter(Boolean).join(" ");
    if (q && a) faqs.push({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } });
  });
  $(".wd-faq details").each((_, el) => {
    const q = $(el).find("summary").text().replace(/\s+/g, " ").trim();
    const a = $(el).find("p").text().replace(/\s+/g, " ").trim();
    if (q && a) faqs.push({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } });
  });
  // 같은 FAQ를 여러 페이지에 표시하지 않도록 faqSchema: true 인 페이지에만 넣음 (구글 가이드)
  if (faqs.length && page.faqSchema) graph.push({ "@type": "FAQPage", "@id": url + "#faq", mainEntity: faqs });

  const ld = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  lines.push(`<script type="application/ld+json">${ld}</script>`);
  if (trackTags) lines.push(trackTags);
  return "\n<!-- SEO:START (scripts/seo.mjs 가 생성) -->\n" + lines.join("\n") + "\n<!-- SEO:END -->\n";
}

for (const page of cfg.pages) {
  const file = path.join(ROOT, page.file);
  let html = fs.readFileSync(file, "utf8");
  html = html.replace(/\n?<!-- SEO:START[\s\S]*?<!-- SEO:END -->\n?/, "");
  const $ = cheerio.load(html);

  // 1) 기존 SEO 관련 태그 제거 (원본 플랫폼이 남긴 중복·잘못된 값)
  $("head title, head meta[name=description], head meta[name=keywords], head meta[name=robots], head link[rel=canonical]," +
    "head meta[property^='og:'], head meta[name^='twitter:'], head meta[name$='-site-verification']," +
    "head link[rel=icon], head link[rel='apple-touch-icon'], head link[rel=alternate], head link[rel=sitemap]," +
    "head script[type='application/ld+json'], head link[rel=preconnect]").remove();

  // 2) 원본 템플릿의 숨은 잔여 요소 제거 (검색창 '소파/테이블', 통화 선택 KRW/USD) — 엉뚱한 키워드 방지
  $(".search-container, .search_container_bg, .currencyBox, .currencyBoxmobile").remove();

  // 3) 내부 링크를 확장자 없는 주소로 통일 (canonical 과 일치)
  $("a[href]").each((_, a) => {
    const h = $(a).attr("href");
    if (linkMap[h]) $(a).attr("href", linkMap[h]);
  });

  // 4) h1 이 없는 페이지에는 화면에 보이지 않는 h1 추가 (검색엔진·스크린리더용)
  $("h1.sr-only[data-seo]").remove();
  if (!$("body h1").length) $("#__next main").first().prepend(`<h1 class="sr-only" data-seo="">${esc(page.h1)}</h1>`);

  // 5) 이미지: 빈 alt 채우기, 첫 화면 밖 이미지는 지연 로딩
  $("[alt]").not("img, area, input").removeAttr("alt"); // img 가 아닌 요소의 잘못된 alt 정리
  let n = 0;
  $("body img").each((i, img) => {
    const $img = $(img);
    const href = $img.closest("a").attr("href") || "";
    if (/kakao/.test(href)) $img.attr("alt", "카카오톡 채널로 상담하기");
    else if (/instagram/.test(href)) $img.attr("alt", "소노마플랜 인스타그램");
    else if (!($img.attr("alt") || "").trim() || /^assets\/|^https?:|사진 \d+$/.test($img.attr("alt"))) $img.attr("alt", `${page.h1} 사진 ${++n}`);
    $img.attr("decoding", "async");
    if (i > 2) $img.attr("loading", "lazy");
  });

  // charset·viewport 바로 뒤에 넣음 (charset 은 항상 head 맨 앞이어야 한글이 깨지지 않음)
  const block = headBlock(page, $);
  const charset = $("head meta[charset]").first();
  if (charset.length) $("head").prepend(charset);
  const anchor = $("head meta[name=viewport]").first().length ? $("head meta[name=viewport]").first() : charset;
  if (anchor.length) anchor.after(block); else $("head").prepend(block);
  fs.writeFileSync(file, $.html());
  console.log("✓", page.file, "-", page.title);
}

// sitemap.xml
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${cfg.pages.map((p) => `  <url>
    <loc>${abs(p.path)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemap);

// robots.txt (도메인 루트에 있을 때만 검색엔진이 읽음 — 커스텀 도메인 연결 시 유효)
fs.writeFileSync(path.join(ROOT, "robots.txt"), `User-agent: *
Allow: /

User-agent: Yeti
Allow: /

User-agent: Googlebot
Allow: /

Sitemap: ${abs("/sitemap.xml")}
`);

// rss.xml (네이버 서치어드바이저 RSS 제출용)
const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(cfg.siteName)}</title>
    <link>${abs("/")}</link>
    <description>${esc(cfg.pages[0].description)}</description>
    <language>ko</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${abs("/rss.xml")}" rel="self" type="application/rss+xml"/>
${cfg.pages.map((p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${abs(p.path)}</link>
      <guid isPermaLink="true">${abs(p.path)}</guid>
      <description>${esc(p.description)}</description>
      <pubDate>${new Date().toUTCString()}</pubDate>
    </item>`).join("\n")}
  </channel>
</rss>
`;
fs.writeFileSync(path.join(ROOT, "rss.xml"), rss);

// 404.html (없는 주소로 들어왔을 때)
fs.writeFileSync(path.join(ROOT, "404.html"), `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>페이지를 찾을 수 없습니다 | ${esc(cfg.siteName)}</title>
<meta name="robots" content="noindex">
${trackTags}
<link rel="icon" href="${abs("/favicon.ico")}" sizes="48x48">
<style>
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:Pretendard,"Noto Sans KR",sans-serif;background:#fff;color:#222;text-align:center;padding:24px;box-sizing:border-box}
  h1{font-size:72px;margin:0 0 8px;font-weight:800}
  p{color:#666;line-height:1.7;margin:0 0 28px}
  a{display:inline-block;padding:14px 28px;border:1px solid #222;border-radius:999px;color:#222;text-decoration:none}
  a:hover{background:#222;color:#fff}
</style>
</head>
<body>
  <main>
    <h1>404</h1>
    <p>요청하신 페이지를 찾을 수 없습니다.<br>주소가 바뀌었거나 삭제되었을 수 있습니다.</p>
    <a href="${abs("/")}">${esc(cfg.siteName)} 홈으로</a>
  </main>
  <a class="kakao-float" href="http://pf.kakao.com/_xkwgGj/chat" target="_blank" rel="noopener noreferrer" aria-label="카카오톡 채널로 상담하기" style="position:fixed;right:40px;bottom:40px;z-index:50;display:block;width:50px;height:50px;padding:0;border:0;border-radius:12px;overflow:hidden;background:none;box-shadow:0 4px 14px rgba(0,0,0,.18)"><img src="https://sonomaplan.com/assets/images/_-_-2_1783482250327.gif" alt="카카오톡 채널로 상담하기" width="50" height="50" style="display:block;width:100%;height:100%;object-fit:cover"></a>
  <style>@media (max-width:767px){.kakao-float{right:24px !important;bottom:24px !important}}</style>
</body>
</html>
`);
console.log("✓ sitemap.xml, robots.txt, rss.xml, 404.html");
