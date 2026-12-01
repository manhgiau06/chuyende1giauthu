import fs from 'fs/promises';
import fsSync from 'fs';
import https from 'https';
import dns from 'dns';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import { DatabaseSync } from 'node:sqlite';

dns.setDefaultResultOrder('ipv4first');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');
const nextPagesDir = path.join(rootDir, 'frontend-next', 'public', 'manga-pages');
const vitePagesDir = path.join(rootDir, 'frontend', 'public', 'manga-pages');
const nextCoversDir = path.join(rootDir, 'frontend-next', 'public', 'covers');
const viteCoversDir = path.join(rootDir, 'frontend', 'public', 'covers');

const HEADERS = { 'User-Agent': 'TriThucSoLibrary/2.0 (Educational Library Project)' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function httpsGetBufferOnce(url, redirects = 4) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { family: 4, headers: HEADERS, timeout: 18000 }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirects > 0) {
        res.resume();
        const nextUrl = res.headers.location.startsWith('http')
          ? res.headers.location
          : new URL(res.headers.location, url).toString();
        return resolve(httpsGetBufferOnce(nextUrl, redirects - 1));
      }
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    });
    req.on('timeout', () => req.destroy(new Error(`Timeout for ${url}`)));
    req.on('error', reject);
  });
}

async function httpsGetBuffer(url, retries = 3) {
  let lastErr;
  for (let i = 0; i < retries; i++) {
    try {
      return await httpsGetBufferOnce(url);
    } catch (e) {
      lastErr = e;
      await sleep(700 * (i + 1));
    }
  }
  throw lastErr;
}

async function httpsGetJson(url) {
  const buf = await httpsGetBuffer(url, 3);
  return JSON.parse(buf.toString('utf8'));
}

const TARGETS = [
  {
    bookId: 40,
    mangaId: '4141c5dc-c525-4df5-afd7-cc7d192a832f',
    name: 'Blue Lock',
    coverFile: 'blue-lock-1.jpg',
    chapTitle: 'Chương 1: Giấc Mơ — Dự Án Blue Lock Khởi Động',
    scenes: [
      'Isagi Yoichi đứng trước quyết định sinh tử: chuyền bóng hay tự mình dứt điểm?',
      'Cú chuyền bóng định mệnh ở phút bù giờ khiến đội bóng trung học Ichinan thất bại',
      'Bức thư triệu tập bí ẩn từ Liên đoàn Bóng đá Nhật Bản gửi tới Isagi Yoichi',
      '300 tiền đạo trẻ ưu tú nhất nước Nhật hội tụ tại hội trường kín',
      'Ego Jinpachi xuất hiện với tuyên ngôn chấn động về "Chủ nghĩa vị kỷ của tiền đạo"',
      'Bài thuyết trình lật đổ mọi triết lý bóng đá đồng đội truyền thống',
      'Isagi là người đầu tiên bứt tốc chạy qua cánh cửa tiến vào cơ sở Blue Lock!',
      'Ký túc xá Đội Z — nơi mọi bảng xếp hạng đều được quyết định bằng bàn thắng',
      'Trò chơi sinh tồn đầu tiên: Đuổi bắt bóng trong căn phòng 12 người',
      'Ánh mắt rực cháy của Isagi Yoichi — Khởi đầu hành trình trở thành Tiền Đạo Số 1!',
    ],
  },
  {
    bookId: 41,
    mangaId: 'b0b721ff-c388-4486-aa0f-c2b0bb321512',
    name: 'Sousou no Frieren',
    coverFile: 'frieren-1.jpg',
    chapTitle: 'Chương 1: Hồi Kết Của Cuộc Phiêu Lưu',
    scenes: [
      'Khải hoàn môn Vương Đô rực rỡ đón chào Tổ đội Anh Hùng sau 10 năm diệt Ma Vương',
      'Anh hùng Himmel, chiến binh Eisen, mục sư Heiter và pháp sư Elf Frieren',
      'Bữa tiệc mừng công và trận mưa sao băng Era chỉ xuất hiện 50 năm một lần',
      'Lời hẹn ước 50 năm sau cùng nhau ngắm lại cơn mưa sao băng đẹp hơn nữa',
      'Frieren rong ruổi khắp đại lục sưu tầm những phép thuật đời thường kỳ lạ',
      '50 năm thoáng chốc trôi qua — Frieren trở lại gặp Himmel nay đã già nua',
      'Chuyến du hành cuối cùng của bốn người bạn già đi ngắm bầu trời đầy sao',
      'Đám tang Anh hùng Himmel — Giọt nước mắt muộn màng của vị pháp sư bất tử',
      '"Tại sao mình lại chẳng chịu tìm hiểu thêm về con người khi còn có thể?"',
      'Hành trình mới về phương Bắc tìm nơi linh hồn yên nghỉ chính thức bắt đầu!',
    ],
  },
  {
    bookId: 42,
    mangaId: '68112dc1-2b80-4f20-beb8-2f2a8716a430',
    name: 'Dandadan',
    coverFile: 'dandadan-1.jpg',
    chapTitle: 'Chương 1: Chuyện Tình Yêu Bắt Đầu Như Thế Đấy?!',
    scenes: [
      'Nữ sinh cá tính Momo Ayase và cậu bạn mọt tạp chí huyền bí Okarun',
      'Cuộc tranh cãi nảy lửa: Người ngoài hành tinh hay Ma quỷ mới là có thật?',
      'Vụ cá cược mạo hiểm: Momo tới bệnh viện hoang, Okarun vào đường hầm bị nguyền rủa!',
      'Bệnh viện bỏ hoang giữa đêm khuya và tín hiệu UFO chói lòa trên bầu trời',
      'Người ngoài hành tinh Serpo xuất hiện bao vây Momo trong không gian kỳ dị',
      'Trong đường hầm tối đen, Okarun chạm trán Yêu quái Bà Già Tốc Độ (Turbo Granny)!',
      'Cuộc gọi điện thoại hỗn loạn giữa hai thái cực: Cả Ma lẫn UFO đều có thật!',
      'Momo bùng nổ siêu năng lực tâm linh Psychokinesis từ dòng máu thầy đồng!',
      'Okarun trong hình thái bị nguyền rủa lao ra xuyên qua sóng điện thoại giải cứu Momo',
      'Màn hợp sức bùng nổ mở ra cuộc phiêu lưu siêu nhiên không tưởng của Dandadan!',
    ],
  },
  {
    bookId: 43,
    mangaId: '9d351a80-5037-4334-a020-6985899f5b1f',
    name: 'Monster (Naoki Urasawa)',
    coverFile: 'monster-1.jpg',
    chapTitle: 'Chương 1: Tiến Sĩ Tenma — Lựa Chọn Sinh Tử',
    scenes: [
      'Bệnh viện tưởng niệm Eisler tại Düsseldorf, Đức năm 1986',
      'Tiến sĩ Kenzo Tenma — bác sĩ phẫu thuật não thiên tài gốc Nhật đầy triển vọng',
      'Giám đốc bệnh viện và những toan tính chính trị phía sau phòng mổ trắng toát',
      'Lời khóc oán trách xé lòng của người vợ góa công nhân khiến lương tâm Tenma thức tỉnh',
      'Đêm định mệnh: Cậu bé song sinh Johan Liebert được đưa vào cấp cứu với viên đạn trong đầu',
      'Lệnh khẩn từ Giám đốc: Bỏ mặc cậu bé để ưu tiên mổ cho Thị trưởng thành phố!',
      'Quyết định đánh đổi cả sự nghiệp và hôn ước: "Mọi sinh mạng đều bình đẳng!"',
      'Ca phẫu thuật căng thẳng kéo dài nhiều giờ cứu sống cậu bé Johan',
      'Ánh mắt lạnh lẽo vô hồn ẩn sau gương mặt thiên thần của đứa trẻ tỉnh giấc',
      'Mầm mống của một trong những kiệt tác trinh thám tâm lý vĩ đại nhất mọi thời đại!',
    ],
  },
];

async function main() {
  const mysqlConn = await mysql.createConnection({
    host: '127.0.0.1',
    port: 3307,
    user: 'chuyende1_user',
    password: 'Matkhau@123',
    database: 'chuyende1',
  });
  const sqlitePath = path.join(rootDir, 'frontend-next', 'database.sqlite');
  const sqliteDb = fsSync.existsSync(sqlitePath) ? new DatabaseSync(sqlitePath) : null;
  const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ');

  for (const t of TARGETS) {
    console.log(`\n=== Fetching EXACT Manga #${t.bookId}: ${t.name} (${t.mangaId}) ===`);
    // 1. Official Volume 1 cover
    try {
      const info = await httpsGetJson(`https://api.mangadex.org/manga/${t.mangaId}?includes[]=cover_art`);
      const coverRel = (info?.data?.relationships || []).find((r) => r.type === 'cover_art');
      const coverFileName = coverRel?.attributes?.fileName;
      if (coverFileName) {
        const coverBuf = await httpsGetBuffer(`https://uploads.mangadex.org/covers/${t.mangaId}/${coverFileName}.512.jpg`);
        await fs.mkdir(nextCoversDir, { recursive: true });
        await fs.mkdir(viteCoversDir, { recursive: true });
        await fs.writeFile(path.join(nextCoversDir, t.coverFile), coverBuf);
        await fs.writeFile(path.join(viteCoversDir, t.coverFile), coverBuf);
        console.log(`  ✅ Official cover saved: /covers/${t.coverFile} (${Math.round(coverBuf.length / 1024)} KB)`);
      }
    } catch (ce) {
      console.warn(`  [Cover warn] ${t.name}: ${ce.message}`);
    }

    // 2. Chapter 1 real pages (prefer vi, then en)
    let downloadedPages = [];
    let usedLang = '';
    for (const lang of ['vi', 'en']) {
      try {
        const feedUrl = `https://api.mangadex.org/manga/${t.mangaId}/feed?translatedLanguage[]=${lang}&order[chapter]=asc&limit=30&contentRating[]=safe&contentRating[]=suggestive&contentRating[]=erotica`;
        const feedData = await httpsGetJson(feedUrl);
        const validChaps = (feedData?.data || []).filter((c) => Number(c.attributes?.pages || 0) >= 6);
        if (validChaps.length === 0) continue;

        const chap =
          validChaps.find((c) => ['1', '01', '1.0'].includes(String(c.attributes?.chapter || '').trim())) ||
          validChaps[0];

        const atHome = await httpsGetJson(`https://api.mangadex.org/at-home/server/${chap.id}`);
        const baseUrl = atHome?.baseUrl;
        const hash = atHome?.chapter?.hash;
        const fileList = atHome?.chapter?.dataSaver?.length ? atHome.chapter.dataSaver : atHome?.chapter?.data || [];
        const qualityPath = atHome?.chapter?.dataSaver?.length ? 'data-saver' : 'data';
        if (!baseUrl || !hash || fileList.length < 6) continue;

        const targetNextDir = path.join(nextPagesDir, `book-${t.bookId}`);
        const targetViteDir = path.join(vitePagesDir, `book-${t.bookId}`);
        await fs.mkdir(targetNextDir, { recursive: true });
        await fs.mkdir(targetViteDir, { recursive: true });

        const maxPages = Math.min(10, fileList.length);
        const pages = [];
        for (let i = 0; i < maxPages; i++) {
          const imgUrl = `${baseUrl}/${qualityPath}/${hash}/${fileList[i]}`;
          try {
            const imgBuf = await httpsGetBuffer(imgUrl, 2);
            if (imgBuf.length < 2000) continue;
            const pageName = `page-${String(pages.length + 1).padStart(2, '0')}.jpg`;
            await fs.writeFile(path.join(targetNextDir, pageName), imgBuf);
            await fs.writeFile(path.join(targetViteDir, pageName), imgBuf);
            pages.push({
              image: `/manga-pages/book-${t.bookId}/${pageName}`,
              caption: t.scenes[pages.length] || `Trang ${pages.length + 1}`,
              pageNumber: pages.length + 1,
            });
            await sleep(120);
          } catch (pe) {
            console.warn(`  [Page warn] #${t.bookId} p${i + 1}: ${pe.message}`);
          }
        }

        if (pages.length >= 6) {
          downloadedPages = pages;
          usedLang = lang;
          break;
        }
      } catch (e) {
        console.warn(`  [Lang ${lang} warn] ${t.name}: ${e.message}`);
      }
    }

    if (downloadedPages.length >= 6) {
      const pagesJson = JSON.stringify(downloadedPages);
      await mysqlConn.query(
        'UPDATE book_chapters SET title = ?, pages_json = ?, updated_at = ? WHERE book_id = ? AND chapter_number = 1',
        [t.chapTitle, pagesJson, nowStr, t.bookId]
      );
      if (sqliteDb) {
        try {
          sqliteDb
            .prepare('UPDATE book_chapters SET title = ?, pages_json = ?, updated_at = ? WHERE book_id = ? AND chapter_number = 1')
            .run(t.chapTitle, pagesJson, nowStr, t.bookId);
        } catch {}
      }
      console.log(`  ✅ Updated #${t.bookId} (${t.name}) with ${downloadedPages.length} EXACT [${usedLang}] real scan pages!`);
    } else {
      console.warn(`  ❌ Could not download pages for #${t.bookId} (${t.name})`);
    }
  }

  await mysqlConn.end();
  if (sqliteDb) sqliteDb.close();
  console.log('\n🎉 Completed exact UUID manga update!');
}

main().catch((err) => {
  console.error('❌ Failed:', err);
  process.exit(1);
});
