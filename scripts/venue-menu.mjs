// 모든 페이지 머리글의 Venue 메뉴에 하위 메뉴(해그리다·더베이101)를 넣는다. 여러 번 실행해도 한 번만 들어간다.
import fs from "node:fs";
const SUB = [["venue_list01", "해그리다 웨딩홀"], ["thebay101", "더베이101 웨딩홀"]];
const desk = '<ul class="vn-sub">' + SUB.map(([h, n]) => `<li><a href="${h}">${n}</a></li>`).join("") + "</ul>";
const mob = '<ul class="vn-msub">' + SUB.map(([h, n]) => `<li><a href="${h}">${n}</a></li>`).join("") + "</ul>";
for (const f of fs.readdirSync(".").filter((f) => f.endsWith(".html"))) {
  let h = fs.readFileSync(f, "utf8");
  if (h.includes('class="vn-sub"')) continue;
  const before = h;
  // 데스크톱 메뉴
  h = h.replace(/(<li class="menu-item menulevel1)("[^>]*>\s*<a href="venue_list01"[^>]*>[\s\S]*?<\/a>)/, (m, a, b) => `${a} has-vn-sub${b}${desk}`);
  // 모바일 메뉴
  h = h.replace(/(<li class="mobile_menu-item menulevel1"[^>]*>\s*<p class="menutext">\s*<a href="venue_list01"[^>]*>[\s\S]*?<\/a>\s*<\/p>)/, (m) => m + mob);
  if (h !== before) { fs.writeFileSync(f, h); console.log("menu:", f); }
}
