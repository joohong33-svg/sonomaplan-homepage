// 메인 페이지(index.html) 맨 아래의 움직이는 글(전광판) 섹션을 전광판이 없던 페이지(베뉴·포트폴리오) 바닥글 바로 위에 똑같이 넣는다.
// 문구를 바꾸려면 index.html 의 전광판을 고친 뒤 다시 실행: npm run marquee
// (scripts/venue-template.html 에도 넣으므로 베뉴·포트폴리오 페이지를 다시 만들어도 유지된다)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ID = "69c0c57f0b3a309c3ac95bc4";
// about·contact·hotelwedding·smallwedding·privatewedding 은 원래부터 같은 전광판이 있어 제외
const PAGES = ["venue_list01.html", "thebay101.html", "spaceonez.html", "portfolio.html", "scripts/venue-template.html"];

const index = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const a = index.indexOf(`<section data-section-id="${ID}"`);
if (a < 0) throw new Error("index.html 에서 전광판 섹션을 찾지 못했습니다");
// 섹션 안에 <section> 이 또 들어 있으므로 여닫는 태그 수를 세어 끝을 찾는다
const re = /<section\b|<\/section>/g;
re.lastIndex = a;
let depth = 0, end = -1, m;
while ((m = re.exec(index))) {
  depth += m[0] === "</section>" ? -1 : 1;
  if (depth === 0) { end = m.index + m[0].length; break; }
}
if (end < 0) throw new Error("전광판 섹션의 끝을 찾지 못했습니다");
const block = `<!-- MARQUEE:START (scripts/marquee.mjs 가 index.html 에서 복사) -->${index.slice(a, end)}<!-- MARQUEE:END -->`;

for (const f of PAGES) {
  const file = path.join(ROOT, f);
  if (!fs.existsSync(file)) continue;
  let html = fs.readFileSync(file, "utf8");
  const mark = /<!-- MARQUEE:START[\s\S]*?<!-- MARQUEE:END -->/;
  if (mark.test(html)) html = html.replace(mark, () => block);
  else {
    const anchor = '<div id="bottom"';
    if (!html.includes(anchor)) throw new Error(`${f}: 바닥글 위치를 찾지 못했습니다`);
    html = html.replace(anchor, () => block + anchor);
  }
  fs.writeFileSync(file, html);
  console.log("✓", f);
}
