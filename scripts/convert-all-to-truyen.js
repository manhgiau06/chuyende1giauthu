const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const dbPath = path.resolve(__dirname, '../frontend-next/database.sqlite');
console.log('Connecting to SQLite database:', dbPath);
const db = new DatabaseSync(dbPath);

const creatorId = 2; // thuthu@thuvien.vn

// 1. Update all categories to be 100% Truyen categories
const categoryUpdates = [
  { id: 1, name: 'Truyện Tranh Shonen & Hành Động', slug: 'truyen-tranh-shonen', desc: 'Manga hành động, siêu anh hùng và phiêu lưu Shonen Jump kinh điển' },
  { id: 2, name: 'Truyện & Tiểu Thuyết Văn Học', slug: 'tieu-thuyet-van-hoc', desc: 'Tiểu thuyết kinh điển và tác phẩm văn học xuất sắc' },
  { id: 3, name: 'Truyện & Manga Thể Thao Học Đường', slug: 'manga-the-thao-hoc-duong', desc: 'Manga thể thao, thanh xuân học đường và đam mê nhiệt huyết' },
  { id: 4, name: 'Truyện Siêu Nhiên & Ngạ Quỷ', slug: 'truyen-sieu-nhien', desc: 'Truyện tranh bóng tối, thợ săn quỷ và siêu nhiên kỳ bí' },
  { id: 5, name: 'Truyện Thần Thoại & Dã Sử', slug: 'truyen-than-thoai-da-su', desc: 'Kho tàng thần thoại Hy Lạp, truyền thuyết và sử thi anh hùng' },
  { id: 6, name: 'Truyện Tranh Anime / Manga Nhật Bản', slug: 'truyen-tranh-anime-manga', desc: 'Những bộ anime/manga lớn nhất: Dragon Ball, One Piece, Conan, Doraemon, Naruto' },
  { id: 7, name: 'Truyện Phép Thuật & Kỳ Ảo (Fantasy)', slug: 'truyen-phep-thuat-ky-ao', desc: 'Thế giới phù thủy Hogwarts, Chúa nhẫn và ma thuật kỳ diệu' },
  { id: 8, name: 'Truyện Thiếu Nhi & Đồng Thoại Tuổi Thơ', slug: 'truyen-thieu-nhi-dong-thoai', desc: 'Truyện thiếu nhi, đồng thoại quê hương và tuổi học trò mộng mơ' },
  { id: 9, name: 'Truyện Trinh Thám & Phá Án Kinh Điển', slug: 'truyen-trinh-tham-pha-an', desc: 'Tiểu thuyết trinh thám đấu trí và suy luận phá án đỉnh cao' },
];

for (const c of categoryUpdates) {
  db.prepare(`
    INSERT INTO categories (id, name, slug, description, created_at, updated_at)
    VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))
    ON CONFLICT(id) DO UPDATE SET 
      name = excluded.name, 
      slug = excluded.slug, 
      description = excluded.description, 
      updated_at = datetime('now')
  `).run(c.id, c.name, c.slug, c.desc);
}
console.log('✅ Đã cập nhật toàn bộ 9 danh mục thành thể loại Truyện!');

// 2. Convert the 9 former textbook/non-fiction books into 100% Manga / Truyen
const booksToTransform = [
  {
    id: 1,
    title: 'Bleach: Sứ Mạng Thần Chết (Tập 1 - Tử Thần và Thiếu Niên)',
    author: 'Tite Kubo',
    category_id: 1,
    isbn: '978-604-2-18801-1',
    publisher: 'NXB Kim Đồng',
    publish_year: 2022,
    sale_price: 35000,
    borrow_copies: 8,
    sale_stock: 45,
    cover_image: '/covers/bleach-1.png',
    description: 'Kurosaki Ichigo - một nam sinh trung học có khả năng nhìn thấy các linh hồn tình cờ gặp Kuchiki Rukia, một Tử Thần (Shinigami) đang chiến đấu với Hollow ác quỷ. Trong tình thế ngàn cân treo sợi tóc, Ichigo tiếp nhận sức mạnh Tử thần để bảo vệ gia đình, bước vào cuộc chiến định mệnh tại Linh Giới Soul Society.'
  },
  {
    id: 2,
    title: 'Slam Dunk: Cao Thủ Bóng Rổ (Tập 1 - Hanamichi Sakuragi)',
    author: 'Takehiko Inoue',
    category_id: 3,
    isbn: '978-604-2-18802-8',
    publisher: 'NXB Kim Đồng',
    publish_year: 2023,
    sale_price: 40000,
    borrow_copies: 8,
    sale_stock: 40,
    cover_image: '/covers/slam-dunk-1.png',
    description: 'Hanamichi Sakuragi - anh chàng tóc đỏ ngổ ngáo từng bị 50 cô gái từ chối, quyết định gia nhập đội bóng rổ trường Trung học Shohoku để gây ấn tượng với cô bạn Haruko Akagi. Dưới sự dẫn dắt của đội trưởng Akagi và đối thủ Rukawa, ngọn lửa đam mê bóng rổ bùng cháy biến cậu thành thiên tài bóng rổ đích thực!'
  },
  {
    id: 3,
    title: 'Hunter x Hunter: Thợ Săn Tí Hon (Tập 1 - Chuyến Đi của Gon)',
    author: 'Yoshihiro Togashi',
    category_id: 1,
    isbn: '978-604-2-18803-5',
    publisher: 'NXB Kim Đồng',
    publish_year: 2022,
    sale_price: 35000,
    borrow_copies: 8,
    sale_stock: 45,
    cover_image: '/covers/hunter-x-hunter-1.png',
    description: 'Cậu bé Gon Freecss 12 tuổi sống tại đảo Cá Voi quyết tâm tham gia kỳ thi tuyển chọn Thợ Săn (Hunter) nguy hiểm bậc nhất để tìm kiếm tung tích người cha Ging Freecss. Trên đường đi, Gon kết bạn cùng Killua, Kurapika và Leorio, bắt đầu cuộc hành trình khám phá thế giới rộng lớn với hệ thống Niệm thuật kỳ diệu.'
  },
  {
    id: 7,
    title: 'Haikyu!!: Chàng Khổng Lồ Tí Hon (Tập 1 - Hinata và Kageyama)',
    author: 'Haruichi Furudate',
    category_id: 3,
    isbn: '978-604-2-18804-2',
    publisher: 'NXB Kim Đồng',
    publish_year: 2023,
    sale_price: 40000,
    borrow_copies: 8,
    sale_stock: 40,
    cover_image: '/covers/haikyu-1.jpg',
    description: 'Shoyo Hinata sở hữu chiều cao khiêm tốn nhưng có sức bật phi thường và niềm say mê mãnh liệt với bóng chuyền. Khi bước chân vào Trường Trung học Karasuno, cậu bất ngờ trở thành đồng đội của "Vua sân đấu" chuyền hai thiên tài Tobio Kageyama. Cặp đôi quái vật bắt đầu vực dậy đội bóng chuyền Quạ Đen Karasuno bay cao trở lại đỉnh vinh quang!'
  },
  {
    id: 8,
    title: 'Tokyo Ghoul: Ngạ Quỷ Tokyo (Tập 1 - Bi Kịch)',
    author: 'Sui Ishida',
    category_id: 4,
    isbn: '978-604-1-18805-9',
    publisher: 'NXB Trẻ',
    publish_year: 2022,
    sale_price: 45000,
    borrow_copies: 7,
    sale_stock: 35,
    cover_image: '/covers/tokyo-ghoul-1.jpg',
    description: 'Thủ đô Tokyo bị đe dọa bởi Ghoul - loài ngạ quỷ ăn thịt người ẩn nấp trong lốt người bình thường. Ken Kaneki - sinh viên đại học ngây thơ bị ghép nội tạng của Ghoul sau tai nạn kinh hoàng và biến thành Bán Ghoul. Giằng xé giữa nhân tính và bản năng quỷ dữ, Kaneki phải tìm cách sinh tồn trong thế giới tàn khốc.'
  },
  {
    id: 9,
    title: 'Học Viện Siêu Anh Hùng: My Hero Academia (Tập 1 - Khởi Đầu)',
    author: 'Kohei Horikoshi',
    category_id: 1,
    isbn: '978-604-2-18806-6',
    publisher: 'NXB Kim Đồng',
    publish_year: 2023,
    sale_price: 40000,
    borrow_copies: 8,
    sale_stock: 40,
    cover_image: '/covers/my-hero-academia-1.png',
    description: 'Trong một thế giới nơi 80% dân số sinh ra với "Kosei" (siêu năng lực), Izuku Midoriya là một trong số ít người vô năng. Dẫu vậy, lòng quả cảm không màng hiểm nguy cứu bạn đã khiến siêu anh hùng số 1 thế giới All Might chọn cậu làm người kế thừa sức mạnh One For All, bước chân vào Học viện UA danh giá!'
  },
  {
    id: 10,
    title: 'Chainsaw Man: Người Cưa (Tập 1 - Chó & Cưa)',
    author: 'Tatsuki Fujimoto',
    category_id: 4,
    isbn: '978-604-1-18807-3',
    publisher: 'NXB Trẻ',
    publish_year: 2023,
    sale_price: 45000,
    borrow_copies: 8,
    sale_stock: 40,
    cover_image: '/covers/chainsaw-man-1.jpg',
    description: 'Denji sống kiếp nghèo hèn gánh nợ ngập đầu cùng chú quỷ cưa nhỏ Pochita, kiếm sống bằng nghề thợ săn quỷ. Sau khi bị phản bội và sát hại dã man, Pochita đã hòa làm một với trái tim Denji, hồi sinh cậu thành Quỷ Cưa Chainsaw Man với lưỡi cưa mọc ra từ cơ thể, gia nhập Đội Diệt Quỷ của Makima bí ẩn.'
  },
  {
    id: 11,
    title: 'Giả Kim Thuật Sư: Fullmetal Alchemist (Tập 1 - Hai Anh Em)',
    author: 'Hiromu Arakawa',
    category_id: 1,
    isbn: '978-604-2-18808-0',
    publisher: 'NXB Kim Đồng',
    publish_year: 2022,
    sale_price: 50000,
    borrow_copies: 8,
    sale_stock: 40,
    cover_image: '/covers/fullmetal-alchemist-1.jpg',
    description: 'Quy luật bất biến của Giả kim thuật: "Trao đổi đồng đẳng". Hai anh em Edward và Alphonse Elric vì muốn hồi sinh người mẹ quá cố đã phạm vào điều cấm kỵ của Thuật Chuyển Hóa Người, khiến Ed mất một cánh tay và một chân, còn Al bị tước đoạt toàn bộ thể xác. Hai anh em lên đường tìm kiếm Hòn Đá Phù Thủy để khôi phục lại cơ thể.'
  },
  {
    id: 12,
    title: 'Dế Mèn Phiêu Lưu Ký (Ấn Bản Màu Minh Họa Đặc Biệt)',
    author: 'Tô Hoài',
    category_id: 8,
    isbn: '978-604-2-18809-7',
    publisher: 'NXB Kim Đồng',
    publish_year: 2023,
    sale_price: 65000,
    borrow_copies: 8,
    sale_stock: 40,
    cover_image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80',
    description: 'Tác phẩm văn học thiếu nhi kinh điển nhất Việt Nam của nhà văn Tô Hoài. Chú Dế Mèn kiêu căng xốc nổi sau bài học đau lòng về cái chết của Dế Choắt đã trưởng thành, quyết chí lên đường phiêu lưu kết nghĩa anh em cùng Dế Trũi, vượt qua bao gian nan hiểm trở để truyền đi thông điệp muôn loài hòa thuận, bình đẳng và tự do.'
  }
];

for (const b of booksToTransform) {
  db.prepare(`
    UPDATE books
    SET title = ?, author = ?, category_id = ?, isbn = ?, publisher = ?, publish_year = ?,
        sale_price = ?, cover_image = ?, description = ?, is_borrowable = 1, is_salable = 1,
        created_by = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    b.title, b.author, b.category_id, b.isbn, b.publisher, b.publish_year,
    b.sale_price, b.cover_image, b.description, creatorId, b.id
  );

  // Refresh copies & inventory
  db.prepare('DELETE FROM book_copies WHERE book_id = ?').run(b.id);
  db.prepare('DELETE FROM book_inventories WHERE book_id = ?').run(b.id);

  for (let c = 1; c <= b.borrow_copies; c++) {
    const barcode = `BC-${b.id}-${String(c).padStart(3, '0')}`;
    db.prepare(`
      INSERT OR REPLACE INTO book_copies (book_id, barcode, condition, status, created_at, updated_at)
      VALUES (?, ?, 'new', 'available', datetime('now'), datetime('now'))
    `).run(b.id, barcode);
  }

  db.prepare(`
    INSERT INTO book_inventories (book_id, stock_quantity, reserved_quantity, created_at, updated_at)
    VALUES (?, ?, 0, datetime('now'), datetime('now'))
  `).run(b.id, b.sale_stock);

  console.log(`Converted Book ID ${b.id} -> ${b.title}`);
}

// 3. Make sure all books have created_by = 2
db.prepare('UPDATE books SET created_by = ? WHERE created_by IS NULL OR created_by != ?').run(creatorId, creatorId);

console.log('\n🎉 THÀNH CÔNG: 100% SÁCH TRONG THƯ VIỆN ĐÃ ĐƯỢC CHUYỂN THÀNH TRUYỆN!');
const allBooks = db.prepare('SELECT id, title, category_id, cover_image FROM books ORDER BY id ASC').all();
console.table(allBooks.map(b => ({ id: b.id, title: b.title.slice(0, 35), cat: b.category_id, cover: b.cover_image })));
