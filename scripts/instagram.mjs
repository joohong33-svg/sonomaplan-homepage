// 메인 페이지(index.html) FAQ 아래 Instagram 섹션을 만든다.
// 게시물 목록은 scripts/instagram.json. 사진은 공개 게시물 썸네일을 받아 640px 정사각형으로 줄여 assets/images/instagram/ 에 저장.
// 사용: npm run insta  (이미 있는 사진은 다시 받지 않음. 목록에서 빠진 사진 파일은 지움)
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/instagram.json"), "utf8"));
const DIR = path.join(ROOT, "assets/images/instagram");
fs.mkdirSync(DIR, { recursive: true });

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

for (const id of cfg.posts) {
  const out = path.join(DIR, `${id}.jpg`);
  if (fs.existsSync(out) && (await sharp(out).metadata()).width === 640) continue;
  let buf;
  if (fs.existsSync(out)) buf = fs.readFileSync(out); // 원본을 받아 둔 경우
  else {
    const r = await fetch(`https://www.instagram.com/p/${id}/media/?size=l`, { redirect: "follow" });
    if (!r.ok) throw new Error(`${id} 사진을 받지 못했습니다 (${r.status})`);
    buf = Buffer.from(await r.arrayBuffer());
  }
  await sharp(buf).resize(640, 640, { fit: "cover", position: "attention" }).jpeg({ quality: 78, mozjpeg: true }).toFile(out + ".tmp");
  fs.renameSync(out + ".tmp", out);
  console.log("✓", id);
}
for (const f of fs.readdirSync(DIR)) {
  if (f.endsWith(".jpg") && !cfg.posts.includes(f.slice(0, -4))) fs.unlinkSync(path.join(DIR, f));
}

const items = cfg.posts.map((id, i) => `<li><a href="https://www.instagram.com/p/${esc(id)}/" target="_blank" rel="noopener noreferrer"><img src="assets/images/instagram/${esc(id)}.jpg" alt="소노마플랜 인스타그램 게시물 ${i + 1}" width="640" height="640" loading="lazy" decoding="async"></a></li>`).join("\n");
const section = `<!-- INSTA:START (scripts/instagram.mjs 가 생성) -->
<section class="sp-insta" aria-labelledby="sp-insta-title">
<div class="sp-insta-inner">
<div class="sp-insta-head"><h2 id="sp-insta-title">Instagram</h2><a class="sp-insta-handle" href="${esc(cfg.profile)}" target="_blank" rel="noopener noreferrer">@${esc(cfg.handle)}</a></div>
<ul class="sp-insta-grid">
${items}
</ul>
<div class="sp-insta-more"><a href="${esc(cfg.profile)}" target="_blank" rel="noopener noreferrer">Follow on Instagram →</a></div>
</div>
</section>
<!-- INSTA:END -->`;

const file = path.join(ROOT, "index.html");
let html = fs.readFileSync(file, "utf8");
const re = /<!-- INSTA:START[\s\S]*?<!-- INSTA:END -->/;
if (re.test(html)) html = html.replace(re, section);
else {
  const anchor = '</div><div id="bottom"';
  if (!html.includes(anchor)) throw new Error("index.html 에서 넣을 위치(바닥글 앞)를 찾지 못했습니다");
  html = html.replace(anchor, section + anchor);
}
fs.writeFileSync(file, html);
console.log(`✓ index.html Instagram 섹션 (${cfg.posts.length}개)`);
