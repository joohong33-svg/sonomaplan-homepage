// 이미지 최적화: 큰 사진을 가로 최대 2000px·적정 품질로 줄이고, 투명도 없는 큰 PNG 사진은 JPG로 바꿉니다.
// SNS 공유용 og-image.jpg(1200x630)도 만듭니다. 이미 처리한 파일은 .optimized.json 에 기록해 다시 압축하지 않습니다.
// 실행: npm run images  (그다음 npm run seo)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "assets/images");
const LOG = path.join(DIR, ".optimized.json");
const done = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, "utf8")) : {};
const MAX_W = 2000;
const htmlFiles = fs.readdirSync(ROOT).filter((f) => f.endsWith(".html"));
let before = 0, after = 0;

function replaceRefs(from, to) {
  for (const f of htmlFiles) {
    const p = path.join(ROOT, f);
    const s = fs.readFileSync(p, "utf8");
    if (s.includes(from)) fs.writeFileSync(p, s.split(from).join(to));
  }
}

for (const name of fs.readdirSync(DIR)) {
  const ext = path.extname(name).toLowerCase();
  if (![".jpg", ".jpeg", ".png"].includes(ext) || done[name] || name === "og-image.jpg") continue;
  const file = path.join(DIR, name);
  const buf = fs.readFileSync(file);
  const img = sharp(buf, { failOn: "none" });
  const meta = await img.metadata();
  const stats = await img.stats();
  let pipeline = sharp(buf, { failOn: "none" }).rotate();
  if (meta.width > MAX_W) pipeline = pipeline.resize({ width: MAX_W });

  let outName = name, out;
  if (ext === ".png" && stats.isOpaque && buf.length > 300 * 1024) {
    outName = name.slice(0, -4) + ".jpg";                // 투명도 없는 큰 PNG 사진 → JPG
    out = await pipeline.jpeg({ quality: 80, mozjpeg: true }).toBuffer();
  } else if (ext === ".png") {
    out = await pipeline.png({ compressionLevel: 9, palette: buf.length > 300 * 1024 }).toBuffer();
  } else {
    out = await pipeline.jpeg({ quality: 80, mozjpeg: true }).toBuffer();
  }

  before += buf.length;
  if (out.length < buf.length || outName !== name) {
    fs.writeFileSync(path.join(DIR, outName), out);
    if (outName !== name) { fs.unlinkSync(file); replaceRefs(name, outName); }
    after += out.length;
    console.log(`${name} ${(buf.length / 1024).toFixed(0)}KB → ${outName} ${(out.length / 1024).toFixed(0)}KB`);
  } else after += buf.length;
  done[outName] = true;
}

// SNS 공유 미리보기 이미지 (홈 메인 배너 사진 기반)
const ogSrc = fs.readdirSync(DIR).find((f) => f.startsWith("KakaoTalk_20251222_211212158_04_1776996032880"));
if (ogSrc) {
  await sharp(path.join(DIR, ogSrc)).resize(1200, 630, { fit: "cover", position: "attention" })
    .jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(DIR, "og-image.jpg"));
  console.log("og-image.jpg 생성 (1200x630) ←", ogSrc);
}

fs.writeFileSync(LOG, JSON.stringify(done, null, 1));
if (before) console.log(`\n합계: ${(before / 1048576).toFixed(1)}MB → ${(after / 1048576).toFixed(1)}MB`);
