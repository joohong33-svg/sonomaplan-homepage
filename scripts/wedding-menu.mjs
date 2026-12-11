// 모든 페이지 머리글에 Wedding 메뉴(About 다음, 하위 메뉴: 호텔·웨딩홀·스몰)를 넣는다. 이미 있으면 최신 목록으로 바꾼다.
// 실행: node scripts/wedding-menu.mjs
import fs from "node:fs";
const SUB = [["hotelwedding", "Hotel Wedding · 호텔웨딩"], ["hallwedding", "Grand Hall Wedding · 웨딩홀"], ["smallwedding", "Small Wedding · 스몰웨딩"]];
// 아직 공개하지 않은 예식 페이지는 scripts/wedding-live.json 에서 빼 두면 메뉴에 나오지 않는다. 하위 메뉴가 1개뿐이면 펼침 메뉴를 만들지 않는다.
const LIVE = JSON.parse(fs.readFileSync("scripts/wedding-live.json", "utf8"));
const subs = SUB.filter(([h]) => LIVE.includes(h));
const withSub = subs.length > 1;
const items = subs.map(([h, n]) => `<li><a href="${h}">${n}</a></li>`).join("");
const desk = `<!--WD-MENU--><li class="menu-item menulevel1${withSub ? " has-vn-sub" : ""}" data-level1="" data-megaindex="">
                <a href="hotelwedding" data-intercepted="true">
									<p class="menutext">Wedding
									</p>
								</a>${withSub ? `<ul class="vn-sub">${items}</ul>` : ""}

        </li><!--/WD-MENU-->
        `;
const mob = `<!--WD-MMENU--><li class="mobile_menu-item menulevel1" id="index-wedding">
                <p class="menutext">
									<a href="hotelwedding" data-intercepted="true">Wedding
									</a>
								</p>${withSub ? `<ul class="vn-msub">${items}</ul>` : ""}

	        </li><!--/WD-MMENU-->
	        `;
const files = [...fs.readdirSync(".").filter((f) => f.endsWith(".html")), "scripts/venue-template.html"];
for (const f of files) {
  let h = fs.readFileSync(f, "utf8");
  const before = h;
  h = h.replace(/<!--WD-MENU-->[\s\S]*?<!--\/WD-MENU-->\s*/, "").replace(/<!--WD-MMENU-->[\s\S]*?<!--\/WD-MMENU-->\s*/, "");
  h = h.replace(/(<li class="menu-item menulevel1[^"]*"[^>]*>\s*<a href="portfolio")/, desk + "$1");
  h = h.replace(/(<li class="mobile_menu-item menulevel1"[^>]*>\s*<p class="menutext">\s*<a href="portfolio")/, mob + "$1");
  if (h !== before) { fs.writeFileSync(f, h); console.log("menu:", f); }
}
