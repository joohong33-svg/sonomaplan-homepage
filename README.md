# sonomaplan-homepage

A static clone of the Sonoma Plan homepage (https://sonomaplan.com/).

## Structure

| File | Page |
|---|---|
| `index.html` | Home |
| `about.html` | About |
| `hotelwedding.html` / `smallwedding.html` / `privatewedding.html` | Portfolio |
| `venue_list01.html` / `thebay101.html` | Venue |
| `contact.html` | Contact |

- `assets/images/` — images and videos downloaded from the original site
- `assets/css/` — the original stylesheets
- `assets/js/site.js` — interactions (mobile menu, FAQ accordion, marquee, sliders, video playback)

## Run locally

Open `index.html` in a browser, or start any static server:

```bash
npx serve .
```

## SEO (네이버·구글)

모든 SEO 값은 [`seo.config.json`](seo.config.json) 한 곳에서 관리합니다.

```bash
npm install        # 처음 한 번
npm run seo        # 설정을 모든 페이지에 적용 + sitemap.xml, robots.txt, rss.xml, 404.html 생성
npm run images     # 새 이미지를 넣은 뒤 용량 최적화 (그다음 npm run seo)
```

적용 내용: 페이지별 title·description·keywords, canonical, Open Graph·트위터 카드(공유 이미지 `og-image.jpg`), 네이버·구글 소유확인 태그, 구조화 데이터(LocalBusiness, WebSite, BreadcrumbList, FAQPage), 페이지별 h1, 이미지 alt·지연 로딩, sitemap.xml, robots.txt, rss.xml, 404 페이지.

- **도메인을 옮길 때** (예: sonomaplan.com): `seo.config.json` 의 `siteUrl` 만 바꾸고 `npm run seo`.
- **소유확인 코드**: 네이버 서치어드바이저/구글 서치콘솔에서 받은 HTML 태그의 content 값을 `verification` 배열에 추가.
- **robots.txt**: 검색엔진은 도메인 루트(`/robots.txt`)만 읽습니다. `github.io/저장소명/` 주소에서는 무시되고, 커스텀 도메인을 연결하면 적용됩니다. sitemap은 서치콘솔에 직접 제출하면 됩니다.

## Notes

- Responsive styles: the original platform switched inline styles with JavaScript depending on screen width. Here, the mobile values are applied with `@media (max-width: 767px)` rules in the `<style data-responsive>` block of each page.
- The contact form is not connected to a backend (it does not actually submit).
