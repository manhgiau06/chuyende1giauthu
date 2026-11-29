const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const dbPath = path.resolve(__dirname, '../frontend-next/database.sqlite');
console.log('Connecting to SQLite database:', dbPath);
const db = new DatabaseSync(dbPath);

const animeBooks = [
  {
    title: '7 Viên Ngọc Rồng: Dragon Ball (Tập 1 - Son Goku và Những Người Bạn)',
    author: 'Akira Toriyama',
    category_id: 6,
    isbn: '978-604-2-11101-1',
    publisher: 'NXB Kim Đồng',
    publish_year: 2022,
    sale_price: 35000,
    borrow_copies: 10,
    sale_stock: 50,
    cover_image: '/covers/dragon-ball-1.png',
    description: 'Tập mở đầu của siêu phẩm manga huyền thoại thế giới do Akira Toriyama sáng tác. Cậu bé Son Goku có đuôi khỉ sống một mình trên núi sâu tình cờ gặp gỡ Bulma - cô gái thành phố đang trên hành trình tìm kiếm 7 Viên Ngọc Rồng để triệu hồi Rồng Thần ban điều ước. Cuộc phiêu lưu kỳ thú và hài hước chính thức bắt đầu!'
  },
  {
    title: 'One Piece: Đại Hải Tặc Mũ Rơm (Tập 1 - Romance Dawn: Bình Minh Phiêu Lưu)',
    author: 'Eiichiro Oda',
    category_id: 6,
    isbn: '978-604-2-28301-8',
    publisher: 'NXB Kim Đồng',
    publish_year: 2023,
    sale_price: 35000,
    borrow_copies: 10,
    sale_stock: 50,
    cover_image: '/covers/one-piece-1.jpg',
    description: 'Khởi đầu huyền thoại của bộ manga bán chạy nhất lịch sử thế giới! Monkey D. Luffy - cậu bé vô tình ăn phải Trái Ác Quỷ Gomu Gomu no Mi biến cơ thể thành người cao su. Mang theo chiếc mũ rơm do Tứ hoàng Shanks trao tặng, Luffy giương buồm ra khơi với ước mơ tìm kiếm kho báu vĩ đại One Piece và trở thành Vua Hải Tặc!'
  },
  {
    title: 'Thám Tử Lừng Danh Conan (Tập 1 - Thám Tử Teeny)',
    author: 'Gosho Aoyama',
    category_id: 6,
    isbn: '978-604-2-28201-1',
    publisher: 'NXB Kim Đồng',
    publish_year: 2023,
    sale_price: 35000,
    borrow_copies: 8,
    sale_stock: 45,
    cover_image: '/covers/conan-1.png',
    description: 'Tập đầu tiên mở màn cho hành trình phá án của thám tử trung học lừng danh Kudo Shinichi. Trong một lần theo dõi vụ tống tiền bí ẩn ở công viên Tropical Land, Shinichi bị Tổ chức Áo đen phục kích và ép uống loại thuốc độc APTX-4869 khiến cơ thể teo nhỏ thành học sinh lớp 1. Với thân phận mới Edogawa Conan, cậu âm thầm phá giải các vụ trọng án hóc búa!'
  },
  {
    title: 'Doraemon: Chú Mèo Máy Đến Từ Tương Lai (Tập 1)',
    author: 'Fujiko F. Fujio',
    category_id: 6,
    isbn: '978-604-2-28101-4',
    publisher: 'NXB Kim Đồng',
    publish_year: 2023,
    sale_price: 30000,
    borrow_copies: 10,
    sale_stock: 60,
    cover_image: '/covers/doraemon-1.jpg',
    description: 'Tập truyện đầu tiên chú mèo máy Doraemon chui lên từ ngăn kéo bàn học của cậu bé Nobita hậu đậu. Mang theo cỗ máy thời gian và chiếc túi thần kỳ chứa đầy bảo bối khoa học viễn tưởng từ thế kỷ 22 (Chong chóng tre, Cánh cửa thần kỳ, Bánh mì trí nhớ...), Doraemon trở thành người bạn tri kỷ không thể thay thế trong tuổi thơ của mọi thế hệ.'
  },
  {
    title: 'Naruto: Huyền Thoại Làng Lá (Tập 1 - Uzumaki Naruto)',
    author: 'Masashi Kishimoto',
    category_id: 6,
    isbn: '978-604-2-12202-2',
    publisher: 'NXB Kim Đồng',
    publish_year: 2022,
    sale_price: 35000,
    borrow_copies: 8,
    sale_stock: 40,
    cover_image: '/covers/naruto-1.jpg',
    description: 'Tập mở màn đầy cảm xúc về Uzumaki Naruto - cậu bé mồ côi mang trong mình phong ấn Cửu Vĩ Hồ Ly bị dân làng Konoha xa lánh. Vượt qua nỗi cô đơn và định kiến, Naruto không ngừng nỗ lực, kết bạn cùng Sasuke, Sakura dưới sự dẫn dắt của thầy Kakashi, kiên định trên con đường Ninja (Nhẫn đạo) để trở thành Hokage vĩ đại nhất!'
  },
  {
    title: 'Thanh Gươm Diệt Quỷ: Kimetsu no Yaiba (Tập 1 - Tàn Khốc)',
    author: 'Koyoharu Gotouge',
    category_id: 6,
    isbn: '978-604-2-13303-3',
    publisher: 'NXB Kim Đồng',
    publish_year: 2023,
    sale_price: 40000,
    borrow_copies: 8,
    sale_stock: 40,
    cover_image: '/covers/demon-slayer-1.jpg',
    description: 'Hiện tượng anime/manga toàn cầu thời kỳ Taisho. Gia đình Tanjiro Kamado bị Chúa quỷ Kibutsuji Muzan tàn sát, người em gái Nezuko bị biến thành quỷ dữ nhưng vẫn giữ được chút nhân tính. Tanjiro quyết định gia nhập Sát Quỷ Đội, cầm thanh kiếm Nhật Luân Đao bước vào cuộc chiến sinh tử để chữa trị cho em gái và tiêu diệt loài quỷ khát máu.'
  },
  {
    title: 'Đại Chiến Titan: Attack on Titan (Tập 1 - Gửi Bạn 2000 Năm Sau)',
    author: 'Hajime Isayama',
    category_id: 6,
    isbn: '978-604-1-14404-4',
    publisher: 'NXB Trẻ',
    publish_year: 2022,
    sale_price: 45000,
    borrow_copies: 7,
    sale_stock: 35,
    cover_image: '/covers/attack-on-titan-1.jpg',
    description: 'Thế giới nơi loài người phải sống sau ba bức tường thành khổng lồ để trốn chạy loài Titan ăn thịt người. Ngày nọ, Titan Đại Hình và Titan Thiết Giáp phá vỡ cổng thành Maria, cướp đi sinh mạng người mẹ của cậu bé Eren Yeager. Eren cùng Mikasa và Armin thề gia nhập Trinh Sát Đoàn để tiêu diệt tận gốc mọi Titan và giành lại tự do.'
  },
  {
    title: 'Death Note: Cuốn Sổ Thiên Mệnh (Tập 1 - Chán Chường)',
    author: 'Tsugumi Ohba & Takeshi Obata',
    category_id: 6,
    isbn: '978-604-1-15505-5',
    publisher: 'NXB Trẻ',
    publish_year: 2021,
    sale_price: 45000,
    borrow_copies: 6,
    sale_stock: 30,
    cover_image: '/covers/death-note-1.jpg',
    description: 'Tuyệt phẩm trinh thám đấu trí kinh điển. Yagami Raito - học sinh trung học thiên tài nhặt được cuốn sổ tử thần của Tử thần Ryuk: người bị ghi tên vào sổ sẽ chết. Raito quyết định dùng cuốn sổ để thanh lọc thế giới dưới danh xưng Kira, khởi đầu cho cuộc đọ sức trí tuệ đỉnh cao nghẹt thở với vị thám tử lập dị thiên tài L.'
  },
  {
    title: 'Spy x Family: Gia Đình Điệp Viên (Tập 1 - Sứ Mệnh Strix)',
    author: 'Tatsuya Endo',
    category_id: 6,
    isbn: '978-604-2-16606-6',
    publisher: 'NXB Kim Đồng',
    publish_year: 2023,
    sale_price: 40000,
    borrow_copies: 8,
    sale_stock: 40,
    cover_image: '/covers/spy-family-1.jpg',
    description: 'Bộ truyện manga hài hước ấm áp gây sốt toàn thế giới. Chàng điệp viên siêu hạng Twilight phải tạo dựng một gia đình giả để tiếp cận mục tiêu chính trị. Điều anh không ngờ là cô vợ Yor Briar lại là sát thủ máu lạnh, còn cô con gái nuôi Anya là nhà ngoại cảm có khả năng đọc suy nghĩ của người khác! Ba con người với ba thân phận bí mật cùng chung sống dưới một mái nhà.'
  },
  {
    title: 'Chú Thuật Hồi Chiến: Jujutsu Kaisen (Tập 1 - Ryomen Sukuna)',
    author: 'Gege Akutami',
    category_id: 6,
    isbn: '978-604-2-17707-7',
    publisher: 'NXB Kim Đồng',
    publish_year: 2023,
    sale_price: 40000,
    borrow_copies: 8,
    sale_stock: 40,
    cover_image: '/covers/jujutsu-kaisen-1.jpg',
    description: 'Học sinh trung học Yuji Itadori sở hữu thể chất phi thường tình cờ nuốt phải ngón tay bị nguyền rủa của Vua Chú Thuật Ryomen Sukuna để cứu bạn bè. Dưới sự bảo hộ của thầy Gojo Satoru, Yuji chuyển đến Trường Chuyên Chú Thuật Tokyo, bước vào thế giới trừ tà khốc liệt để tìm kiếm các ngón tay còn lại trước khi đối mặt án tử hình.'
  },
  {
    title: 'Harry Potter và Hòn Đá Phù Thủy (Tập 1)',
    author: 'J.K. Rowling',
    category_id: 7,
    isbn: '978-604-1-20512-3',
    publisher: 'NXB Trẻ',
    publish_year: 2022,
    sale_price: 135000,
    borrow_copies: 5,
    sale_stock: 25,
    cover_image: '/covers/harry-potter-1.jpg',
    description: 'Tập mở đầu kinh điển đưa độc giả bước vào Thế giới Phù thủy diệu kỳ cùng cậu bé Harry Potter. Từ căn phòng dưới chân cầu thang nhà Dursley đến Ngôi trường Phù thủy và Pháp sư Hogwarts, Harry khám phá ra thân thế thực sự của mình cùng bí mật bảo vệ Hòn đá Phù thủy trước sự trỗi dậy của Chúa tể Hắc ám Voldemort.'
  },
  {
    title: 'Harry Potter và Phòng Chứa Bí Mật (Tập 2)',
    author: 'J.K. Rowling',
    category_id: 7,
    isbn: '978-604-1-20513-0',
    publisher: 'NXB Trẻ',
    publish_year: 2022,
    sale_price: 145000,
    borrow_copies: 4,
    sale_stock: 20,
    cover_image: '/covers/harry-potter-2.jpg',
    description: 'Năm học thứ hai tại Hogwarts đầy rẫy hiểm nguy với những lời cảnh báo rùng rợn viết bằng máu trên tường: "Phòng chứa Bí mật đã mở ra". Những học sinh gốc Muggle lần lượt bị hóa đá bí ẩn. Harry, Ron và Hermione phải dấn thân tìm ra sự thật về Người thừa kế Slytherin và con quái vật tử thần trong truyền thuyết ngàn năm.'
  },
  {
    title: 'Harry Potter và Tên Tù Nhân Ngục Azkaban (Tập 3)',
    author: 'J.K. Rowling',
    category_id: 7,
    isbn: '978-604-1-20514-7',
    publisher: 'NXB Trẻ',
    publish_year: 2022,
    sale_price: 165000,
    borrow_copies: 4,
    sale_stock: 18,
    cover_image: '/covers/harry-potter-3.jpg',
    description: 'Sirius Black - tên tù nhân nguy hiểm khét tiếng đã vượt ngục Azkaban với mục tiêu duy nhất là săn lùng Harry Potter. Giám ngục Azkaban lượn lờ quanh lâu đài gieo rắc nỗi sợ hãi tột cùng. Một năm học nghẹt thở với Bản đồ Đạo tặc, Thần hộ mệnh Patronus và sự thật chấn động về cái chết của cha mẹ Harry.'
  },
  {
    title: 'Hoàng Tử Bé (Le Petit Prince - Bản Dịch Mới Đầy Đủ Tranh Màu)',
    author: 'Antoine de Saint-Exupéry',
    category_id: 8,
    isbn: '978-604-2-20150-0',
    publisher: 'NXB Kim Đồng',
    publish_year: 2021,
    sale_price: 85000,
    borrow_copies: 5,
    sale_stock: 30,
    cover_image: '/covers/hoang-tu-be.jpg',
    description: 'Kiệt tác văn học thiếu nhi và triết lý sống được dịch ra nhiều thứ tiếng nhất hành tinh. Chuyến du hành xuyên các hành tinh của chàng hoàng tử bé tóc vàng và bài học sâu sắc về hoa hồng, con cáo và tình yêu thương: "Người ta chỉ có thể nhìn thấy rõ ràng bằng trái tim; điều cốt lõi thì vô hình trong mắt trần".'
  }
];

const creatorId = 2; // thuthu@thuvien.vn

for (const b of animeBooks) {
  // Check by isbn or title match
  const existing = db.prepare('SELECT id FROM books WHERE isbn = ? OR title LIKE ?').get(b.isbn, `%${b.title.slice(0, 15)}%`);

  let bookId;
  if (existing) {
    bookId = existing.id;
    db.prepare(`
      UPDATE books 
      SET title = ?, author = ?, category_id = ?, publisher = ?, publish_year = ?, sale_price = ?, 
          cover_image = ?, description = ?, is_borrowable = 1, is_salable = 1, created_by = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(
      b.title, b.author, b.category_id, b.publisher, b.publish_year, b.sale_price,
      b.cover_image, b.description, creatorId, existing.id
    );
    console.log(`Updated book ID ${existing.id}: ${b.title} -> Cover: ${b.cover_image}`);
  } else {
    const insertRes = db.prepare(`
      INSERT INTO books (title, author, category_id, isbn, publisher, publish_year, description, cover_image, is_borrowable, is_salable, sale_price, created_by, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?, datetime('now'), datetime('now'))
    `).run(
      b.title, b.author, b.category_id, b.isbn, b.publisher, b.publish_year,
      b.description, b.cover_image, b.sale_price, creatorId
    );
    bookId = Number(insertRes.lastInsertRowid);
    console.log(`Added new anime book ID ${bookId}: ${b.title} -> Cover: ${b.cover_image}`);
  }

  // Refresh copies & inventory
  db.prepare('DELETE FROM book_copies WHERE book_id = ?').run(bookId);
  db.prepare('DELETE FROM book_inventories WHERE book_id = ?').run(bookId);

  for (let c = 1; c <= b.borrow_copies; c++) {
    const barcode = `BC-${bookId}-${String(c).padStart(3, '0')}`;
    db.prepare(`
      INSERT OR REPLACE INTO book_copies (book_id, barcode, condition, status, created_at, updated_at)
      VALUES (?, ?, 'new', 'available', datetime('now'), datetime('now'))
    `).run(bookId, barcode);
  }

  db.prepare(`
    INSERT INTO book_inventories (book_id, stock_quantity, reserved_quantity, created_at, updated_at)
    VALUES (?, ?, 0, datetime('now'), datetime('now'))
  `).run(bookId, b.sale_stock);
}

console.log('\n🎉 ĐÃ CẬP NHẬT ẢNH BÌA GỐC CHUẨN ANIME / MANGA CHO CÁC BỘ TRUYỆN LỚN!');
