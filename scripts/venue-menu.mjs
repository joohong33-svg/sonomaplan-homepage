// 모든 페이지 머리글의 Venue 메뉴에 하위 메뉴(베뉴 목록)를 넣는다. 이미 있으면 최신 목록으로 바꾼다.
import fs from "node:fs";
const SUB = [["venue_list01", "해그리다 웨딩홀"], ["thebay101", "더베이101 웨딩홀"], ["spaceonez", "스페이스원지"]];
const items = SUB.map(([h, n]) => `<li><a href="${h}">${n}</a></li>`).join("");
const desk = `<ul class="vn-sub">${items}</ul>`;
const mob = `<ul class="vn-msub">${items}</ul>`;
for (const f of fs.readdirSync(".").filter((f) => f.endsWith(".html"))) {
  let h = fs.readFileSync(f, "utf8");
  const before = h;
  if (h.includes('class="vn-sub"')) {
    h = h.replace(/<ul class="vn-sub">[\s\S]*?<\/ul>/, desk).replace(/<ul class="vn-msub">[\s\S]*?<\/ul>/, mob);
  } else {
    h = h.replace(/(<li class="menu-item menulevel1)("[^>]*>\s*<a href="venue_list01"[^>]*>[\s\S]*?<\/a>)/, (m, a, b) => `${a} has-vn-sub${b}${desk}`);
    h = h.replace(/(<li class="mobile_menu-item menulevel1"[^>]*>\s*<p class="menutext">\s*<a href="venue_list01"[^>]*>[\s\S]*?<\/a>\s*<\/p>)/, (m) => m + mob);
  }
  if (h !== before) { fs.writeFileSync(f, h); console.log("menu:", f); }
}
