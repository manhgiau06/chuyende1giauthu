const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const dbPath = path.resolve(__dirname, '../frontend-next/database.sqlite');
console.log('Connecting to SQLite database:', dbPath);
const db = new DatabaseSync(dbPath);

// 1. Add created_by column if not exists
try {
  db.exec('ALTER TABLE books ADD COLUMN created_by INTEGER DEFAULT 2;');
  console.log('Added created_by column to books table.');
} catch (e) {
  // Column already exists
}

// 2. Clean up dummy 'xxx', 'xxxx', 'rr' books if any
const dummyBooks = db.prepare("SELECT id FROM books WHERE title LIKE '%xxx%' OR title = 'rr'").all();
if (dummyBooks.length > 0) {
  const dummyIds = dummyBooks.map(b => b.id);
  console.log('Cleaning up dummy test books:', dummyIds);
  for (const id of dummyIds) {
    db.prepare('DELETE FROM book_copies WHERE book_id = ?').run(id);
    db.prepare('DELETE FROM book_inventories WHERE book_id = ?').run(id);
    db.prepare('DELETE FROM books WHERE id = ?').run(id);
  }
}

// 3. Update or add categories for stories
db.prepare("UPDATE categories SET name = 'Truyện Tranh & Manga', slug = 'truyen-tranh-manga', description = 'Truyện tranh Nhật Bản, Manga, Comic nổi tiếng thế giới' WHERE id = 6").run();

// Add category 7: Truyện Giả Tưởng, category 8: Truyện Thiếu Nhi, category 9: Truyện Trinh Thám
const insertCategory = db.prepare(`
  INSERT OR IGNORE INTO categories (id, name, slug, description, created_at, updated_at)
  VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))
`);
insertCategory.run(7, 'Truyện Giả Tưởng & Kỳ Ảo', 'truyen-gia-tuong', 'Tiểu thuyết giả tưởng, phiêu lưu kỳ ảo và phép thuật');
insertCategory.run(8, 'Truyện Thiếu Nhi & Tuổi Mới Lớn', 'truyen-thieu-nhi', 'Truyện thiếu nhi, đồng thoại và ký ức tuổi học trò');
insertCategory.run(9, 'Truyện Trinh Thám & Bí Ẩn', 'truyen-trinh-tham', 'Tiểu thuyết trinh thám, suy luận và phá án kinh điển');

console.log('Categories updated successfully.');

// 4. List of 20 Real Famous Stories & Novels
const realBooks = [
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
    cover_image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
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
    cover_image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80',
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
    cover_image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80',
    description: 'Sirius Black - tên tù nhân nguy hiểm khét tiếng đã vượt ngục Azkaban với mục tiêu duy nhất là săn lùng Harry Potter. Giám ngục Azkaban lượn lờ quanh lâu đài gieo rắc nỗi sợ hãi tột cùng. Một năm học nghẹt thở với Bản đồ Đạo tặc, Thần hộ mệnh Patronus và sự thật chấn động về cái chết của cha mẹ Harry.'
  },
  {
    title: 'Doraemon: Tuyển Tập Truyện Tranh Màu Đặc Biệt',
    author: 'Fujiko F. Fujio',
    category_id: 6,
    isbn: '978-604-2-28101-4',
    publisher: 'NXB Kim Đồng',
    publish_year: 2023,
    sale_price: 65000,
    borrow_copies: 8,
    sale_stock: 50,
    cover_image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80',
    description: 'Bộ truyện tranh bất hủ gắn liền với tuổi thơ của hàng triệu thế hệ độc giả. Chú mèo máy thông minh Doraemon đến từ thế kỷ 22 với chiếc túi thần kỳ mang theo vô vàn bảo bối kỳ diệu, cùng cậu bạn Nobita hậu đậu, Shizuka dịu dàng, Suneo mỏ nhọn và Gian béo trải qua những chuyến phiêu lưu dở khóc dở cười nhưng chan chứa tình bạn.'
  },
  {
    title: 'Thám Tử Lừng Danh Conan (Tập 100 - Ấn Bản Kỷ Niệm)',
    author: 'Gosho Aoyama',
    category_id: 6,
    isbn: '978-604-2-28202-8',
    publisher: 'NXB Kim Đồng',
    publish_year: 2023,
    sale_price: 50000,
    borrow_copies: 6,
    sale_stock: 40,
    cover_image: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&w=600&q=80',
    description: 'Cột mốc tập 100 lịch sử của bộ truyện tranh trinh thám đình đám nhất mọi thời đại. Cuộc chạm trán nghẹt thở giữa Kudo Shinichi trong hình hài cậu bé Edogawa Conan và Tổ chức Áo đen bí ẩn bước vào giai đoạn quyết định với những đầu mối quan trọng về ông trùm Renya Karasuma và đặc vụ FBI Akai Shuichi.'
  },
  {
    title: 'One Piece: Đại Hải Tặc Mũ Rơm (Tập 100 - Khúc Khải Hoàn Wano)',
    author: 'Eiichiro Oda',
    category_id: 6,
    isbn: '978-604-2-28303-2',
    publisher: 'NXB Kim Đồng',
    publish_year: 2023,
    sale_price: 50000,
    borrow_copies: 6,
    sale_stock: 35,
    cover_image: 'https://images.unsplash.com/photo-1618365908648-e71bd5716cba?auto=format&fit=crop&w=600&q=80',
    description: 'Hành trình chinh phục Đại Hải Trình của Monkey D. Luffy và băng Mũ Rơm chạm tới cao trào nghẹt thở tại đất nước Wano. Cuộc đại chiến trên nóc đảo Quỷ Onigashima giữa thế hệ hải tặc mới và hai Tứ Hoàng hùng mạnh nhất Kaido cùng Big Mom nhằm khai mở thời đại mới cho toàn thế giới.'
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
    cover_image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80',
    description: 'Kiệt tác văn học thiếu nhi và triết lý sống được dịch ra nhiều thứ tiếng nhất hành tinh. Chuyến du hành xuyên các hành tinh của chàng hoàng tử bé tóc vàng và bài học sâu sắc về hoa hồng, con cáo và tình yêu thương: "Người ta chỉ có thể nhìn thấy rõ ràng bằng trái tim; điều cốt lõi thì vô hình trong mắt trần".'
  },
  {
    title: 'Cây Cam Ngọt Của Tôi',
    author: 'José Mauro de Vasconcelos',
    category_id: 2,
    isbn: '978-604-989-123-5',
    publisher: 'Nhã Nam - NXB Hội Nhà Văn',
    publish_year: 2020,
    sale_price: 108000,
    borrow_copies: 6,
    sale_stock: 45,
    cover_image: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=600&q=80',
    description: 'Cuốn tiểu thuyết tự truyện cảm động của nhà văn Brazil làm thổn thức hàng triệu con tim độc giả. Cậu bé Zezé 5 tuổi thông minh, giàu trí tưởng tượng nhưng thiếu thốn tình thương đã tìm thấy người bạn tri kỷ là cây cam ngọt sau vườn và ông bác Bồ Đào Nha tốt bụng, dạy cho cậu hiểu nỗi đau và vẻ đẹp của sự tha thứ.'
  },
  {
    title: 'Tôi Thấy Hoa Vàng Trên Cỏ Xanh',
    author: 'Nguyễn Nhật Ánh',
    category_id: 8,
    isbn: '978-604-1-18234-9',
    publisher: 'NXB Trẻ',
    publish_year: 2021,
    sale_price: 125000,
    borrow_copies: 7,
    sale_stock: 35,
    cover_image: 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&w=600&q=80',
    description: 'Tác phẩm đưa người đọc trở về bầu trời tuổi thơ êm đềm ở một làng quê nghèo miền Trung. Những câu chuyện hồn nhiên của hai anh em Thiều và Tường, mối tình đầu ngây ngô với cô bé Mận, cùng những rung động tinh khôi, sự đố kỵ trẻ con và tình thương gia đình sâu sắc lắng đọng.'
  },
  {
    title: 'Cho Tôi Xin Một Vé Đi Tuổi Thơ',
    author: 'Nguyễn Nhật Ánh',
    category_id: 8,
    isbn: '978-604-1-19876-0',
    publisher: 'NXB Trẻ',
    publish_year: 2022,
    sale_price: 110000,
    borrow_copies: 5,
    sale_stock: 30,
    cover_image: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=600&q=80',
    description: 'Tác phẩm đoạt Giải thưởng Văn học ASEAN năm 2010. Cuốn sách không chỉ viết cho trẻ em mà dành tặng cho tất cả những người lớn từng là trẻ con. Cùng bốn đứa trẻ Cu Mùi, Tủn, Tí Sún và Hải Cò lật ngược các quy tắc khô khan của thế giới người lớn bằng cái nhìn nghịch ngợm, hồn hậu và đầy ắp nụ cười.'
  },
  {
    title: 'Tuổi Thơ Dữ Dội (Trọn bộ 2 tập)',
    author: 'Phùng Quán',
    category_id: 2,
    isbn: '978-604-989-456-4',
    publisher: 'NXB Văn Học',
    publish_year: 2020,
    sale_price: 185000,
    borrow_copies: 5,
    sale_stock: 25,
    cover_image: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80',
    description: 'Bản trường ca bi tráng về Đội thiếu niên trinh sát Trung đoàn Trần Cao Vân trong cuộc kháng chiến vệ quốc tại mặt trận Thừa Thiên Huế. Những chú bé Lượm, Mừng, Vịnh sưa, Quỳnh sơn ca... với lòng quả cảm phi thường, sự hy sinh anh dũng và tình yêu Tổ quốc thiêng liêng mãi là tượng đài bất tử trong lòng người đọc.'
  },
  {
    title: 'Không Gia Đình (Sans Famille - Bản Dịch Chuẩn Đầy Đủ)',
    author: 'Hector Malot',
    category_id: 8,
    isbn: '978-604-990-789-0',
    publisher: 'NXB Văn Học',
    publish_year: 2021,
    sale_price: 140000,
    borrow_copies: 4,
    sale_stock: 25,
    cover_image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    description: 'Hành trình lưu lạc đầy thử thách nhưng ngời sáng nhân cách của cậu bé mồ côi Remi cùng gánh xiếc rong của cụ Vitalis nhân từ, chú khỉ Joli-Coeur và bầy chó thông minh Capi. Cuốn tiểu thuyết ca ngợi lòng tự trọng, ý chí vươn lên trước nghịch cảnh và tình nghĩa đồng loại bao la.'
  },
  {
    title: 'Sherlock Holmes: Toàn Tập Các Vụ Kỳ Án Kinh Điển',
    author: 'Arthur Conan Doyle',
    category_id: 9,
    isbn: '978-604-991-234-8',
    publisher: 'NXB Văn Học',
    publish_year: 2022,
    sale_price: 195000,
    borrow_copies: 6,
    sale_stock: 30,
    cover_image: 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&w=600&q=80',
    description: 'Tuyển tập những vụ án ly kỳ và xuất sắc nhất của vị thám tử đại tài phố Baker Sherlock Holmes cùng người bạn đồng hành Bác sĩ John H. Watson. Phương pháp suy luận diễn dịch sắc bén, óc quan sát thiên tài và những cuộc đấu trí nghẹt thở với Giáo sư tội phạm James Moriarty.'
  },
  {
    title: 'Án Mạng Trên Chuyến Tàu Tốc Hành Phương Đông',
    author: 'Agatha Christie',
    category_id: 9,
    isbn: '978-604-1-17654-6',
    publisher: 'NXB Trẻ',
    publish_year: 2021,
    sale_price: 120000,
    borrow_copies: 5,
    sale_stock: 25,
    cover_image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80',
    description: 'Đỉnh cao của nữ hoàng trinh thám Agatha Christie. Giữa đêm bão tuyết phong tỏa tuyến đường ray qua Nam Tư, nhà tài phiệt người Mỹ bị sát hại dã man trong toa xe kín. Vị thám tử người Bỉ Hercule Poirot phải phá giải một bài toán hóc búa khi tất cả hành khách trên tàu đều có chứng cứ ngoại phạm hoàn hảo nhưng lại mang trong mình động cơ đáng ngờ.'
  },
  {
    title: 'Chúa Tể Những Chiếc Nhẫn: Đoàn Hộ Nhẫn (Tập 1)',
    author: 'J.R.R. Tolkien',
    category_id: 7,
    isbn: '978-604-992-345-1',
    publisher: 'Nhã Nam - NXB Hội Nhà Văn',
    publish_year: 2022,
    sale_price: 175000,
    borrow_copies: 5,
    sale_stock: 22,
    cover_image: 'https://images.unsplash.com/photo-1474932430478-367dbb6832c1?auto=format&fit=crop&w=600&q=80',
    description: 'Tập đầu tiên mở màn cho bộ trường thiên sử thi kỳ vĩ bậc nhất thế giới giả tưởng Trung Địa. Frodo Baggins - một người Hobbit bé nhỏ gánh vác sứ mệnh tiêu hủy Chiếc Nhẫn Chúa quyền năng tại ngọn núi Lửa Doom để cứu rỗi các chủng tộc khỏi bóng tối vĩnh hằng của Chúa tể Sauron.'
  },
  {
    title: 'Bố Già (The Godfather - Ấn Bản Bìa Cứng Đặc Biệt)',
    author: 'Mario Puzo',
    category_id: 2,
    isbn: '978-604-993-456-7',
    publisher: 'NXB Văn Học',
    publish_year: 2020,
    sale_price: 190000,
    borrow_copies: 5,
    sale_stock: 28,
    cover_image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    description: 'Bản cáo trạng xã hội nước Mỹ và bức tranh đồ sộ về gia tộc Mafia Corleone lừng lẫy tại New York. Don Vito Corleone - biểu tượng quyền lực ngầm và đứa con trai Michael Corleone bị cuốn vào guồng quay khốc liệt của lòng trung thành, danh dự gia đình, quyền lực và sự trả thù đẫm máu.'
  },
  {
    title: 'Tiếng Chim Hót Trong Bụi Mận Gai (The Thorn Birds)',
    author: 'Colleen McCullough',
    category_id: 2,
    isbn: '978-604-994-567-3',
    publisher: 'NXB Văn Học',
    publish_year: 2021,
    sale_price: 165000,
    borrow_copies: 4,
    sale_stock: 20,
    cover_image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80',
    description: 'Bản tình ca bất hủ về số phận ba thế hệ của gia tộc Cleary định cư tại trang trại Drogheda, nước Úc. Tình yêu mãnh liệt nhưng đẫm nước mắt giữa cô gái kiên cường Meggie và Cha xứ Ralph de Bricassart - như loài chim mộng mơ chỉ hót một lần trong đời với chiếc gai nhọn đâm xuyên qua lồng ngực.'
  },
  {
    title: 'Gió Đầu Mùa (Tuyển Tập Truyện Ngắn Thạch Lam)',
    author: 'Thạch Lam',
    category_id: 2,
    isbn: '978-604-995-678-9',
    publisher: 'NXB Văn Học',
    publish_year: 2021,
    sale_price: 85000,
    borrow_copies: 6,
    sale_stock: 35,
    cover_image: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&q=80',
    description: 'Ngòi bút tinh tế, nhẹ nhàng mà giàu lòng trắc ẩn của cây bút xuất sắc nhóm Tự Lực Văn Đoàn. Những mẩu chuyện đời thường thấm đượm tình người nghèo ấm áp như chiếc áo bông ấm tặng bạn nghèo trong "Gió đầu mùa", bát cháo hành ấm áp của Thị Nở, hay chuyến tàu đêm đi qua phố huyện nghèo trong "Hai đứa trẻ".'
  },
  {
    title: 'Thần Thoại Hy Lạp (Tuyển Tập Trọn Bộ Minh Họa Cổ Điển)',
    author: 'Nguyễn Văn Khỏa biên soạn',
    category_id: 5,
    isbn: '978-604-996-789-5',
    publisher: 'NXB Văn Học',
    publish_year: 2022,
    sale_price: 180000,
    borrow_copies: 5,
    sale_stock: 24,
    cover_image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80',
    description: 'Kho tàng truyện thần thoại đồ sộ định hình nền văn minh phương Tây. Cuộc chiến giữa các vị thần trên đỉnh Olympus do thần Zeus trị vì, những chiến công kỳ vĩ của dũng sĩ Hercules, cuộc chiến thành Troy bi tráng và cuộc phiêu lưu vượt ngàn trùng hải trình của người anh hùng Odysseus.'
  },
  {
    title: 'Cô Gái Đến Từ Hôm Qua',
    author: 'Nguyễn Nhật Ánh',
    category_id: 8,
    isbn: '978-604-1-18910-2',
    publisher: 'NXB Trẻ',
    publish_year: 2021,
    sale_price: 105000,
    borrow_copies: 6,
    sale_stock: 30,
    cover_image: 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&w=600&q=80',
    description: 'Câu chuyện tình yêu tuổi học trò ngọt ngào và hóm hỉnh. Đan xen giữa ký ức thời thơ ấu của cậu bé Thư với cô bạn Tiểu Li thuở nào và hiện tại dở khóc dở cười khi chàng thiếu niên Thư tìm cách theo đuổi nàng nữ sinh kiêu kỳ Việt An. Một tác phẩm lãng mạn đong đầy hoài niệm áo trắng sân trường.'
  }
];

const thuthuUser = db.prepare("SELECT id, name, email FROM users WHERE email = 'thuthu@thuvien.vn'").get();
const creatorId = thuthuUser ? thuthuUser.id : 2;
console.log('Using creator ID:', creatorId, 'for thuthu@thuvien.vn');

let addedCount = 0;
let updatedCount = 0;

for (const b of realBooks) {
  // Check if book with this isbn already exists
  const existing = db.prepare('SELECT id FROM books WHERE isbn = ?').get(b.isbn);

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
    updatedCount++;
    console.log(`Updated book ID ${existing.id}: ${b.title}`);
  } else {
    const insertRes = db.prepare(`
      INSERT INTO books (title, author, category_id, isbn, publisher, publish_year, description, cover_image, is_borrowable, is_salable, sale_price, created_by, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?, datetime('now'), datetime('now'))
    `).run(
      b.title, b.author, b.category_id, b.isbn, b.publisher, b.publish_year,
      b.description, b.cover_image, b.sale_price, creatorId
    );

    bookId = Number(insertRes.lastInsertRowid);
    addedCount++;
    console.log(`Added new book ID ${bookId}: ${b.title}`);
  }

  // Ensure fresh copies and inventory without unique barcode collisions
  db.prepare('DELETE FROM book_copies WHERE book_id = ?').run(bookId);
  db.prepare('DELETE FROM book_inventories WHERE book_id = ?').run(bookId);

  // Add book copies for borrowing
  for (let c = 1; c <= b.borrow_copies; c++) {
    const barcode = `BC-${bookId}-${String(c).padStart(3, '0')}`;
    db.prepare(`
      INSERT OR REPLACE INTO book_copies (book_id, barcode, condition, status, created_at, updated_at)
      VALUES (?, ?, 'new', 'available', datetime('now'), datetime('now'))
    `).run(bookId, barcode);
  }

  // Add book inventory for purchasing
  db.prepare(`
    INSERT INTO book_inventories (book_id, stock_quantity, reserved_quantity, created_at, updated_at)
    VALUES (?, ?, 0, datetime('now'), datetime('now'))
  `).run(bookId, b.sale_stock);
}

console.log(`\n🎉 HOÀN THÀNH: Đã thêm ${addedCount} sách mới, cập nhật ${updatedCount} sách do thuthu@thuvien.vn tạo.`);

const totalBooks = db.prepare('SELECT COUNT(*) as total FROM books').get();
console.log('Tổng số sách hiện tại trong thư viện:', totalBooks.total);
