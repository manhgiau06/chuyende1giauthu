-- MySQL dump 10.13  Distrib 8.4.11, for Linux (x86_64)
--
-- Host: localhost    Database: chuyende1
-- ------------------------------------------------------
-- Server version	8.4.11

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `avatar_frames`
--

DROP TABLE IF EXISTS `avatar_frames`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `avatar_frames` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `image_url` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `rarity` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'common',
  `price_stones` int DEFAULT '0',
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `avatar_frames`
--

LOCK TABLES `avatar_frames` WRITE;
/*!40000 ALTER TABLE `avatar_frames` DISABLE KEYS */;
INSERT INTO `avatar_frames` VALUES (1,'Thỏ Ngọc Cung Trăng','/frames/frame-moon-rabbit.webp','Mẫu khung viền Thỏ Ngọc ngắm trăng rằm, mây lành và hoa cúc vàng kim may mắn','legendary',350,1,'2026-11-10 08:16:31','2026-11-10 08:16:31'),(2,'Kim Long Hoàng Gia (Golden Dragon)','/frames/frame-golden-dragon.svg','Long uy hộ thể, ánh kim tỏa sáng quyền uy bậc nhất thư viện','mythic',500,1,'2026-11-10 08:16:31','2026-11-10 08:16:31'),(3,'Hào Quang Haki Lửa (Flame Aura)','/frames/frame-flame-aura.svg','Ngọn lửa chiến binh rực cháy nhiệt huyết manga Shonen','epic',250,1,'2026-11-10 08:16:31','2026-11-10 08:16:31'),(4,'Phép Thuật Tinh Tú (Celestial Magic)','/frames/frame-celestial.svg','Vòng tròn ma thuật ngàn sao của các phù thủy tối cao Hogwarts','rare',150,1,'2026-11-10 08:16:31','2026-11-10 08:16:31'),(5,'Hoa Anh Đào Sakura (Sakura Blossom)','/frames/frame-sakura.svg','Cánh hoa anh đào mùa xuân Nhật Bản lãng mạn thanh tao','rare',120,1,'2026-11-10 08:16:31','2026-11-10 08:16:31');
/*!40000 ALTER TABLE `avatar_frames` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `avatars`
--

DROP TABLE IF EXISTS `avatars`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `avatars` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `image_url` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `price_stones` int DEFAULT '0',
  `rarity` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'common',
  `description` text COLLATE utf8mb4_unicode_ci,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `avatars`
--

LOCK TABLES `avatars` WRITE;
/*!40000 ALTER TABLE `avatars` DISABLE KEYS */;
INSERT INTO `avatars` VALUES (1,'Độc Giả Thư Viện (Nam)','/avatars/avatar-default-male.svg',0,'common','Avatar mặc định cho thành viên thư viện yêu thích tri thức',1,'2026-11-10 09:04:43','2026-11-10 09:04:43'),(2,'Độc Giả Thư Viện (Nữ)','/avatars/avatar-default-female.svg',0,'common','Avatar mặc định xinh xắn cho độc giả nữ chăm chỉ',1,'2026-11-10 09:04:43','2026-11-10 09:04:43'),(3,'Mèo Thần Tri Thức','/avatars/avatar-default-cat.svg',0,'common','Linh vật mèo thư viện mang lại may mắn và thông thái',1,'2026-11-10 09:04:43','2026-11-10 09:04:43'),(4,'Monkey D. Luffy - Gear 5','/covers/one-piece-1.jpg',500,'mythic','Thần Mặt Trời Nika giải phóng tự do tuyệt đối, Vua Hải Tặc tương lai',1,'2026-11-10 09:04:43','2026-11-10 09:04:43'),(5,'Son Goku - Bản Năng Vô Cực','/covers/dragon-ball-1.png',450,'mythic','Chiến binh Saiyan huyền thoại bảo vệ địa cầu và toàn thể vũ trụ',1,'2026-11-10 09:04:43','2026-11-10 09:04:43'),(6,'Gojo Satoru - Vô Hạ Hạn','/covers/jujutsu-kaisen-1.jpg',400,'mythic','Chú thuật sư mạnh nhất thời hiện đại, Lục Nhãn vô tiền khoáng hậu',1,'2026-11-10 09:04:43','2026-11-10 09:04:43'),(7,'Naruto Uzumaki - Lục Đạo','/covers/naruto-1.jpg',350,'legendary','Hokage Đệ Thất, anh hùng Làng Lá mang ý chí của Lửa bất diệt',1,'2026-11-10 09:04:43','2026-11-10 09:04:43'),(8,'Ichigo Kurosaki - Bankai Tensa','/covers/bleach-1.png',300,'legendary','Đại diện Tử thần sở hữu thanh Zangetsu uy lực kinh hoàng',1,'2026-11-10 09:04:43','2026-11-10 09:04:43'),(9,'Levi Ackerman - Binh Trưởng','/covers/attack-on-titan-1.jpg',300,'legendary','Chiến binh mạnh nhất nhân loại, lưỡi kiếm sắc bén hạ gục Titan',1,'2026-11-10 09:04:43','2026-11-10 09:04:43'),(10,'Tanjiro Kamado - Hơi Thở Mặt Trời','/covers/demon-slayer-1.jpg',250,'epic','Kiếm sĩ diệt quỷ giàu lòng nhân ái, ngọn lửa kế thừa Hỏa Thần',1,'2026-11-10 09:04:43','2026-11-10 09:04:43'),(11,'Denji - Quỷ Cưa Chainsaw','/covers/chainsaw-man-1.jpg',250,'epic','Thợ săn quỷ hoang dã với trái tim của Pochita kiêu hãnh',1,'2026-11-10 09:04:43','2026-11-10 09:04:43'),(12,'Anya Forger - Siêu Năng Lực','/covers/spy-family-1.jpg',200,'epic','Cô bé đọc suy nghĩ siêu dễ thương với biểu cảm Waku Waku',1,'2026-11-10 09:04:43','2026-11-10 09:04:43'),(13,'Edogawa Conan - Thám Tử Teeny','/covers/conan-1.png',180,'rare','Sự thật chỉ có một! Thám tử nhí lừng danh phá án bách phát bách trúng',1,'2026-11-10 09:04:43','2026-11-10 09:04:43'),(14,'Doraemon - Chú Mèo Máy Diệu Kỳ','/covers/doraemon-1.jpg',180,'rare','Chú mèo máy thế kỷ 22 với chiếc túi thần kỳ chứa vạn bảo bối',1,'2026-11-10 09:04:43','2026-11-10 09:04:43'),(15,'Hanamichi Sakuragi - Thiên Tài Bóng Rổ','/covers/slam-dunk-1.png',150,'rare','Vua bắt bóng bật bảng Shohoku với mái tóc đỏ rực lửa',1,'2026-11-10 09:04:43','2026-11-10 09:04:43'),(16,'L Lawliet - Thám Tử Đấu Trí','/covers/death-note-1.jpg',200,'epic','Bộ óc thiên tài suy luận tối cao đối đầu với Cuốn Sổ Tử Thần',1,'2026-11-10 09:04:43','2026-11-10 09:04:43'),(17,'Edward Elric - Giả Kim Thuật Sư Thép','/covers/fullmetal-alchemist-1.jpg',220,'epic','Thuật giả kim không cần vòng tròn ma thuật, tìm kiếm Hòn Đá Triết Gia',1,'2026-11-10 09:04:43','2026-11-10 09:04:43');
/*!40000 ALTER TABLE `avatars` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `book_chapters`
--

DROP TABLE IF EXISTS `book_chapters`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `book_chapters` (
  `id` int NOT NULL AUTO_INCREMENT,
  `book_id` bigint unsigned NOT NULL,
  `chapter_number` int NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `pages_json` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `views_count` int DEFAULT '0',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_book_chap` (`book_id`,`chapter_number`)
) ENGINE=InnoDB AUTO_INCREMENT=67 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `book_chapters`
--

LOCK TABLES `book_chapters` WRITE;
/*!40000 ALTER TABLE `book_chapters` DISABLE KEYS */;
INSERT INTO `book_chapters` VALUES (1,1,1,'Chương 1: Khởi Đầu Định Mệnh — Bleach: Sứ Mạng Thần Chết','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/bleach-1.png\",\"caption\":\"Tác phẩm: Bleach: Sứ Mạng Thần Chết (Tập 1 - Tử Thần và Thiếu Niên) • Nguyên tác: Tite Kubo\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Kurosaki Ichigo - một nam sinh trung học có khả năng nhìn thấy các linh hồn tình cờ gặp Kuchiki Rukia, một Tử Thần (Shinigami) đang chiến đấu với Hollow ác quỷ. Trong tình thế ngàn cân treo sợi tóc, Ichigo tiếp nhận sức mạnh Tử thần để bảo vệ gia đình, bước vào cuộc chiến định mệnh tại Linh Giới Soul Society.\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/bleach-1.png\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/bleach-1.png\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',137,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(2,1,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/bleach-1.png\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/bleach-1.png\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/bleach-1.png\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',98,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(3,1,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/bleach-1.png\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả Tite Kubo\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/bleach-1.png\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',75,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(4,2,1,'Chương 1: Khởi Đầu Định Mệnh — Slam Dunk: Cao Thủ Bóng Rổ','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/slam-dunk-1.png\",\"caption\":\"Tác phẩm: Slam Dunk: Cao Thủ Bóng Rổ (Tập 1 - Hanamichi Sakuragi) • Nguyên tác: Takehiko Inoue\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Hanamichi Sakuragi - anh chàng tóc đỏ ngổ ngáo từng bị 50 cô gái từ chối, quyết định gia nhập đội bóng rổ trường Trung học Shohoku để gây ấn tượng với cô bạn Haruko Akagi. Dưới sự dẫn dắt của đội trưởng Akagi và đối thủ Rukawa, ngọn lửa đam mê bóng rổ bùng cháy biến cậu thành thiên tài bóng rổ đích thực!\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/slam-dunk-1.png\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/slam-dunk-1.png\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',154,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(5,2,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/slam-dunk-1.png\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/slam-dunk-1.png\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/slam-dunk-1.png\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',111,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(6,2,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/slam-dunk-1.png\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả Takehiko Inoue\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/slam-dunk-1.png\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',86,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(7,3,1,'Chương 1: Khởi Đầu Định Mệnh — Hunter x Hunter: Thợ Săn Tí Hon','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/hunter-x-hunter-1.png\",\"caption\":\"Tác phẩm: Hunter x Hunter: Thợ Săn Tí Hon (Tập 1 - Chuyến Đi của Gon) • Nguyên tác: Yoshihiro Togashi\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Cậu bé Gon Freecss 12 tuổi sống tại đảo Cá Voi quyết tâm tham gia kỳ thi tuyển chọn Thợ Săn (Hunter) nguy hiểm bậc nhất để tìm kiếm tung tích người cha Ging Freecss. Trên đường đi, Gon kết bạn cùng Killua, Kurapika và Leorio, bắt đầu cuộc hành trình khám phá thế giới rộng lớn với hệ thống Niệm thuật kỳ diệu.\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/hunter-x-hunter-1.png\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/hunter-x-hunter-1.png\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',171,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(8,3,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/hunter-x-hunter-1.png\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/hunter-x-hunter-1.png\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/hunter-x-hunter-1.png\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',124,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(9,3,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/hunter-x-hunter-1.png\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả Yoshihiro Togashi\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/hunter-x-hunter-1.png\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',97,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(10,7,1,'Chương 1: Khởi Đầu Định Mệnh — Haikyu!!: Chàng Khổng Lồ Tí Hon','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/haikyu-1.jpg\",\"caption\":\"Tác phẩm: Haikyu!!: Chàng Khổng Lồ Tí Hon (Tập 1 - Hinata và Kageyama) • Nguyên tác: Haruichi Furudate\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Shoyo Hinata sở hữu chiều cao khiêm tốn nhưng có sức bật phi thường và niềm say mê mãnh liệt với bóng chuyền. Khi bước chân vào Trường Trung học Karasuno, cậu bất ngờ trở thành đồng đội của \\\"Vua sân đấu\\\" chuyền hai thiên tài Tobio Kageyama. Cặp đôi quái vật bắt đầu vực dậy đội bóng chuyền Quạ Đen Karasuno bay cao trở lại đỉnh vinh quang!\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/haikyu-1.jpg\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/haikyu-1.jpg\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',239,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(11,7,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/haikyu-1.jpg\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/haikyu-1.jpg\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/haikyu-1.jpg\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',176,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(12,7,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/haikyu-1.jpg\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả Haruichi Furudate\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/haikyu-1.jpg\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',141,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(13,8,1,'Chương 1: Khởi Đầu Định Mệnh — Tokyo Ghoul: Ngạ Quỷ Tokyo','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/tokyo-ghoul-1.jpg\",\"caption\":\"Tác phẩm: Tokyo Ghoul: Ngạ Quỷ Tokyo (Tập 1 - Bi Kịch) • Nguyên tác: Sui Ishida\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Thủ đô Tokyo bị đe dọa bởi Ghoul - loài ngạ quỷ ăn thịt người ẩn nấp trong lốt người bình thường. Ken Kaneki - sinh viên đại học ngây thơ bị ghép nội tạng của Ghoul sau tai nạn kinh hoàng và biến thành Bán Ghoul. Giằng xé giữa nhân tính và bản năng quỷ dữ, Kaneki phải tìm cách sinh tồn trong thế giới tàn khốc.\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/tokyo-ghoul-1.jpg\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/tokyo-ghoul-1.jpg\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',256,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(14,8,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/tokyo-ghoul-1.jpg\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/tokyo-ghoul-1.jpg\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/tokyo-ghoul-1.jpg\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',189,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(15,8,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/tokyo-ghoul-1.jpg\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả Sui Ishida\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/tokyo-ghoul-1.jpg\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',152,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(16,9,1,'Chương 1: Khởi Đầu Định Mệnh — Học Viện Siêu Anh Hùng: My Hero Academia','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/my-hero-academia-1.png\",\"caption\":\"Tác phẩm: Học Viện Siêu Anh Hùng: My Hero Academia (Tập 1 - Khởi Đầu) • Nguyên tác: Kohei Horikoshi\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Trong một thế giới nơi 80% dân số sinh ra với \\\"Kosei\\\" (siêu năng lực), Izuku Midoriya là một trong số ít người vô năng. Dẫu vậy, lòng quả cảm không màng hiểm nguy cứu bạn đã khiến siêu anh hùng số 1 thế giới All Might chọn cậu làm người kế thừa sức mạnh One For All, bước chân vào Học viện UA danh giá!\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/my-hero-academia-1.png\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/my-hero-academia-1.png\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',273,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(17,9,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/my-hero-academia-1.png\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/my-hero-academia-1.png\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/my-hero-academia-1.png\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',202,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(18,9,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/my-hero-academia-1.png\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả Kohei Horikoshi\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/my-hero-academia-1.png\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',163,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(19,10,1,'Chương 1: Khởi Đầu Định Mệnh — Chainsaw Man: Người Cưa','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/chainsaw-man-1.jpg\",\"caption\":\"Tác phẩm: Chainsaw Man: Người Cưa (Tập 1 - Chó & Cưa) • Nguyên tác: Tatsuki Fujimoto\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Denji sống kiếp nghèo hèn gánh nợ ngập đầu cùng chú quỷ cưa nhỏ Pochita, kiếm sống bằng nghề thợ săn quỷ. Sau khi bị phản bội và sát hại dã man, Pochita đã hòa làm một với trái tim Denji, hồi sinh cậu thành Quỷ Cưa Chainsaw Man với lưỡi cưa mọc ra từ cơ thể, gia nhập Đội Diệt Quỷ của Makima bí ẩn.\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/chainsaw-man-1.jpg\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/chainsaw-man-1.jpg\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',290,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(20,10,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/chainsaw-man-1.jpg\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/chainsaw-man-1.jpg\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/chainsaw-man-1.jpg\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',215,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(21,10,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/chainsaw-man-1.jpg\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả Tatsuki Fujimoto\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/chainsaw-man-1.jpg\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',174,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(22,11,1,'Chương 1: Khởi Đầu Định Mệnh — Giả Kim Thuật Sư: Fullmetal Alchemist','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/fullmetal-alchemist-1.jpg\",\"caption\":\"Tác phẩm: Giả Kim Thuật Sư: Fullmetal Alchemist (Tập 1 - Hai Anh Em) • Nguyên tác: Hiromu Arakawa\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Quy luật bất biến của Giả kim thuật: \\\"Trao đổi đồng đẳng\\\". Hai anh em Edward và Alphonse Elric vì muốn hồi sinh người mẹ quá cố đã phạm vào điều cấm kỵ của Thuật Chuyển Hóa Người, khiến Ed mất một cánh tay và một chân, còn Al bị tước đoạt toàn bộ thể xác. Hai anh em lên đường tìm kiếm Hòn Đá Phù Thủy để khôi phục lại cơ thể.\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/fullmetal-alchemist-1.jpg\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/fullmetal-alchemist-1.jpg\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',307,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(23,11,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/fullmetal-alchemist-1.jpg\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/fullmetal-alchemist-1.jpg\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/fullmetal-alchemist-1.jpg\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',228,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(24,11,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/fullmetal-alchemist-1.jpg\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả Hiromu Arakawa\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/fullmetal-alchemist-1.jpg\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',185,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(25,13,1,'Chương 1: Khởi Đầu Định Mệnh — Harry Potter và Hòn Đá Phù Thủy','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/harry-potter-1.jpg\",\"caption\":\"Tác phẩm: Harry Potter và Hòn Đá Phù Thủy (Tập 1) • Nguyên tác: J.K. Rowling\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Sirius Black - tên tù nhân nguy hiểm khét tiếng đã vượt ngục Azkaban với mục tiêu duy nhất là săn lùng Harry Potter. Giám ngục Azkaban lượn lờ quanh lâu đài gieo rắc nỗi sợ hãi tột cùng. Một năm học nghẹt thở với Bản đồ Đạo tặc, Thần hộ mệnh Patronus và sự thật chấn động về cái chết của cha mẹ Harry.\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/harry-potter-1.jpg\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/harry-potter-1.jpg\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',341,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(26,13,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/harry-potter-1.jpg\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/harry-potter-1.jpg\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/harry-potter-1.jpg\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',254,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(27,13,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/harry-potter-1.jpg\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả J.K. Rowling\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/harry-potter-1.jpg\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',207,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(28,14,1,'Chương 1: Khởi Đầu Định Mệnh — Harry Potter và Phòng Chứa Bí Mật','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/harry-potter-2.jpg\",\"caption\":\"Tác phẩm: Harry Potter và Phòng Chứa Bí Mật (Tập 2) • Nguyên tác: J.K. Rowling\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Năm học thứ hai tại Hogwarts đầy rẫy hiểm nguy với những lời cảnh báo rùng rợn viết bằng máu trên tường: \\\"Phòng chứa Bí mật đã mở ra\\\". Những học sinh gốc Muggle lần lượt bị hóa đá bí ẩn. Harry, Ron và Hermione phải dấn thân tìm ra sự thật về Người thừa kế Slytherin và con quái vật tử thần trong truyền thuyết ngàn năm.\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/harry-potter-2.jpg\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/harry-potter-2.jpg\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',358,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(29,14,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/harry-potter-2.jpg\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/harry-potter-2.jpg\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/harry-potter-2.jpg\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',267,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(30,14,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/harry-potter-2.jpg\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả J.K. Rowling\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/harry-potter-2.jpg\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',218,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(31,15,1,'Chương 1: Khởi Đầu Định Mệnh — Harry Potter và Tên Tù Nhân Ngục Azkaban','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/harry-potter-3.jpg\",\"caption\":\"Tác phẩm: Harry Potter và Tên Tù Nhân Ngục Azkaban (Tập 3) • Nguyên tác: J.K. Rowling\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Sirius Black - tên tù nhân nguy hiểm khét tiếng đã vượt ngục Azkaban với mục tiêu duy nhất là săn lùng Harry Potter. Giám ngục Azkaban lượn lờ quanh lâu đài gieo rắc nỗi sợ hãi tột cùng. Một năm học nghẹt thở với Bản đồ Đạo tặc, Thần hộ mệnh Patronus và sự thật chấn động về cái chết của cha mẹ Harry.\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/harry-potter-3.jpg\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/harry-potter-3.jpg\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',375,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(32,15,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/harry-potter-3.jpg\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/harry-potter-3.jpg\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/harry-potter-3.jpg\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',280,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(33,15,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/harry-potter-3.jpg\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả J.K. Rowling\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/harry-potter-3.jpg\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',229,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(34,16,1,'Chương 1: Khởi Đầu Định Mệnh — Doraemon: Chú Mèo Máy Đến Từ Tương Lai','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/doraemon-1.jpg\",\"caption\":\"Tác phẩm: Doraemon: Chú Mèo Máy Đến Từ Tương Lai (Tập 1) • Nguyên tác: Fujiko F. Fujio\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Tập truyện đầu tiên chú mèo máy Doraemon chui lên từ ngăn kéo bàn học của cậu bé Nobita hậu đậu. Mang theo cỗ máy thời gian và chiếc túi thần kỳ chứa đầy bảo bối khoa học viễn tưởng từ thế kỷ 22 (Chong chóng tre, Cánh cửa thần kỳ, Bánh mì trí nhớ...), Doraemon trở thành người bạn tri kỷ không thể thay thế trong tuổi thơ của mọi thế hệ.\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/doraemon-1.jpg\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/doraemon-1.jpg\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',392,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(35,16,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/doraemon-1.jpg\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/doraemon-1.jpg\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/doraemon-1.jpg\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',293,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(36,16,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/doraemon-1.jpg\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả Fujiko F. Fujio\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/doraemon-1.jpg\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',240,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(37,17,1,'Chương 1: Khởi Đầu Định Mệnh — Thám Tử Lừng Danh Conan','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/conan-1.png\",\"caption\":\"Tác phẩm: Thám Tử Lừng Danh Conan (Tập 1 - Thám Tử Teeny) • Nguyên tác: Gosho Aoyama\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Tập đầu tiên mở màn cho hành trình phá án của thám tử trung học lừng danh Kudo Shinichi. Trong một lần theo dõi vụ tống tiền bí ẩn ở công viên Tropical Land, Shinichi bị Tổ chức Áo đen phục kích và ép uống loại thuốc độc APTX-4869 khiến cơ thể teo nhỏ thành học sinh lớp 1. Với thân phận mới Edogawa Conan, cậu âm thầm phá giải các vụ trọng án hóc búa!\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/conan-1.png\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/conan-1.png\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',409,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(38,17,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/conan-1.png\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/conan-1.png\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/conan-1.png\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',86,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(39,17,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/conan-1.png\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả Gosho Aoyama\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/conan-1.png\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',71,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(40,18,1,'Chương 1: Khởi Đầu Định Mệnh — One Piece: Đại Hải Tặc Mũ Rơm','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/one-piece-1.jpg\",\"caption\":\"Tác phẩm: One Piece: Đại Hải Tặc Mũ Rơm (Tập 1 - Romance Dawn: Bình Minh Phiêu Lưu) • Nguyên tác: Eiichiro Oda\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Khởi đầu huyền thoại của bộ manga bán chạy nhất lịch sử thế giới! Monkey D. Luffy - cậu bé vô tình ăn phải Trái Ác Quỷ Gomu Gomu no Mi biến cơ thể thành người cao su. Mang theo chiếc mũ rơm do Tứ hoàng Shanks trao tặng, Luffy giương buồm ra khơi với ước mơ tìm kiếm kho báu vĩ đại One Piece và trở thành Vua Hải Tặc!\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/one-piece-1.jpg\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/one-piece-1.jpg\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',127,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(41,18,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/one-piece-1.jpg\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/one-piece-1.jpg\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/one-piece-1.jpg\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',99,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(42,18,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/one-piece-1.jpg\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả Eiichiro Oda\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/one-piece-1.jpg\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',82,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(43,19,1,'Chương 1: Khởi Đầu Định Mệnh — Hoàng Tử Bé','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/hoang-tu-be.jpg\",\"caption\":\"Tác phẩm: Hoàng Tử Bé (Le Petit Prince - Bản Dịch Mới Đầy Đủ Tranh Màu) • Nguyên tác: Antoine de Saint-Exupéry\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Kiệt tác văn học thiếu nhi và triết lý sống được dịch ra nhiều thứ tiếng nhất hành tinh. Chuyến du hành xuyên các hành tinh của chàng hoàng tử bé tóc vàng và bài học sâu sắc về hoa hồng, con cáo và tình yêu thương: \\\"Người ta chỉ có thể nhìn thấy rõ ràng bằng trái tim; điều cốt lõi thì vô hình trong mắt trần\\\".\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/hoang-tu-be.jpg\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/hoang-tu-be.jpg\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',143,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(44,19,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/hoang-tu-be.jpg\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/hoang-tu-be.jpg\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/hoang-tu-be.jpg\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',112,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(45,19,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/hoang-tu-be.jpg\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả Antoine de Saint-Exupéry\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/hoang-tu-be.jpg\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',93,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(46,33,1,'Chương 1: Khởi Đầu Định Mệnh — 7 Viên Ngọc Rồng: Dragon Ball','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/dragon-ball-1.png\",\"caption\":\"Tác phẩm: 7 Viên Ngọc Rồng: Dragon Ball (Tập 1 - Son Goku và Những Người Bạn) • Nguyên tác: Akira Toriyama\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Tập mở đầu của siêu phẩm manga huyền thoại thế giới do Akira Toriyama sáng tác. Cậu bé Son Goku có đuôi khỉ sống một mình trên núi sâu tình cờ gặp gỡ Bulma - cô gái thành phố đang trên hành trình tìm kiếm 7 Viên Ngọc Rồng để triệu hồi Rồng Thần ban điều ước. Cuộc phiêu lưu kỳ thú và hài hước chính thức bắt đầu!\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/dragon-ball-1.png\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/dragon-ball-1.png\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',381,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(47,33,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/dragon-ball-1.png\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/dragon-ball-1.png\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/dragon-ball-1.png\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',294,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(48,33,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/dragon-ball-1.png\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả Akira Toriyama\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/dragon-ball-1.png\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',67,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(49,34,1,'Chương 1: Khởi Đầu Định Mệnh — Naruto: Huyền Thoại Làng Lá','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/naruto-1.jpg\",\"caption\":\"Tác phẩm: Naruto: Huyền Thoại Làng Lá (Tập 1 - Uzumaki Naruto) • Nguyên tác: Masashi Kishimoto\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Tập mở màn đầy cảm xúc về Uzumaki Naruto - cậu bé mồ côi mang trong mình phong ấn Cửu Vĩ Hồ Ly bị dân làng Konoha xa lánh. Vượt qua nỗi cô đơn và định kiến, Naruto không ngừng nỗ lực, kết bạn cùng Sasuke, Sakura dưới sự dẫn dắt của thầy Kakashi, kiên định trên con đường Ninja (Nhẫn đạo) để trở thành Hokage vĩ đại nhất!\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/naruto-1.jpg\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/naruto-1.jpg\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',398,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(50,34,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/naruto-1.jpg\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/naruto-1.jpg\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/naruto-1.jpg\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',87,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(51,34,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/naruto-1.jpg\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả Masashi Kishimoto\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/naruto-1.jpg\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',78,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(52,35,1,'Chương 1: Khởi Đầu Định Mệnh — Thanh Gươm Diệt Quỷ: Kimetsu no Yaiba','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/demon-slayer-1.jpg\",\"caption\":\"Tác phẩm: Thanh Gươm Diệt Quỷ: Kimetsu no Yaiba (Tập 1 - Tàn Khốc) • Nguyên tác: Koyoharu Gotouge\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Hiện tượng anime/manga toàn cầu thời kỳ Taisho. Gia đình Tanjiro Kamado bị Chúa quỷ Kibutsuji Muzan tàn sát, người em gái Nezuko bị biến thành quỷ dữ nhưng vẫn giữ được chút nhân tính. Tanjiro quyết định gia nhập Sát Quỷ Đội, cầm thanh kiếm Nhật Luân Đao bước vào cuộc chiến sinh tử để chữa trị cho em gái và tiêu diệt loài quỷ khát máu.\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/demon-slayer-1.jpg\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/demon-slayer-1.jpg\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',415,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(53,35,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/demon-slayer-1.jpg\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/demon-slayer-1.jpg\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/demon-slayer-1.jpg\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',100,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(54,35,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/demon-slayer-1.jpg\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả Koyoharu Gotouge\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/demon-slayer-1.jpg\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',89,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(55,36,1,'Chương 1: Khởi Đầu Định Mệnh — Đại Chiến Titan: Attack on Titan','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/attack-on-titan-1.jpg\",\"caption\":\"Tác phẩm: Đại Chiến Titan: Attack on Titan (Tập 1 - Gửi Bạn 2000 Năm Sau) • Nguyên tác: Hajime Isayama\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Thế giới nơi loài người phải sống sau ba bức tường thành khổng lồ để trốn chạy loài Titan ăn thịt người. Ngày nọ, Titan Đại Hình và Titan Thiết Giáp phá vỡ cổng thành Maria, cướp đi sinh mạng người mẹ của cậu bé Eren Yeager. Eren cùng Mikasa và Armin thề gia nhập Trinh Sát Đoàn để tiêu diệt tận gốc mọi Titan và giành lại tự do.\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/attack-on-titan-1.jpg\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/attack-on-titan-1.jpg\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',132,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(56,36,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/attack-on-titan-1.jpg\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/attack-on-titan-1.jpg\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/attack-on-titan-1.jpg\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',113,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(57,36,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/attack-on-titan-1.jpg\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả Hajime Isayama\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/attack-on-titan-1.jpg\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',100,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(58,37,1,'Chương 1: Khởi Đầu Định Mệnh — Death Note: Cuốn Sổ Thiên Mệnh','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/death-note-1.jpg\",\"caption\":\"Tác phẩm: Death Note: Cuốn Sổ Thiên Mệnh (Tập 1 - Chán Chường) • Nguyên tác: Tsugumi Ohba & Takeshi Obata\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Tuyệt phẩm trinh thám đấu trí kinh điển. Yagami Raito - học sinh trung học thiên tài nhặt được cuốn sổ tử thần của Tử thần Ryuk: người bị ghi tên vào sổ sẽ chết. Raito quyết định dùng cuốn sổ để thanh lọc thế giới dưới danh xưng Kira, khởi đầu cho cuộc đọ sức trí tuệ đỉnh cao nghẹt thở với vị thám tử lập dị thiên tài L.\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/death-note-1.jpg\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/death-note-1.jpg\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',150,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(59,37,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/death-note-1.jpg\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/death-note-1.jpg\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/death-note-1.jpg\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',126,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(60,37,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/death-note-1.jpg\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả Tsugumi Ohba & Takeshi Obata\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/death-note-1.jpg\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',111,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(61,38,1,'Chương 1: Khởi Đầu Định Mệnh — Spy x Family: Gia Đình Điệp Viên','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/spy-family-1.jpg\",\"caption\":\"Tác phẩm: Spy x Family: Gia Đình Điệp Viên (Tập 1 - Sứ Mệnh Strix) • Nguyên tác: Tatsuya Endo\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Bộ truyện manga hài hước ấm áp gây sốt toàn thế giới. Chàng điệp viên siêu hạng Twilight phải tạo dựng một gia đình giả để tiếp cận mục tiêu chính trị. Điều anh không ngờ là cô vợ Yor Briar lại là sát thủ máu lạnh, còn cô con gái nuôi Anya là nhà ngoại cảm có khả năng đọc suy nghĩ của người khác! Ba con người với ba thân phận bí mật cùng chung sống dưới một mái nhà.\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/spy-family-1.jpg\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/spy-family-1.jpg\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',166,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(62,38,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/spy-family-1.jpg\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/spy-family-1.jpg\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/spy-family-1.jpg\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',139,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(63,38,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/spy-family-1.jpg\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả Tatsuya Endo\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/spy-family-1.jpg\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',122,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(64,39,1,'Chương 1: Khởi Đầu Định Mệnh — Chú Thuật Hồi Chiến: Jujutsu Kaisen','[{\"panelTitle\":\"Trang Bìa Màu Ấn Bản Đặc Biệt\",\"sfx\":\"ドドド (RỀN VANG)\",\"image\":\"/covers/jujutsu-kaisen-1.jpg\",\"caption\":\"Tác phẩm: Chú Thuật Hồi Chiến: Jujutsu Kaisen (Tập 1 - Ryomen Sukuna) • Nguyên tác: Gege Akutami\",\"dialogue\":\"“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”\",\"narration\":\"Học sinh trung học Yuji Itadori sở hữu thể chất phi thường tình cờ nuốt phải ngón tay bị nguyền rủa của Vua Chú Thuật Ryomen Sukuna để cứu bạn bè. Dưới sự bảo hộ của thầy Gojo Satoru, Yuji chuyển đến Trường Chuyên Chú Thuật Tokyo, bước vào thế giới trừ tà khốc liệt để tìm kiếm các ngón tay còn lại trước khi đối mặt án tử hình.\"},{\"panelTitle\":\"Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ\",\"sfx\":\"ザッ! (VỤT QUA)\",\"image\":\"/covers/jujutsu-kaisen-1.jpg\",\"caption\":\"Góc máy cận cảnh ánh mắt kiên định của nhân vật chính\",\"dialogue\":\"“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”\",\"narration\":\"Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.\"},{\"panelTitle\":\"Khung Tranh 03 — Lời Thề Khởi Hành\",\"sfx\":\"ゴゴゴ (UY ÁP)\",\"image\":\"/covers/jujutsu-kaisen-1.jpg\",\"caption\":\"Đại cảnh chân trời rực sáng mở ra hành trình mới\",\"dialogue\":\"“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”\",\"narration\":\"Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!\"}]',183,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(65,39,2,'Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn','[{\"panelTitle\":\"Khung Tranh 01 — Đối Đầu Kẻ Mạnh\",\"sfx\":\"バキッ! (CHẤN ĐỘNG)\",\"image\":\"/covers/jujutsu-kaisen-1.jpg\",\"caption\":\"Đòn chạm trán đầu tiên làm rung chuyển mặt đất\",\"dialogue\":\"“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”\",\"narration\":\"Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.\"},{\"panelTitle\":\"Khung Tranh 02 — Khoảnh Khắc Bứt Phá\",\"sfx\":\"カッ!! (BÙNG NỔ)\",\"image\":\"/covers/jujutsu-kaisen-1.jpg\",\"caption\":\"Luồng năng lượng bộc phát trong thời khắc sinh tử\",\"dialogue\":\"“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”\",\"narration\":\"Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.\"},{\"panelTitle\":\"Khung Tranh 03 — Dư Âm Chiến Thắng\",\"sfx\":\"フッ... (TĨNH LẶNG)\",\"image\":\"/covers/jujutsu-kaisen-1.jpg\",\"caption\":\"Ánh bình minh chiếu rọi sau cơn bão lớn\",\"dialogue\":\"“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”\",\"narration\":\"Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!\"}]',152,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(66,39,3,'Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)','[{\"panelTitle\":\"Khung Tranh 01 — Tập Hợp Chiến Tuyến\",\"sfx\":\"ズズズ (HỘI TỤ)\",\"image\":\"/covers/jujutsu-kaisen-1.jpg\",\"caption\":\"Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)\",\"dialogue\":\"“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”\",\"narration\":\"Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả Gege Akutami\"},{\"panelTitle\":\"Khung Tranh 02 — Tuyệt Kỹ Tối Thượng\",\"sfx\":\"ドォォン!! (ĐẠI BẠO PHÁT)\",\"image\":\"/covers/jujutsu-kaisen-1.jpg\",\"caption\":\"Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga\",\"dialogue\":\"“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”\",\"narration\":\"Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.\"}]',133,'2026-11-25 07:52:31','2026-11-25 07:52:31');
/*!40000 ALTER TABLE `book_chapters` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `book_copies`
--

DROP TABLE IF EXISTS `book_copies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `book_copies` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `book_id` bigint unsigned NOT NULL,
  `barcode` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `condition` enum('new','good','fair') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'good',
  `status` enum('available','borrowed','lost','maintenance') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'available',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `book_copies_barcode_unique` (`barcode`),
  KEY `book_copies_book_id_foreign` (`book_id`),
  KEY `idx_book_copies_book_status` (`book_id`,`status`)
) ENGINE=InnoDB AUTO_INCREMENT=339 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `book_copies`
--

LOCK TABLES `book_copies` WRITE;
/*!40000 ALTER TABLE `book_copies` DISABLE KEYS */;
INSERT INTO `book_copies` VALUES (82,14,'BC-14-001','new','available','2026-11-10 07:26:33','2026-11-10 07:26:33'),(83,14,'BC-14-002','new','available','2026-11-10 07:26:33','2026-11-10 07:26:33'),(84,14,'BC-14-003','new','available','2026-11-10 07:26:33','2026-11-10 07:26:33'),(85,14,'BC-14-004','new','available','2026-11-10 07:26:33','2026-11-10 07:26:33'),(86,15,'BC-15-001','new','available','2026-11-10 07:26:33','2026-11-10 07:26:33'),(87,15,'BC-15-002','new','available','2026-11-10 07:26:33','2026-11-10 07:26:33'),(88,15,'BC-15-003','new','available','2026-11-10 07:26:33','2026-11-10 07:26:33'),(89,15,'BC-15-004','new','available','2026-11-10 07:26:33','2026-11-10 07:26:33'),(184,33,'BC-33-001','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(185,33,'BC-33-002','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(186,33,'BC-33-003','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(187,33,'BC-33-004','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(188,33,'BC-33-005','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(189,33,'BC-33-006','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(190,33,'BC-33-007','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(191,33,'BC-33-008','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(192,33,'BC-33-009','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(193,33,'BC-33-010','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(194,18,'BC-18-001','new','borrowed','2026-11-10 07:41:36','2026-11-25 08:20:25'),(195,18,'BC-18-002','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(196,18,'BC-18-003','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(197,18,'BC-18-004','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(198,18,'BC-18-005','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(199,18,'BC-18-006','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(200,18,'BC-18-007','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(201,18,'BC-18-008','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(202,18,'BC-18-009','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(203,18,'BC-18-010','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(204,17,'BC-17-001','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(205,17,'BC-17-002','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(206,17,'BC-17-003','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(207,17,'BC-17-004','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(208,17,'BC-17-005','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(209,17,'BC-17-006','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(210,17,'BC-17-007','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(211,17,'BC-17-008','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(212,16,'BC-16-001','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(213,16,'BC-16-002','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(214,16,'BC-16-003','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(215,16,'BC-16-004','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(216,16,'BC-16-005','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(217,16,'BC-16-006','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(218,16,'BC-16-007','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(219,16,'BC-16-008','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(220,16,'BC-16-009','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(221,16,'BC-16-010','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(222,34,'BC-34-001','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(223,34,'BC-34-002','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(224,34,'BC-34-003','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(225,34,'BC-34-004','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(226,34,'BC-34-005','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(227,34,'BC-34-006','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(228,34,'BC-34-007','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(229,34,'BC-34-008','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(230,35,'BC-35-001','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(231,35,'BC-35-002','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(232,35,'BC-35-003','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(233,35,'BC-35-004','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(234,35,'BC-35-005','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(235,35,'BC-35-006','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(236,35,'BC-35-007','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(237,35,'BC-35-008','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(238,36,'BC-36-001','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(239,36,'BC-36-002','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(240,36,'BC-36-003','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(241,36,'BC-36-004','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(242,36,'BC-36-005','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(243,36,'BC-36-006','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(244,36,'BC-36-007','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(245,37,'BC-37-001','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(246,37,'BC-37-002','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(247,37,'BC-37-003','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(248,37,'BC-37-004','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(249,37,'BC-37-005','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(250,37,'BC-37-006','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(251,38,'BC-38-001','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(252,38,'BC-38-002','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(253,38,'BC-38-003','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(254,38,'BC-38-004','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(255,38,'BC-38-005','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(256,38,'BC-38-006','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(257,38,'BC-38-007','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(258,38,'BC-38-008','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(259,39,'BC-39-001','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(260,39,'BC-39-002','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(261,39,'BC-39-003','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(262,39,'BC-39-004','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(263,39,'BC-39-005','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(264,39,'BC-39-006','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(265,39,'BC-39-007','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(266,39,'BC-39-008','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(267,13,'BC-13-001','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(268,13,'BC-13-002','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(269,13,'BC-13-003','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(270,13,'BC-13-004','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(271,19,'BC-19-001','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(272,19,'BC-19-002','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(273,19,'BC-19-003','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(274,19,'BC-19-004','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(275,19,'BC-19-005','new','available','2026-11-10 07:41:36','2026-11-10 07:41:36'),(276,1,'BC-1-001','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(277,1,'BC-1-002','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(278,1,'BC-1-003','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(279,1,'BC-1-004','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(280,1,'BC-1-005','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(281,1,'BC-1-006','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(282,1,'BC-1-007','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(283,1,'BC-1-008','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(284,2,'BC-2-001','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(285,2,'BC-2-002','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(286,2,'BC-2-003','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(287,2,'BC-2-004','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(288,2,'BC-2-005','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(289,2,'BC-2-006','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(290,2,'BC-2-007','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(291,2,'BC-2-008','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(292,3,'BC-3-001','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(293,3,'BC-3-002','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(294,3,'BC-3-003','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(295,3,'BC-3-004','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(296,3,'BC-3-005','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(297,3,'BC-3-006','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(298,3,'BC-3-007','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(299,3,'BC-3-008','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(300,7,'BC-7-001','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(301,7,'BC-7-002','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(302,7,'BC-7-003','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(303,7,'BC-7-004','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(304,7,'BC-7-005','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(305,7,'BC-7-006','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(306,7,'BC-7-007','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(307,7,'BC-7-008','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(308,8,'BC-8-001','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(309,8,'BC-8-002','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(310,8,'BC-8-003','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(311,8,'BC-8-004','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(312,8,'BC-8-005','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(313,8,'BC-8-006','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(314,8,'BC-8-007','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(315,9,'BC-9-001','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(316,9,'BC-9-002','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(317,9,'BC-9-003','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(318,9,'BC-9-004','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(319,9,'BC-9-005','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(320,9,'BC-9-006','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(321,9,'BC-9-007','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(322,9,'BC-9-008','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(323,10,'BC-10-001','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(324,10,'BC-10-002','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(325,10,'BC-10-003','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(326,10,'BC-10-004','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(327,10,'BC-10-005','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(328,10,'BC-10-006','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(329,10,'BC-10-007','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(330,10,'BC-10-008','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(331,11,'BC-11-001','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(332,11,'BC-11-002','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(333,11,'BC-11-003','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(334,11,'BC-11-004','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(335,11,'BC-11-005','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(336,11,'BC-11-006','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(337,11,'BC-11-007','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39'),(338,11,'BC-11-008','new','available','2026-11-10 07:55:39','2026-11-10 07:55:39');
/*!40000 ALTER TABLE `book_copies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `book_find_requests`
--

DROP TABLE IF EXISTS `book_find_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `book_find_requests` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `reader_id` bigint unsigned NOT NULL,
  `book_title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `author_or_publisher` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `purpose` enum('borrow','buy','both') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'both',
  `description` text COLLATE utf8mb4_unicode_ci,
  `contact_phone` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('pending','searching','found','unavailable') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `matched_book_id` bigint unsigned DEFAULT NULL,
  `librarian_id` bigint unsigned DEFAULT NULL,
  `librarian_note` text COLLATE utf8mb4_unicode_ci,
  `notified_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_find_reader` (`reader_id`),
  KEY `idx_find_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `book_find_requests`
--

LOCK TABLES `book_find_requests` WRITE;
/*!40000 ALTER TABLE `book_find_requests` DISABLE KEYS */;
/*!40000 ALTER TABLE `book_find_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `book_inventories`
--

DROP TABLE IF EXISTS `book_inventories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `book_inventories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `book_id` bigint unsigned NOT NULL,
  `stock_quantity` int NOT NULL DEFAULT '0',
  `reserved_quantity` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `book_inventories_book_id_unique` (`book_id`)
) ENGINE=InnoDB AUTO_INCREMENT=60 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `book_inventories`
--

LOCK TABLES `book_inventories` WRITE;
/*!40000 ALTER TABLE `book_inventories` DISABLE KEYS */;
INSERT INTO `book_inventories` VALUES (21,14,20,0,'2026-11-10 07:26:33','2026-11-10 07:26:33'),(22,15,18,0,'2026-11-10 07:26:33','2026-11-10 07:26:33'),(40,33,50,0,'2026-11-10 07:41:36','2026-11-10 07:41:36'),(41,18,50,2,'2026-11-10 07:41:36','2026-11-25 08:21:33'),(42,17,45,0,'2026-11-10 07:41:36','2026-11-10 07:41:36'),(43,16,60,0,'2026-11-10 07:41:36','2026-11-10 07:41:36'),(44,34,40,0,'2026-11-10 07:41:36','2026-11-10 07:41:36'),(45,35,40,0,'2026-11-10 07:41:36','2026-11-10 07:41:36'),(46,36,35,0,'2026-11-10 07:41:36','2026-11-10 07:41:36'),(47,37,30,0,'2026-11-10 07:41:36','2026-11-10 07:41:36'),(48,38,40,0,'2026-11-10 07:41:36','2026-11-10 07:41:36'),(49,39,40,0,'2026-11-10 07:41:36','2026-11-10 07:41:36'),(50,13,18,0,'2026-11-10 07:41:36','2026-11-10 07:41:36'),(51,19,30,0,'2026-11-10 07:41:36','2026-11-10 07:41:36'),(52,1,45,0,'2026-11-10 07:55:39','2026-11-10 07:55:39'),(53,2,40,0,'2026-11-10 07:55:39','2026-11-10 07:55:39'),(54,3,45,0,'2026-11-10 07:55:39','2026-11-10 07:55:39'),(55,7,40,0,'2026-11-10 07:55:39','2026-11-10 07:55:39'),(56,8,35,0,'2026-11-10 07:55:39','2026-11-10 07:55:39'),(57,9,40,0,'2026-11-10 07:55:39','2026-11-10 07:55:39'),(58,10,40,0,'2026-11-10 07:55:39','2026-11-10 07:55:39'),(59,11,40,0,'2026-11-10 07:55:39','2026-11-10 07:55:39');
/*!40000 ALTER TABLE `book_inventories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `book_maintenance_logs`
--

DROP TABLE IF EXISTS `book_maintenance_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `book_maintenance_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `book_copy_id` bigint unsigned NOT NULL,
  `book_id` bigint unsigned NOT NULL,
  `librarian_id` bigint unsigned DEFAULT NULL,
  `action_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'recover_cover',
  `cover_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'plastic_glossy',
  `condition_before` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT 'good',
  `condition_after` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT 'new',
  `cost` decimal(12,2) NOT NULL DEFAULT '5000.00',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `status` enum('in_progress','completed') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'in_progress',
  `started_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `completed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_maint_copy` (`book_copy_id`),
  KEY `idx_maint_book` (`book_id`),
  KEY `idx_maint_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `book_maintenance_logs`
--

LOCK TABLES `book_maintenance_logs` WRITE;
/*!40000 ALTER TABLE `book_maintenance_logs` DISABLE KEYS */;
/*!40000 ALTER TABLE `book_maintenance_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `book_reservations`
--

DROP TABLE IF EXISTS `book_reservations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `book_reservations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `book_id` bigint unsigned NOT NULL,
  `reader_id` bigint unsigned NOT NULL,
  `status` enum('pending','notified','fulfilled','cancelled','expired') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `priority_number` int NOT NULL DEFAULT '1',
  `reserved_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `notified_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `notes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `book_reservations_book_id_foreign` (`book_id`),
  KEY `book_reservations_reader_id_foreign` (`reader_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `book_reservations`
--

LOCK TABLES `book_reservations` WRITE;
/*!40000 ALTER TABLE `book_reservations` DISABLE KEYS */;
/*!40000 ALTER TABLE `book_reservations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `book_reviews`
--

DROP TABLE IF EXISTS `book_reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `book_reviews` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `book_id` bigint unsigned NOT NULL,
  `reader_id` bigint unsigned NOT NULL,
  `rating` tinyint NOT NULL DEFAULT '5',
  `comment` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `sticker_id` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `book_reviews_book_id_foreign` (`book_id`),
  KEY `book_reviews_reader_id_foreign` (`reader_id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `book_reviews`
--

LOCK TABLES `book_reviews` WRITE;
/*!40000 ALTER TABLE `book_reviews` DISABLE KEYS */;
INSERT INTO `book_reviews` VALUES (1,1,3,5,'Bộ manga Shonen kinh điển, kiếm thuật và Bankai của Ichigo quá ngầu!','2026-11-10 08:02:14','2026-11-10 08:02:14',NULL),(2,18,4,5,'[Nội dung tác phẩm] Chương mở đầu One Piece quá đỉnh cao!','2026-11-10 08:02:14','2026-11-25 08:20:25','masterpiece'),(3,33,5,5,'Tuổi thơ dữ dội với 7 Viên Ngọc Rồng và Son Goku, hình ảnh in rõ nét, đọc rất thích!','2026-11-10 08:02:14','2026-11-10 08:02:14',NULL),(4,17,3,5,'Manga trinh thám đỉnh cao, từng vụ án đều cuốn hút và logic từ đầu đến cuối.','2026-11-10 08:02:14','2026-11-10 08:02:14',NULL),(5,7,4,5,'Haikyu!! truyền cảm hứng thanh xuân và nhiệt huyết thể thao bóng chuyền cực đỉnh!','2026-11-10 08:02:14','2026-11-10 08:02:14',NULL),(6,34,5,5,'Huyền thoại Làng Lá Naruto, bài học về tình bạn, ý chí kiên định không bao giờ từ bỏ.','2026-11-10 08:02:14','2026-11-10 08:02:14',NULL);
/*!40000 ALTER TABLE `book_reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `books`
--

DROP TABLE IF EXISTS `books`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `books` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `category_id` bigint unsigned NOT NULL,
  `title` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `author` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `isbn` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `publisher` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `publish_year` int DEFAULT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `cover_image` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sale_price` decimal(12,2) NOT NULL DEFAULT '0.00',
  `is_borrowable` tinyint(1) NOT NULL DEFAULT '1',
  `is_salable` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `books_category_id_foreign` (`category_id`),
  KEY `idx_books_cat_price` (`category_id`,`sale_price`)
) ENGINE=InnoDB AUTO_INCREMENT=40 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `books`
--

LOCK TABLES `books` WRITE;
/*!40000 ALTER TABLE `books` DISABLE KEYS */;
INSERT INTO `books` VALUES (1,1,'Bleach: Sứ Mạng Thần Chết (Tập 1 - Tử Thần và Thiếu Niên)','Tite Kubo','978-604-2-18801-1','NXB Kim Đồng',2022,'Kurosaki Ichigo - một nam sinh trung học có khả năng nhìn thấy các linh hồn tình cờ gặp Kuchiki Rukia, một Tử Thần (Shinigami) đang chiến đấu với Hollow ác quỷ. Trong tình thế ngàn cân treo sợi tóc, Ichigo tiếp nhận sức mạnh Tử thần để bảo vệ gia đình, bước vào cuộc chiến định mệnh tại Linh Giới Soul Society.','/covers/bleach-1.png',35000.00,1,1,'2026-09-21 09:47:04','2026-11-10 07:55:39'),(2,3,'Slam Dunk: Cao Thủ Bóng Rổ (Tập 1 - Hanamichi Sakuragi)','Takehiko Inoue','978-604-2-18802-8','NXB Kim Đồng',2023,'Hanamichi Sakuragi - anh chàng tóc đỏ ngổ ngáo từng bị 50 cô gái từ chối, quyết định gia nhập đội bóng rổ trường Trung học Shohoku để gây ấn tượng với cô bạn Haruko Akagi. Dưới sự dẫn dắt của đội trưởng Akagi và đối thủ Rukawa, ngọn lửa đam mê bóng rổ bùng cháy biến cậu thành thiên tài bóng rổ đích thực!','/covers/slam-dunk-1.png',40000.00,1,1,'2026-09-21 09:47:04','2026-11-10 07:55:39'),(3,1,'Hunter x Hunter: Thợ Săn Tí Hon (Tập 1 - Chuyến Đi của Gon)','Yoshihiro Togashi','978-604-2-18803-5','NXB Kim Đồng',2022,'Cậu bé Gon Freecss 12 tuổi sống tại đảo Cá Voi quyết tâm tham gia kỳ thi tuyển chọn Thợ Săn (Hunter) nguy hiểm bậc nhất để tìm kiếm tung tích người cha Ging Freecss. Trên đường đi, Gon kết bạn cùng Killua, Kurapika và Leorio, bắt đầu cuộc hành trình khám phá thế giới rộng lớn với hệ thống Niệm thuật kỳ diệu.','/covers/hunter-x-hunter-1.png',35000.00,1,1,'2026-09-21 09:47:04','2026-11-10 07:55:39'),(7,3,'Haikyu!!: Chàng Khổng Lồ Tí Hon (Tập 1 - Hinata và Kageyama)','Haruichi Furudate','978-604-2-18804-2','NXB Kim Đồng',2023,'Shoyo Hinata sở hữu chiều cao khiêm tốn nhưng có sức bật phi thường và niềm say mê mãnh liệt với bóng chuyền. Khi bước chân vào Trường Trung học Karasuno, cậu bất ngờ trở thành đồng đội của \"Vua sân đấu\" chuyền hai thiên tài Tobio Kageyama. Cặp đôi quái vật bắt đầu vực dậy đội bóng chuyền Quạ Đen Karasuno bay cao trở lại đỉnh vinh quang!','/covers/haikyu-1.jpg',40000.00,1,1,'2026-09-21 09:47:04','2026-11-10 07:55:39'),(8,4,'Tokyo Ghoul: Ngạ Quỷ Tokyo (Tập 1 - Bi Kịch)','Sui Ishida','978-604-1-18805-9','NXB Trẻ',2022,'Thủ đô Tokyo bị đe dọa bởi Ghoul - loài ngạ quỷ ăn thịt người ẩn nấp trong lốt người bình thường. Ken Kaneki - sinh viên đại học ngây thơ bị ghép nội tạng của Ghoul sau tai nạn kinh hoàng và biến thành Bán Ghoul. Giằng xé giữa nhân tính và bản năng quỷ dữ, Kaneki phải tìm cách sinh tồn trong thế giới tàn khốc.','/covers/tokyo-ghoul-1.jpg',45000.00,1,1,'2026-09-21 09:47:04','2026-11-10 07:55:39'),(9,1,'Học Viện Siêu Anh Hùng: My Hero Academia (Tập 1 - Khởi Đầu)','Kohei Horikoshi','978-604-2-18806-6','NXB Kim Đồng',2023,'Trong một thế giới nơi 80% dân số sinh ra với \"Kosei\" (siêu năng lực), Izuku Midoriya là một trong số ít người vô năng. Dẫu vậy, lòng quả cảm không màng hiểm nguy cứu bạn đã khiến siêu anh hùng số 1 thế giới All Might chọn cậu làm người kế thừa sức mạnh One For All, bước chân vào Học viện UA danh giá!','/covers/my-hero-academia-1.png',40000.00,1,1,'2026-09-21 09:47:04','2026-11-10 07:55:39'),(10,4,'Chainsaw Man: Người Cưa (Tập 1 - Chó & Cưa)','Tatsuki Fujimoto','978-604-1-18807-3','NXB Trẻ',2023,'Denji sống kiếp nghèo hèn gánh nợ ngập đầu cùng chú quỷ cưa nhỏ Pochita, kiếm sống bằng nghề thợ săn quỷ. Sau khi bị phản bội và sát hại dã man, Pochita đã hòa làm một với trái tim Denji, hồi sinh cậu thành Quỷ Cưa Chainsaw Man với lưỡi cưa mọc ra từ cơ thể, gia nhập Đội Diệt Quỷ của Makima bí ẩn.','/covers/chainsaw-man-1.jpg',45000.00,1,1,'2026-09-21 09:47:04','2026-11-10 07:55:39'),(11,1,'Giả Kim Thuật Sư: Fullmetal Alchemist (Tập 1 - Hai Anh Em)','Hiromu Arakawa','978-604-2-18808-0','NXB Kim Đồng',2022,'Quy luật bất biến của Giả kim thuật: \"Trao đổi đồng đẳng\". Hai anh em Edward và Alphonse Elric vì muốn hồi sinh người mẹ quá cố đã phạm vào điều cấm kỵ của Thuật Chuyển Hóa Người, khiến Ed mất một cánh tay và một chân, còn Al bị tước đoạt toàn bộ thể xác. Hai anh em lên đường tìm kiếm Hòn Đá Phù Thủy để khôi phục lại cơ thể.','/covers/fullmetal-alchemist-1.jpg',50000.00,1,1,'2026-09-21 09:47:04','2026-11-10 07:55:39'),(13,7,'Harry Potter và Hòn Đá Phù Thủy (Tập 1)','J.K. Rowling','978-604-1-20512-3','NXB Trẻ',2022,'Sirius Black - tên tù nhân nguy hiểm khét tiếng đã vượt ngục Azkaban với mục tiêu duy nhất là săn lùng Harry Potter. Giám ngục Azkaban lượn lờ quanh lâu đài gieo rắc nỗi sợ hãi tột cùng. Một năm học nghẹt thở với Bản đồ Đạo tặc, Thần hộ mệnh Patronus và sự thật chấn động về cái chết của cha mẹ Harry.','/covers/harry-potter-1.jpg',165000.00,1,1,'2026-11-10 07:26:03','2026-11-10 07:41:36'),(14,7,'Harry Potter và Phòng Chứa Bí Mật (Tập 2)','J.K. Rowling','978-604-1-20513-0','NXB Trẻ',2022,'Năm học thứ hai tại Hogwarts đầy rẫy hiểm nguy với những lời cảnh báo rùng rợn viết bằng máu trên tường: \"Phòng chứa Bí mật đã mở ra\". Những học sinh gốc Muggle lần lượt bị hóa đá bí ẩn. Harry, Ron và Hermione phải dấn thân tìm ra sự thật về Người thừa kế Slytherin và con quái vật tử thần trong truyền thuyết ngàn năm.','/covers/harry-potter-2.jpg',145000.00,1,1,'2026-11-10 07:26:03','2026-11-10 07:26:33'),(15,7,'Harry Potter và Tên Tù Nhân Ngục Azkaban (Tập 3)','J.K. Rowling','978-604-1-20514-7','NXB Trẻ',2022,'Sirius Black - tên tù nhân nguy hiểm khét tiếng đã vượt ngục Azkaban với mục tiêu duy nhất là săn lùng Harry Potter. Giám ngục Azkaban lượn lờ quanh lâu đài gieo rắc nỗi sợ hãi tột cùng. Một năm học nghẹt thở với Bản đồ Đạo tặc, Thần hộ mệnh Patronus và sự thật chấn động về cái chết của cha mẹ Harry.','/covers/harry-potter-3.jpg',165000.00,1,1,'2026-11-10 07:26:03','2026-11-10 07:26:33'),(16,6,'Doraemon: Chú Mèo Máy Đến Từ Tương Lai (Tập 1)','Fujiko F. Fujio','978-604-2-28101-4','NXB Kim Đồng',2023,'Tập truyện đầu tiên chú mèo máy Doraemon chui lên từ ngăn kéo bàn học của cậu bé Nobita hậu đậu. Mang theo cỗ máy thời gian và chiếc túi thần kỳ chứa đầy bảo bối khoa học viễn tưởng từ thế kỷ 22 (Chong chóng tre, Cánh cửa thần kỳ, Bánh mì trí nhớ...), Doraemon trở thành người bạn tri kỷ không thể thay thế trong tuổi thơ của mọi thế hệ.','/covers/doraemon-1.jpg',30000.00,1,1,'2026-11-10 07:26:03','2026-11-10 07:41:36'),(17,9,'Thám Tử Lừng Danh Conan (Tập 1 - Thám Tử Teeny)','Gosho Aoyama','978-604-2-28202-8','NXB Kim Đồng',2023,'Tập đầu tiên mở màn cho hành trình phá án của thám tử trung học lừng danh Kudo Shinichi. Trong một lần theo dõi vụ tống tiền bí ẩn ở công viên Tropical Land, Shinichi bị Tổ chức Áo đen phục kích và ép uống loại thuốc độc APTX-4869 khiến cơ thể teo nhỏ thành học sinh lớp 1. Với thân phận mới Edogawa Conan, cậu âm thầm phá giải các vụ trọng án hóc búa!','/covers/conan-1.png',35000.00,1,1,'2026-11-10 07:26:33','2026-11-10 07:41:36'),(18,6,'One Piece: Đại Hải Tặc Mũ Rơm (Tập 1 - Romance Dawn: Bình Minh Phiêu Lưu)','Eiichiro Oda','978-604-2-28303-2','NXB Kim Đồng',2023,'Khởi đầu huyền thoại của bộ manga bán chạy nhất lịch sử thế giới! Monkey D. Luffy - cậu bé vô tình ăn phải Trái Ác Quỷ Gomu Gomu no Mi biến cơ thể thành người cao su. Mang theo chiếc mũ rơm do Tứ hoàng Shanks trao tặng, Luffy giương buồm ra khơi với ước mơ tìm kiếm kho báu vĩ đại One Piece và trở thành Vua Hải Tặc!','/covers/one-piece-1.jpg',35000.00,1,1,'2026-11-10 07:26:33','2026-11-10 07:41:36'),(19,8,'Hoàng Tử Bé (Le Petit Prince - Bản Dịch Mới Đầy Đủ Tranh Màu)','Antoine de Saint-Exupéry','978-604-2-20150-0','NXB Kim Đồng',2021,'Kiệt tác văn học thiếu nhi và triết lý sống được dịch ra nhiều thứ tiếng nhất hành tinh. Chuyến du hành xuyên các hành tinh của chàng hoàng tử bé tóc vàng và bài học sâu sắc về hoa hồng, con cáo và tình yêu thương: \"Người ta chỉ có thể nhìn thấy rõ ràng bằng trái tim; điều cốt lõi thì vô hình trong mắt trần\".','/covers/hoang-tu-be.jpg',85000.00,1,1,'2026-11-10 07:26:33','2026-11-10 07:41:36'),(33,6,'7 Viên Ngọc Rồng: Dragon Ball (Tập 1 - Son Goku và Những Người Bạn)','Akira Toriyama','978-604-2-11101-1','NXB Kim Đồng',2022,'Tập mở đầu của siêu phẩm manga huyền thoại thế giới do Akira Toriyama sáng tác. Cậu bé Son Goku có đuôi khỉ sống một mình trên núi sâu tình cờ gặp gỡ Bulma - cô gái thành phố đang trên hành trình tìm kiếm 7 Viên Ngọc Rồng để triệu hồi Rồng Thần ban điều ước. Cuộc phiêu lưu kỳ thú và hài hước chính thức bắt đầu!','/covers/dragon-ball-1.png',35000.00,1,1,'2026-11-10 07:41:36','2026-11-10 07:41:36'),(34,6,'Naruto: Huyền Thoại Làng Lá (Tập 1 - Uzumaki Naruto)','Masashi Kishimoto','978-604-2-12202-2','NXB Kim Đồng',2022,'Tập mở màn đầy cảm xúc về Uzumaki Naruto - cậu bé mồ côi mang trong mình phong ấn Cửu Vĩ Hồ Ly bị dân làng Konoha xa lánh. Vượt qua nỗi cô đơn và định kiến, Naruto không ngừng nỗ lực, kết bạn cùng Sasuke, Sakura dưới sự dẫn dắt của thầy Kakashi, kiên định trên con đường Ninja (Nhẫn đạo) để trở thành Hokage vĩ đại nhất!','/covers/naruto-1.jpg',35000.00,1,1,'2026-11-10 07:41:36','2026-11-10 07:41:36'),(35,6,'Thanh Gươm Diệt Quỷ: Kimetsu no Yaiba (Tập 1 - Tàn Khốc)','Koyoharu Gotouge','978-604-2-13303-3','NXB Kim Đồng',2023,'Hiện tượng anime/manga toàn cầu thời kỳ Taisho. Gia đình Tanjiro Kamado bị Chúa quỷ Kibutsuji Muzan tàn sát, người em gái Nezuko bị biến thành quỷ dữ nhưng vẫn giữ được chút nhân tính. Tanjiro quyết định gia nhập Sát Quỷ Đội, cầm thanh kiếm Nhật Luân Đao bước vào cuộc chiến sinh tử để chữa trị cho em gái và tiêu diệt loài quỷ khát máu.','/covers/demon-slayer-1.jpg',40000.00,1,1,'2026-11-10 07:41:36','2026-11-10 07:41:36'),(36,6,'Đại Chiến Titan: Attack on Titan (Tập 1 - Gửi Bạn 2000 Năm Sau)','Hajime Isayama','978-604-1-14404-4','NXB Trẻ',2022,'Thế giới nơi loài người phải sống sau ba bức tường thành khổng lồ để trốn chạy loài Titan ăn thịt người. Ngày nọ, Titan Đại Hình và Titan Thiết Giáp phá vỡ cổng thành Maria, cướp đi sinh mạng người mẹ của cậu bé Eren Yeager. Eren cùng Mikasa và Armin thề gia nhập Trinh Sát Đoàn để tiêu diệt tận gốc mọi Titan và giành lại tự do.','/covers/attack-on-titan-1.jpg',45000.00,1,1,'2026-11-10 07:41:36','2026-11-10 07:41:36'),(37,9,'Death Note: Cuốn Sổ Thiên Mệnh (Tập 1 - Chán Chường)','Tsugumi Ohba & Takeshi Obata','978-604-1-15505-5','NXB Trẻ',2021,'Tuyệt phẩm trinh thám đấu trí kinh điển. Yagami Raito - học sinh trung học thiên tài nhặt được cuốn sổ tử thần của Tử thần Ryuk: người bị ghi tên vào sổ sẽ chết. Raito quyết định dùng cuốn sổ để thanh lọc thế giới dưới danh xưng Kira, khởi đầu cho cuộc đọ sức trí tuệ đỉnh cao nghẹt thở với vị thám tử lập dị thiên tài L.','/covers/death-note-1.jpg',45000.00,1,1,'2026-11-10 07:41:36','2026-11-10 07:41:36'),(38,6,'Spy x Family: Gia Đình Điệp Viên (Tập 1 - Sứ Mệnh Strix)','Tatsuya Endo','978-604-2-16606-6','NXB Kim Đồng',2023,'Bộ truyện manga hài hước ấm áp gây sốt toàn thế giới. Chàng điệp viên siêu hạng Twilight phải tạo dựng một gia đình giả để tiếp cận mục tiêu chính trị. Điều anh không ngờ là cô vợ Yor Briar lại là sát thủ máu lạnh, còn cô con gái nuôi Anya là nhà ngoại cảm có khả năng đọc suy nghĩ của người khác! Ba con người với ba thân phận bí mật cùng chung sống dưới một mái nhà.','/covers/spy-family-1.jpg',40000.00,1,1,'2026-11-10 07:41:36','2026-11-10 07:41:36'),(39,6,'Chú Thuật Hồi Chiến: Jujutsu Kaisen (Tập 1 - Ryomen Sukuna)','Gege Akutami','978-604-2-17707-7','NXB Kim Đồng',2023,'Học sinh trung học Yuji Itadori sở hữu thể chất phi thường tình cờ nuốt phải ngón tay bị nguyền rủa của Vua Chú Thuật Ryomen Sukuna để cứu bạn bè. Dưới sự bảo hộ của thầy Gojo Satoru, Yuji chuyển đến Trường Chuyên Chú Thuật Tokyo, bước vào thế giới trừ tà khốc liệt để tìm kiếm các ngón tay còn lại trước khi đối mặt án tử hình.','/covers/jujutsu-kaisen-1.jpg',40000.00,1,1,'2026-11-10 07:41:36','2026-11-10 07:41:36');
/*!40000 ALTER TABLE `books` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `borrow_items`
--

DROP TABLE IF EXISTS `borrow_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `borrow_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `borrow_ticket_id` bigint unsigned NOT NULL,
  `book_copy_id` bigint unsigned NOT NULL,
  `due_date` date DEFAULT NULL,
  `returned_at` timestamp NULL DEFAULT NULL,
  `late_fee` decimal(12,2) NOT NULL DEFAULT '0.00',
  `status` enum('borrowed','returned','lost') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'borrowed',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `borrow_items_borrow_ticket_id_foreign` (`borrow_ticket_id`),
  KEY `borrow_items_book_copy_id_foreign` (`book_copy_id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `borrow_items`
--

LOCK TABLES `borrow_items` WRITE;
/*!40000 ALTER TABLE `borrow_items` DISABLE KEYS */;
INSERT INTO `borrow_items` VALUES (1,1,194,'2026-12-09',NULL,0.00,'borrowed','2026-11-25 08:20:25','2026-11-25 08:20:25');
/*!40000 ALTER TABLE `borrow_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `borrow_tickets`
--

DROP TABLE IF EXISTS `borrow_tickets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `borrow_tickets` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `reader_id` bigint unsigned NOT NULL,
  `librarian_id` bigint unsigned DEFAULT NULL,
  `status` enum('pending','approved','borrowed','returned','overdue','cancelled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `borrow_date` date DEFAULT NULL,
  `due_date` date DEFAULT NULL,
  `returned_date` date DEFAULT NULL,
  `renewed_count` int NOT NULL DEFAULT '0',
  `total_late_fee` decimal(12,2) NOT NULL DEFAULT '0.00',
  `notes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `borrow_tickets_reader_id_foreign` (`reader_id`),
  KEY `borrow_tickets_librarian_id_foreign` (`librarian_id`),
  KEY `idx_borrow_tickets_reader_status` (`reader_id`,`status`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `borrow_tickets`
--

LOCK TABLES `borrow_tickets` WRITE;
/*!40000 ALTER TABLE `borrow_tickets` DISABLE KEYS */;
INSERT INTO `borrow_tickets` VALUES (1,4,NULL,'pending','2026-11-25','2026-12-09',NULL,0,0.00,NULL,'2026-11-25 08:20:25','2026-11-25 08:20:25');
/*!40000 ALTER TABLE `borrow_tickets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache`
--

DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache` (
  `key` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache`
--

LOCK TABLES `cache` WRITE;
/*!40000 ALTER TABLE `cache` DISABLE KEYS */;
INSERT INTO `cache` VALUES ('laravel-cache-books:1:available_copies','i:5;',1791801504),('laravel-cache-books:1:sale_stock','i:13;',1791801504),('laravel-cache-books:10:available_copies','i:2;',1791801504),('laravel-cache-books:10:sale_stock','i:15;',1791801504),('laravel-cache-books:11:available_copies','i:4;',1791801504),('laravel-cache-books:11:sale_stock','i:15;',1791801504),('laravel-cache-books:12:available_copies','i:3;',1791801504),('laravel-cache-books:12:sale_stock','i:10;',1791801504),('laravel-cache-books:13:available_copies','i:3;',1791801504),('laravel-cache-books:13:sale_stock','i:10;',1791801504),('laravel-cache-books:14:available_copies','i:3;',1791801504),('laravel-cache-books:14:sale_stock','i:10;',1791801504),('laravel-cache-books:15:available_copies','i:3;',1791801504),('laravel-cache-books:15:sale_stock','i:9;',1791801504),('laravel-cache-books:16:available_copies','i:2;',1790071904),('laravel-cache-books:16:sale_stock','i:5;',1790071904),('laravel-cache-books:17:available_copies','i:3;',1791801504),('laravel-cache-books:17:sale_stock','i:10;',1791801504),('laravel-cache-books:18:available_copies','i:2;',1791801943),('laravel-cache-books:18:sale_stock','i:9;',1791801943),('laravel-cache-books:2:available_copies','i:2;',1791801504),('laravel-cache-books:2:sale_stock','i:2;',1791801504),('laravel-cache-books:3:available_copies','i:4;',1791801504),('laravel-cache-books:3:sale_stock','i:10;',1791801504),('laravel-cache-books:4:available_copies','i:6;',1791801504),('laravel-cache-books:4:sale_stock','i:25;',1791801504),('laravel-cache-books:5:available_copies','i:5;',1791801504),('laravel-cache-books:5:sale_stock','i:30;',1791801504),('laravel-cache-books:6:available_copies','i:4;',1791801504),('laravel-cache-books:6:sale_stock','i:18;',1791801504),('laravel-cache-books:7:available_copies','i:6;',1791801504),('laravel-cache-books:7:sale_stock','i:30;',1791801504),('laravel-cache-books:8:available_copies','i:4;',1791801504),('laravel-cache-books:8:sale_stock','i:19;',1791801504),('laravel-cache-books:9:available_copies','i:5;',1791801504),('laravel-cache-books:9:sale_stock','i:22;',1791801504),('laravel-cache-categories:all','a:6:{i:0;a:7:{s:2:\"id\";i:1;s:4:\"name\";s:23:\"Công nghệ thông tin\";s:4:\"slug\";s:19:\"cong-nghe-thong-tin\";s:11:\"description\";s:47:\"Sách Lập trình, Cơ sở dữ liệu và AI\";s:10:\"created_at\";s:27:\"2026-09-21T09:47:04.000000Z\";s:10:\"updated_at\";s:27:\"2026-09-21T09:47:04.000000Z\";s:11:\"books_count\";i:4;}i:1;a:7:{s:2:\"id\";i:2;s:4:\"name\";s:27:\"Văn học & Nghệ thuật\";s:4:\"slug\";s:18:\"van-hoc-nghe-thuat\";s:11:\"description\";s:58:\"Các tác phẩm văn học kinh điển và hiện đại\";s:10:\"created_at\";s:27:\"2026-09-21T09:47:04.000000Z\";s:10:\"updated_at\";s:27:\"2026-09-21T09:47:04.000000Z\";s:11:\"books_count\";i:3;}i:2;a:7:{s:2:\"id\";i:3;s:4:\"name\";s:24:\"Kinh tế & Quản trị\";s:4:\"slug\";s:16:\"kinh-te-quan-tri\";s:11:\"description\";s:56:\"Quản trị kinh doanh, tài chính và khởi nghiệp\";s:10:\"created_at\";s:27:\"2026-09-21T09:47:04.000000Z\";s:10:\"updated_at\";s:27:\"2026-09-21T09:47:04.000000Z\";s:11:\"books_count\";i:2;}i:3;a:7:{s:2:\"id\";i:4;s:4:\"name\";s:28:\"Tâm lý & Kỹ năng sống\";s:4:\"slug\";s:19:\"tam-ly-ky-nang-song\";s:11:\"description\";s:50:\"Phát triển bản thân, tư duy và giao tiếp\";s:10:\"created_at\";s:27:\"2026-09-21T09:47:04.000000Z\";s:10:\"updated_at\";s:27:\"2026-09-21T09:47:04.000000Z\";s:11:\"books_count\";i:2;}i:4;a:7:{s:2:\"id\";i:5;s:4:\"name\";s:26:\"Lịch sử & Lược sử\";s:4:\"slug\";s:15:\"lich-su-luoc-su\";s:11:\"description\";s:51:\"Lịch sử văn minh nhân loại và thế giới\";s:10:\"created_at\";s:27:\"2026-09-21T09:47:04.000000Z\";s:10:\"updated_at\";s:27:\"2026-09-21T09:47:04.000000Z\";s:11:\"books_count\";i:2;}i:5;a:7:{s:2:\"id\";i:6;s:4:\"name\";s:3:\"xxx\";s:4:\"slug\";s:3:\"xxx\";s:11:\"description\";s:3:\"xxx\";s:10:\"created_at\";s:27:\"2026-09-22T09:05:01.000000Z\";s:10:\"updated_at\";s:27:\"2026-09-22T09:05:01.000000Z\";s:11:\"books_count\";i:4;}}',1791884303);
/*!40000 ALTER TABLE `cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache_locks`
--

DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache_locks` (
  `key` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_locks_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache_locks`
--

LOCK TABLES `cache_locks` WRITE;
/*!40000 ALTER TABLE `cache_locks` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache_locks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `categories_slug_unique` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Truyện Tranh Shonen & Hành Động','truyen-tranh-shonen','Manga hành động, siêu anh hùng và phiêu lưu Shonen Jump kinh điển','2026-09-21 09:47:04','2026-11-10 07:55:39'),(3,'Truyện & Manga Thể Thao Học Đường','manga-the-thao-hoc-duong','Manga thể thao, thanh xuân học đường và đam mê nhiệt huyết','2026-09-21 09:47:04','2026-11-10 07:55:39'),(4,'Truyện Siêu Nhiên & Ngạ Quỷ','truyen-sieu-nhien','Truyện tranh bóng tối, thợ săn quỷ và siêu nhiên kỳ bí','2026-09-21 09:47:04','2026-11-10 07:55:39'),(6,'Truyện Tranh Anime / Manga Nhật Bản','truyen-tranh-anime-manga','Những bộ anime/manga lớn nhất: Dragon Ball, One Piece, Conan, Doraemon, Naruto','2026-09-22 09:05:01','2026-11-10 07:55:39'),(7,'Truyện Phép Thuật & Kỳ Ảo (Fantasy)','truyen-phep-thuat-ky-ao','Thế giới phù thủy Hogwarts, Chúa nhẫn và ma thuật kỳ diệu','2026-11-10 07:26:03','2026-11-10 07:55:39'),(8,'Truyện Thiếu Nhi & Đồng Thoại Tuổi Thơ','truyen-thieu-nhi-dong-thoai','Truyện thiếu nhi, đồng thoại quê hương và tuổi học trò mộng mơ','2026-11-10 07:26:03','2026-11-10 07:55:39'),(9,'Truyện Trinh Thám & Đấu Trí','truyen-trinh-tham-pha-an','Tiểu thuyết trinh thám đấu trí và suy luận phá án đỉnh cao','2026-11-10 07:26:03','2026-11-10 07:55:39');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `daily_quest_claims`
--

DROP TABLE IF EXISTS `daily_quest_claims`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `daily_quest_claims` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `quest_key` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `claim_date` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reward_stones` int DEFAULT '0',
  `reward_exp` int DEFAULT '0',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_quest_date` (`user_id`,`quest_key`,`claim_date`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `daily_quest_claims`
--

LOCK TABLES `daily_quest_claims` WRITE;
/*!40000 ALTER TABLE `daily_quest_claims` DISABLE KEYS */;
INSERT INTO `daily_quest_claims` VALUES (1,4,'read_chapter','2026-11-25',20,30,'2026-11-25 08:20:25');
/*!40000 ALTER TABLE `daily_quest_claims` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `deliveries`
--

DROP TABLE IF EXISTS `deliveries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `deliveries` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint unsigned NOT NULL,
  `tracking_number` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `carrier` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'VNPost Express',
  `status` enum('pending','picking','shipping','delivered','failed') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `shipped_at` timestamp NULL DEFAULT NULL,
  `delivered_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `deliveries_tracking_number_unique` (`tracking_number`),
  KEY `deliveries_order_id_foreign` (`order_id`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `deliveries`
--

LOCK TABLES `deliveries` WRITE;
/*!40000 ALTER TABLE `deliveries` DISABLE KEYS */;
INSERT INTO `deliveries` VALUES (1,1,'VNPOST-48065128','VNPost Express','delivered','2026-09-20 21:47:04','2026-09-22 06:50:22','2026-09-21 09:47:04','2026-09-22 06:50:22'),(2,2,'VNP-92834915','VNPost Express','pending',NULL,NULL,'2026-09-22 08:06:17','2026-09-22 08:06:17'),(3,3,'VNP-71419055','VNPost Express','pending',NULL,NULL,'2026-09-22 08:20:36','2026-09-22 08:20:36'),(4,4,'VNP-88366007','VNPost Express','shipping','2026-09-22 08:44:58',NULL,'2026-09-22 08:34:02','2026-09-22 08:44:58'),(5,5,'VNP-70079296','VNPost Express','picking','2026-09-22 08:44:56',NULL,'2026-09-22 08:34:45','2026-09-22 08:44:58'),(6,6,'VNP-69412564','VNPost Express','pending',NULL,NULL,'2026-09-22 08:36:34','2026-09-22 08:36:34'),(7,7,'VNP-84357740','VNPost Express','shipping','2026-09-22 08:44:54',NULL,'2026-09-22 08:43:36','2026-09-22 08:44:54'),(8,8,'VNP-37421811','VNPost Express','pending',NULL,NULL,'2026-09-22 08:45:16','2026-09-22 08:45:16'),(9,9,'VNP-42524172','VNPost Express','pending',NULL,NULL,'2026-09-22 08:46:11','2026-09-22 08:46:11'),(10,10,'VNP-49808403','VNPost Express','pending',NULL,NULL,'2026-09-22 08:49:31','2026-09-22 08:49:31'),(11,11,'VNP-68617919','VNPost Express','pending',NULL,NULL,'2026-09-22 08:49:44','2026-09-22 08:49:44'),(12,12,'VNP-66494260','VNPost Express','pending',NULL,NULL,'2026-09-22 08:49:51','2026-09-22 08:49:51'),(13,13,'VNP-25210278','VNPost Express','pending',NULL,NULL,'2026-09-22 08:54:15','2026-09-22 08:54:15'),(14,14,'VNP-47943318','VNPost Express','delivered',NULL,'2026-09-26 08:13:31','2026-09-22 08:55:30','2026-09-26 08:13:31'),(15,15,'VNP-31672785','VNPost Express','delivered',NULL,'2026-09-26 08:13:28','2026-09-22 09:03:49','2026-09-26 08:13:28'),(16,16,'VNP-73429460','VNPost Express','pending',NULL,NULL,'2026-09-26 08:20:03','2026-09-26 08:20:03'),(17,17,'VNP-45121432','VNPost Express','pending',NULL,NULL,'2026-10-12 09:45:43','2026-10-12 09:45:43'),(18,18,'VNP-0PJFNWYR','VNPost Express','pending',NULL,NULL,'2026-11-25 08:21:33','2026-11-25 08:21:33');
/*!40000 ALTER TABLE `deliveries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `delivery_histories`
--

DROP TABLE IF EXISTS `delivery_histories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `delivery_histories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `delivery_id` bigint unsigned NOT NULL,
  `status` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `note` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `location` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `delivery_histories_delivery_id_foreign` (`delivery_id`)
) ENGINE=InnoDB AUTO_INCREMENT=39 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `delivery_histories`
--

LOCK TABLES `delivery_histories` WRITE;
/*!40000 ALTER TABLE `delivery_histories` DISABLE KEYS */;
INSERT INTO `delivery_histories` VALUES (1,1,'picking','Đã tiếp nhận đơn hàng từ người gửi','Kho Bưu điện TP.HCM','2026-09-21 09:47:04','2026-09-21 09:47:04'),(2,1,'shipping','Đang trên đường vận chuyển đến người nhận','Bưu cục Quận 1','2026-09-21 09:47:04','2026-09-21 09:47:04'),(3,1,'shipping','Thủ thư cập nhật trạng thái: shipping','Kho Bưu cục Thư Viện','2026-09-22 06:50:18','2026-09-22 06:50:18'),(4,1,'shipping','Thủ thư cập nhật trạng thái: shipping','Kho Bưu cục Thư Viện','2026-09-22 06:50:19','2026-09-22 06:50:19'),(5,1,'picking','Thủ thư cập nhật trạng thái: picking','Kho Bưu cục Thư Viện','2026-09-22 06:50:20','2026-09-22 06:50:20'),(6,1,'delivered','Thủ thư cập nhật trạng thái: delivered','Kho Bưu cục Thư Viện','2026-09-22 06:50:20','2026-09-22 06:50:20'),(7,1,'delivered','Thủ thư cập nhật trạng thái: delivered','Kho Bưu cục Thư Viện','2026-09-22 06:50:22','2026-09-22 06:50:22'),(8,1,'delivered','Thủ thư cập nhật trạng thái: delivered','Kho Bưu cục Thư Viện','2026-09-22 06:50:22','2026-09-22 06:50:22'),(9,1,'delivered','Thủ thư cập nhật trạng thái: delivered','Kho Bưu cục Thư Viện','2026-09-22 06:50:22','2026-09-22 06:50:22'),(10,2,'pending','Đơn hàng vừa được tạo (Chờ tiếp nhận từ thư viện)','Thư viện trung tâm','2026-09-22 08:06:17','2026-09-22 08:06:17'),(11,3,'pending','Đơn hàng vừa được tạo (Chờ tiếp nhận từ thư viện)','Thư viện trung tâm','2026-09-22 08:20:36','2026-09-22 08:20:36'),(12,4,'pending','Đơn hàng vừa được tạo (Chờ tiếp nhận từ thư viện)','Thư viện trung tâm','2026-09-22 08:34:02','2026-09-22 08:34:02'),(13,5,'pending','Đơn hàng vừa được tạo (Chờ tiếp nhận từ thư viện)','Thư viện trung tâm','2026-09-22 08:34:45','2026-09-22 08:34:45'),(14,6,'pending','Đơn hàng vừa được tạo (Chờ tiếp nhận từ thư viện)','Thư viện trung tâm','2026-09-22 08:36:34','2026-09-22 08:36:34'),(15,7,'pending','Đơn hàng vừa được tạo (Chờ tiếp nhận từ thư viện)','Thư viện trung tâm','2026-09-22 08:43:36','2026-09-22 08:43:36'),(16,7,'shipping','Thủ thư cập nhật trạng thái: shipping','Kho Bưu cục Thư Viện','2026-09-22 08:44:54','2026-09-22 08:44:54'),(17,7,'shipping','Thủ thư cập nhật trạng thái: shipping','Kho Bưu cục Thư Viện','2026-09-22 08:44:55','2026-09-22 08:44:55'),(18,5,'shipping','Thủ thư cập nhật trạng thái: shipping','Kho Bưu cục Thư Viện','2026-09-22 08:44:56','2026-09-22 08:44:56'),(19,5,'picking','Thủ thư cập nhật trạng thái: picking','Kho Bưu cục Thư Viện','2026-09-22 08:44:58','2026-09-22 08:44:58'),(20,4,'shipping','Thủ thư cập nhật trạng thái: shipping','Kho Bưu cục Thư Viện','2026-09-22 08:44:58','2026-09-22 08:44:58'),(21,4,'shipping','Thủ thư cập nhật trạng thái: shipping','Kho Bưu cục Thư Viện','2026-09-22 08:44:59','2026-09-22 08:44:59'),(22,8,'pending','Đơn hàng vừa được tạo (Chờ tiếp nhận từ thư viện)','Thư viện trung tâm','2026-09-22 08:45:16','2026-09-22 08:45:16'),(23,9,'pending','Đơn hàng vừa được tạo (Chờ tiếp nhận từ thư viện)','Thư viện trung tâm','2026-09-22 08:46:11','2026-09-22 08:46:11'),(24,10,'pending','Đơn hàng vừa được tạo (Chờ tiếp nhận từ thư viện)','Thư viện trung tâm','2026-09-22 08:49:31','2026-09-22 08:49:31'),(25,11,'pending','Đơn hàng vừa được tạo (Chờ tiếp nhận từ thư viện)','Thư viện trung tâm','2026-09-22 08:49:44','2026-09-22 08:49:44'),(26,12,'pending','Đơn hàng vừa được tạo (Chờ tiếp nhận từ thư viện)','Thư viện trung tâm','2026-09-22 08:49:51','2026-09-22 08:49:51'),(27,13,'pending','Đơn hàng vừa được tạo (Chờ tiếp nhận từ thư viện)','Thư viện trung tâm','2026-09-22 08:54:15','2026-09-22 08:54:15'),(28,14,'pending','Đơn hàng vừa được tạo (Chờ tiếp nhận từ thư viện)','Thư viện trung tâm','2026-09-22 08:55:30','2026-09-22 08:55:30'),(29,15,'pending','Đơn hàng vừa được tạo (Chờ tiếp nhận từ thư viện)','Thư viện trung tâm','2026-09-22 09:03:49','2026-09-22 09:03:49'),(30,15,'delivered','Thủ thư cập nhật trạng thái: delivered','Kho Bưu cục Thư Viện','2026-09-26 08:13:28','2026-09-26 08:13:28'),(31,14,'delivered','Thủ thư cập nhật trạng thái: delivered','Kho Bưu cục Thư Viện','2026-09-26 08:13:30','2026-09-26 08:13:30'),(32,14,'delivered','Thủ thư cập nhật trạng thái: delivered','Kho Bưu cục Thư Viện','2026-09-26 08:13:31','2026-09-26 08:13:31'),(33,16,'pending','Đơn hàng vừa được tạo (Chờ tiếp nhận từ thư viện)','Thư viện trung tâm','2026-09-26 08:20:03','2026-09-26 08:20:03'),(34,17,'pending','Đơn hàng vừa được tạo (Chờ tiếp nhận từ thư viện)','Thư viện trung tâm','2026-10-12 09:45:43','2026-10-12 09:45:43'),(35,18,'Đơn hàng đã được tạo','Hệ thống đang chuẩn bị sách để đóng gói','Kho trung tâm','2026-11-04 07:16:08','2026-11-04 07:16:08'),(36,19,'Đơn hàng đã được tạo','Hệ thống đang chuẩn bị sách để đóng gói','Kho trung tâm','2026-11-04 07:44:18','2026-11-04 07:44:18'),(37,20,'Đơn hàng đã được tạo','Hệ thống đang chuẩn bị sách để đóng gói','Kho trung tâm','2026-11-04 07:48:25','2026-11-04 07:48:25'),(38,21,'Đơn hàng đã được tạo','Hệ thống đang chuẩn bị sách để đóng gói','Kho trung tâm','2026-11-09 13:57:43','2026-11-09 13:57:43');
/*!40000 ALTER TABLE `delivery_histories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `email_logs`
--

DROP TABLE IF EXISTS `email_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `email_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `reader_id` bigint unsigned NOT NULL,
  `type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `subject` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `email_logs_reader_id_foreign` (`reader_id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `email_logs`
--

LOCK TABLES `email_logs` WRITE;
/*!40000 ALTER TABLE `email_logs` DISABLE KEYS */;
INSERT INTO `email_logs` VALUES (1,3,'due_soon','[THƯ VIỆN ONLINE] Nhắc nhở hạn trả sách mượn trước 2 ngày','Kính gửi độc giả Trần Thị Độc Giả,\n\nBạn có 1 phiếu mượn sách sắp đến hạn trả vào ngày 30/09/2026.\nVui lòng tự gia hạn online 01 lần (+7 ngày) hoặc trả sách tại quầy trước hạn để tránh phát sinh phí phạt.','2026-09-21 09:47:04','2026-09-21 09:47:04'),(2,4,'overdue','[CẢNH BÁO QUÁ HẠN] Nhắc nợ phí phạt trễ hạn mượn sách','Kính gửi độc giả Lê Minh Tuấn,\n\nPhiếu mượn #2 của bạn đã quá hạn 4 ngày.\nTổng phí phạt phát sinh hiện tại: 20,000 VND.\nVui lòng thanh toán trực tuyến qua MoMo hoặc đến quầy hoàn trả sách.','2026-09-21 09:47:04','2026-09-21 09:47:04'),(3,3,'reminder','hello','memaybeo','2026-09-23 06:18:44','2026-09-23 06:18:44'),(4,4,'reminder','hello','memaybeo','2026-09-23 06:18:47','2026-09-23 06:18:47'),(5,5,'reminder','hello','memaybeo','2026-09-23 06:18:47','2026-09-23 06:18:47'),(6,3,'general','✅ [Xác Nhận Thanh Toán] Giao dịch PAY-SUGT8C3U đã hoàn tất','Hệ thống Cổng thanh toán Tự động VietQR đã nhận được khoản thanh toán 125.000 VNĐ cho mã giao dịch PAY-SUGT8C3U.\nĐơn hàng / Phí phạt của bạn đã được gạch nợ tự động.\nCảm ơn bạn đã sử dụng dịch vụ Thư Viện Tri Thức Số!','2026-11-04 07:44:24','2026-11-04 07:44:24'),(7,3,'general','✅ [Xác Nhận Thanh Toán] Giao dịch PAY-7CR7LJGG đã hoàn tất','Hệ thống Cổng thanh toán Tự động VietQR đã nhận được khoản thanh toán 118.000 VNĐ cho mã giao dịch PAY-7CR7LJGG.\nĐơn hàng / Phí phạt của bạn đã được gạch nợ tự động.\nCảm ơn bạn đã sử dụng dịch vụ Thư Viện Tri Thức Số!','2026-11-04 07:49:02','2026-11-04 07:49:02');
/*!40000 ALTER TABLE `email_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `failed_jobs`
--

DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `failed_jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`),
  KEY `failed_jobs_connection_queue_failed_at_index` (`connection`,`queue`,`failed_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `failed_jobs`
--

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_batches`
--

DROP TABLE IF EXISTS `job_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_batches` (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int NOT NULL,
  `pending_jobs` int NOT NULL,
  `failed_jobs` int NOT NULL,
  `failed_job_ids` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `cancelled_at` int DEFAULT NULL,
  `created_at` int NOT NULL,
  `finished_at` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_batches`
--

LOCK TABLES `job_batches` WRITE;
/*!40000 ALTER TABLE `job_batches` DISABLE KEYS */;
/*!40000 ALTER TABLE `job_batches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jobs`
--

DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` smallint unsigned NOT NULL,
  `reserved_at` int unsigned DEFAULT NULL,
  `available_at` int unsigned NOT NULL,
  `created_at` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'0001_01_01_000000_create_users_table',1),(2,'0001_01_01_000001_create_cache_table',1),(3,'0001_01_01_000002_create_jobs_table',1),(4,'2026_01_01_000001_create_categories_table',1),(5,'2026_01_01_000002_create_books_table',1),(6,'2026_01_01_000003_create_book_copies_table',1),(7,'2026_01_01_000004_create_book_inventories_table',1),(8,'2026_01_01_000005_create_borrow_tickets_table',1),(9,'2026_01_01_000006_create_borrow_items_table',1),(10,'2026_01_01_000007_create_orders_table',1),(11,'2026_01_01_000008_create_order_items_table',1),(12,'2026_01_01_000009_create_payments_table',1),(13,'2026_01_01_000010_create_deliveries_table',1),(14,'2026_01_01_000011_create_delivery_histories_table',1),(15,'2026_01_01_000012_create_system_configs_table',1),(16,'2026_01_01_000013_create_book_reviews_table',1),(17,'2026_01_01_000014_create_wishlists_table',1),(18,'2026_01_01_000015_create_email_logs_table',1),(19,'2026_09_13_162451_create_personal_access_tokens_table',1),(20,'2026_01_01_000016_create_book_reservations_table',2),(21,'2026_01_01_000017_add_is_active_to_users_table',3),(22,'2026_09_22_082205_add_approval_fields_to_payments_table',4);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint unsigned NOT NULL,
  `book_id` bigint unsigned NOT NULL,
  `quantity` int NOT NULL,
  `unit_price` decimal(12,2) NOT NULL,
  `subtotal` decimal(12,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `order_items_order_id_foreign` (`order_id`),
  KEY `order_items_book_id_foreign` (`book_id`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,1,1,1,250000.00,250000.00,'2026-09-21 09:47:04','2026-09-21 09:47:04'),(2,2,2,1,320000.00,320000.00,'2026-09-22 08:06:17','2026-09-22 08:06:17'),(3,3,2,1,320000.00,320000.00,'2026-09-22 08:20:36','2026-09-22 08:20:36'),(4,4,2,1,320000.00,320000.00,'2026-09-22 08:34:02','2026-09-22 08:34:02'),(5,5,2,1,320000.00,320000.00,'2026-09-22 08:34:45','2026-09-22 08:34:45'),(6,6,2,1,320000.00,320000.00,'2026-09-22 08:36:34','2026-09-22 08:36:34'),(7,7,3,1,290000.00,290000.00,'2026-09-22 08:43:36','2026-09-22 08:43:36'),(8,8,1,1,250000.00,250000.00,'2026-09-22 08:45:16','2026-09-22 08:45:16'),(9,9,2,1,320000.00,320000.00,'2026-09-22 08:46:11','2026-09-22 08:46:11'),(10,10,3,1,290000.00,290000.00,'2026-09-22 08:49:31','2026-09-22 08:49:31'),(11,11,8,1,88000.00,88000.00,'2026-09-22 08:49:44','2026-09-22 08:49:44'),(12,12,11,1,195000.00,195000.00,'2026-09-22 08:49:51','2026-09-22 08:49:51'),(13,13,1,1,250000.00,250000.00,'2026-09-22 08:54:15','2026-09-22 08:54:15'),(14,14,2,1,320000.00,320000.00,'2026-09-22 08:55:30','2026-09-22 08:55:30'),(15,15,2,1,320000.00,320000.00,'2026-09-22 09:03:49','2026-09-22 09:03:49'),(16,16,15,1,150000.00,150000.00,'2026-09-26 08:20:03','2026-09-26 08:20:03'),(17,17,18,1,120000.00,120000.00,'2026-10-12 09:45:43','2026-10-12 09:45:43'),(18,18,18,2,35000.00,70000.00,'2026-11-25 08:21:33','2026-11-25 08:21:33');
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `reader_id` bigint unsigned NOT NULL,
  `order_number` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_amount` decimal(12,2) NOT NULL,
  `shipping_fee` decimal(12,2) NOT NULL DEFAULT '0.00',
  `payment_status` enum('pending','paid','failed') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `order_status` enum('pending','processing','shipping','completed','cancelled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `shipping_address` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `recipient_name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `recipient_phone` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `notes` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `voucher_code` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `discount_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`id`),
  UNIQUE KEY `orders_order_number_unique` (`order_number`),
  KEY `orders_reader_id_foreign` (`reader_id`),
  KEY `idx_orders_reader_status` (`reader_id`,`order_status`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,3,'ORD-F0I8XZSY',280000.00,30000.00,'paid','processing','123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh','Trần Thị Độc Giả','0987654321','Giao vào giờ hành chính','2026-09-21 09:47:04','2026-09-22 08:33:43',NULL,0.00),(2,1,'ORD-ISCXDFSV',350000.00,30000.00,'paid','processing','Thành phố Hồ Chí Minh','Quản trị viên Hệ thống','0901234567',NULL,'2026-09-22 08:06:17','2026-09-22 08:06:43',NULL,0.00),(3,3,'ORD-JKY7FJ3G',350000.00,30000.00,'pending','pending','123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh','Trần Thị Độc Giả','0987654321',NULL,'2026-09-22 08:20:36','2026-09-22 08:20:36',NULL,0.00),(4,1,'ORD-LNSZPKQG',350000.00,30000.00,'pending','shipping','Thành phố Hồ Chí Minh','Quản trị viên Hệ thống','0901234567',NULL,'2026-09-22 08:34:02','2026-09-22 08:44:58',NULL,0.00),(5,3,'ORD-NWHSQWHN',350000.00,30000.00,'pending','processing','123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh','Trần Thị Độc Giả','0987654321',NULL,'2026-09-22 08:34:45','2026-09-22 08:44:58',NULL,0.00),(6,3,'ORD-QITWJWZG',350000.00,30000.00,'pending','pending','123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh','Trần Thị Độc Giả','0987654321',NULL,'2026-09-22 08:36:34','2026-09-22 08:36:34',NULL,0.00),(7,3,'ORD-J1RSFCFE',320000.00,30000.00,'paid','shipping','123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh','Trần Thị Độc Giả','0987654321',NULL,'2026-09-22 08:43:36','2026-09-22 08:44:54',NULL,0.00),(8,3,'ORD-4LBDHM2A',280000.00,30000.00,'paid','processing','123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh','Trần Thị Độc Giả','0987654321',NULL,'2026-09-22 08:45:16','2026-09-22 08:46:39',NULL,0.00),(9,3,'ORD-FAJSNH14',350000.00,30000.00,'paid','processing','123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh','Trần Thị Độc Giả','0987654321',NULL,'2026-09-22 08:46:11','2026-09-22 08:46:42',NULL,0.00),(10,3,'ORD-HROOLSCH',320000.00,30000.00,'paid','processing','123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh','Trần Thị Độc Giả','0987654321',NULL,'2026-09-22 08:49:31','2026-09-22 08:53:54',NULL,0.00),(11,3,'ORD-U1IGYMD3',118000.00,30000.00,'pending','pending','123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh','Trần Thị Độc Giả','0987654321',NULL,'2026-09-22 08:49:43','2026-09-22 08:49:44',NULL,0.00),(12,3,'ORD-GP6OAKFW',225000.00,30000.00,'pending','pending','123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh','Trần Thị Độc Giả','0987654321',NULL,'2026-09-22 08:49:51','2026-09-22 08:49:51',NULL,0.00),(13,3,'ORD-WONDMEFS',280000.00,30000.00,'paid','processing','123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh','Trần Thị Độc Giả','0987654321',NULL,'2026-09-22 08:54:15','2026-09-22 08:55:50',NULL,0.00),(14,3,'ORD-2G6FBQTD',350000.00,30000.00,'pending','completed','123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh','Trần Thị Độc Giả','0987654321',NULL,'2026-09-22 08:55:30','2026-09-26 08:13:31',NULL,0.00),(15,3,'ORD-COMFEOE8',350000.00,30000.00,'paid','completed','123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh','Trần Thị Độc Giả','0987654321',NULL,'2026-09-22 09:03:49','2026-09-26 08:13:28',NULL,0.00),(16,3,'ORD-IKQY8R7E',180000.00,30000.00,'pending','pending','123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh','Trần Thị Độc Giả','0987654321',NULL,'2026-09-26 08:20:03','2026-09-26 08:20:03',NULL,0.00),(17,3,'ORD-UV0JDXSC',150000.00,30000.00,'pending','pending','123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh','Trần Thị Độc Giả','0987654321',NULL,'2026-10-12 09:45:43','2026-10-12 09:45:43',NULL,0.00),(18,4,'ORD-HZJLB2',85000.00,30000.00,'pending','pending','45 Nguyễn Huệ, Q1','Lê Minh Tuấn','0912345678',NULL,'2026-11-25 08:21:33','2026-11-25 08:21:33','MANGA15K-O1MU',15000.00);
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `payable_type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payable_id` bigint unsigned NOT NULL,
  `reader_id` bigint unsigned NOT NULL,
  `approved_by` bigint unsigned DEFAULT NULL,
  `payment_method` enum('momo','bank_transfer') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `transaction_code` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL,
  `status` enum('pending','success','failed') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `raw_payload` json DEFAULT NULL,
  `paid_at` timestamp NULL DEFAULT NULL,
  `transfer_confirmed_at` timestamp NULL DEFAULT NULL,
  `approved_at` timestamp NULL DEFAULT NULL,
  `note` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `payments_transaction_code_unique` (`transaction_code`),
  KEY `payments_reader_id_foreign` (`reader_id`),
  KEY `payments_approved_by_foreign` (`approved_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `personal_access_tokens`
--

DROP TABLE IF EXISTS `personal_access_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `personal_access_tokens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tokenable_id` bigint unsigned NOT NULL,
  `name` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `abilities` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  KEY `personal_access_tokens_expires_at_index` (`expires_at`)
) ENGINE=InnoDB AUTO_INCREMENT=118 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personal_access_tokens`
--

LOCK TABLES `personal_access_tokens` WRITE;
/*!40000 ALTER TABLE `personal_access_tokens` DISABLE KEYS */;
INSERT INTO `personal_access_tokens` VALUES (3,'App\\\\Models\\\\User',3,'auth_token','9f94ab3237bb14305ca27a0319907531ae8b133c2420c5f21e17b8f86ab12e50','[\\\"*\\\"]','2026-09-21 09:49:22',NULL,'2026-09-21 09:49:22','2026-09-21 09:49:22'),(14,'App\\\\Models\\\\User',3,'auth_token','62453d5ce5e751814086a0e845163f098a0ee5a0df913f17449e6cf3f0342be4','[\\\"*\\\"]','2026-09-22 07:53:46',NULL,'2026-09-22 06:50:58','2026-09-22 07:53:46'),(56,'App\\\\Models\\\\User',1,'auth_token','1593f953f6ee78616e869b27bce572ef6d11c553afa08198cfb30cfd45caf1d1','[\\\"*\\\"]','2026-09-22 09:53:31',NULL,'2026-09-22 09:42:11','2026-09-22 09:53:31'),(70,'App\\\\Models\\\\User',3,'auth_token','261e6c96099dc4318f1c81497b55b6ceca734e118daefa6e7558b3370a1cf097','[\\\"*\\\"]','2026-09-23 08:31:20',NULL,'2026-09-23 08:31:19','2026-09-23 08:31:20'),(75,'App\\\\Models\\\\User',2,'auth_token','33ffd92c27daeedaf82bb5f14c50fb3413a103ace495a0e243fc5eef4fbaecfc','[\\\"*\\\"]','2026-09-26 14:46:46',NULL,'2026-09-26 08:32:04','2026-09-26 14:46:46'),(80,'App\\\\Models\\\\User',3,'auth_token','eedbf5c0910e3ad60a45c7eaa073f15ad3b48dcb7ef6c7125e41a5a3a32c7c55','[\\\"*\\\"]','2026-10-12 09:46:01',NULL,'2026-10-12 09:45:19','2026-10-12 09:46:01'),(81,'App\\\\Models\\\\User',1,'auth_token','b463b8b460390bb9e15c6f6bbb56cfa9ddcdf36b78566c02fc0984c8635b3dbf','[\\\"*\\\"]',NULL,NULL,'2026-10-16 15:22:24','2026-10-16 15:22:24'),(82,'App\\\\Models\\\\User',1,'auth_token','1be490b480f15187ae8849d444e67a6ae2443ef69e7af5419d0e72359c759968','[\\\"*\\\"]',NULL,NULL,'2026-10-16 15:22:43','2026-10-16 15:22:43'),(83,'App\\\\Models\\\\User',3,'auth_token','eb56aad8b505faff0fa671f56563ba493b0d2c75cf0ae0fcb826af7b8c7d5347','[\\\"*\\\"]',NULL,NULL,'2026-10-16 15:25:07','2026-10-16 15:25:07'),(85,'App\\Models\\User',2,'auth_token','9cc4edb1749dc9e5587f137a48aa8a4058e2faf3b1eabb46d0f30e2e7a7f0f6f','[\"*\"]','2026-11-10 06:58:57','2026-11-17 06:58:57','2026-11-10 06:58:57','2026-11-10 06:58:57'),(86,'App\\Models\\User',1,'auth_token','e2c31d3a0b43d9440c281d9236d51d3909f268b3fcdb6534b40779396ac7111c','[\"*\"]','2026-11-10 06:59:04','2026-11-17 06:59:04','2026-11-10 06:59:04','2026-11-10 06:59:04'),(87,'App\\Models\\User',1,'auth_token','272733808cb4bc5128fe2545b1c0300db269d5ffcbfecc044d7bea4acc1aa7bd','[\"*\"]','2026-11-10 06:59:12','2026-11-17 06:59:12','2026-11-10 06:59:12','2026-11-10 06:59:12'),(88,'App\\Models\\User',1,'auth_token','533ec24ecab5b9728a16527764391528b1945f73738ed36ca686948ceda5cb73','[\"*\"]','2026-11-10 06:59:39','2026-11-17 06:59:39','2026-11-10 06:59:39','2026-11-10 06:59:39'),(89,'App\\Models\\User',2,'auth_token','12cafa5e1a2c1f82694c54f89eb5c077753bc69c6a15ded6da100ba039dd9f02','[\"*\"]','2026-11-10 06:59:46','2026-11-17 06:59:46','2026-11-10 06:59:46','2026-11-10 06:59:46'),(90,'App\\Models\\User',3,'auth_token','0b1338eb00c0a766693e00e1ba81cdac6991a6a9adc848139d785d9052976849','[\"*\"]','2026-11-10 06:59:57','2026-11-17 06:59:57','2026-11-10 06:59:57','2026-11-10 06:59:57'),(92,'App\\Models\\User',1,'auth_token','5d77c8b572fe7e1d078b68155de7a647e443f4a3446fea1ecfb62a595deca931','[\"*\"]',NULL,'2026-11-17 08:26:50','2026-11-10 08:26:50','2026-11-10 08:26:50'),(93,'App\\Models\\User',1,'auth_token','f90a96d2a60378f9a97e8eaabe9a6ff2d1b8398f79379ee63f3fb9e9627292c6','[\"*\"]',NULL,'2026-11-17 08:26:55','2026-11-10 08:26:55','2026-11-10 08:26:55'),(94,'App\\Models\\User',1,'auth_token','6bf07bab5945a62acbc8e53a26a2a97f24a67c7408dfef3b69cd2322a232d5ab','[\"*\"]','2026-11-10 08:27:04','2026-11-17 08:27:04','2026-11-10 08:27:04','2026-11-10 08:27:04'),(95,'App\\Models\\User',1,'auth_token','4fae6def49469c6a572c97b21e1ae98d7fe751ea057842ee6a0ca79d5202ceb2','[\"*\"]','2026-11-10 08:27:13','2026-11-17 08:27:11','2026-11-10 08:27:11','2026-11-10 08:27:11'),(97,'App\\Models\\User',1,'auth_token','1b72346e146bfc2d47eea06743f4aad06375eb56c7357ca89e6c2b685d55af27','[\"*\"]','2026-11-10 08:38:00','2026-11-17 08:37:59','2026-11-10 08:37:59','2026-11-10 08:37:59'),(98,'App\\Models\\User',1,'auth_token','68aef0cfa084d4cdda5ead61f09fdda7b65ed221ee22da96eec6836956c964c6','[\"*\"]','2026-11-10 08:38:40','2026-11-17 08:38:40','2026-11-10 08:38:40','2026-11-10 08:38:40'),(99,'App\\Models\\User',1,'auth_token','0e2e2ae4bdd460115e3d6517adc15420f5e80c2d9a8d2a800b0a6800f03cef2c','[\"*\"]','2026-11-10 08:38:47','2026-11-17 08:38:47','2026-11-10 08:38:47','2026-11-10 08:38:47'),(101,'App\\Models\\User',3,'auth_token','b9ce6c2b312cf4372b654c6f48298874bd7eceaadf6861f7c9d587a019060a25','[\"*\"]',NULL,'2026-11-17 09:11:40','2026-11-10 09:11:40','2026-11-10 09:11:40'),(102,'App\\Models\\User',3,'auth_token','cad46c9599e9f16f0be6f452ee73b8ae9027a7d06a96e1972aba0919219d8ffc','[\"*\"]','2026-11-10 09:11:53','2026-11-17 09:11:51','2026-11-10 09:11:51','2026-11-10 09:11:51'),(103,'App\\Models\\User',3,'auth_token','46b846f6b157cc87d8f17c5edf4474e5365f99ce0bcc45a611bb511f81f2fb86','[\"*\"]','2026-11-10 09:12:37','2026-11-17 09:12:36','2026-11-10 09:12:36','2026-11-10 09:12:36'),(104,'App\\Models\\User',3,'auth_token','869fc92e819abd67a5dc17ca862415b58d676112dd72c8c04a68bee8bd842da7','[\"*\"]','2026-11-10 09:13:10','2026-11-17 09:13:09','2026-11-10 09:13:09','2026-11-10 09:13:09'),(105,'App\\Models\\User',3,'auth_token','2a96ddd9da41ef4dc4f97541b448ae5755027343b95cad0669886d66f3ea8746','[\"*\"]','2026-11-10 09:13:42','2026-11-17 09:13:42','2026-11-10 09:13:42','2026-11-10 09:13:42'),(106,'App\\Models\\User',3,'auth_token','dbeed188aa098d0afc8cf867794639bcd9cc71359f9c3c847597bd23e575848c','[\"*\"]','2026-11-10 09:14:01','2026-11-17 09:14:01','2026-11-10 09:14:01','2026-11-10 09:14:01'),(108,'App\\Models\\User',1,'auth_token','8f2b2b28562455e16151bbd7e832b67fb65d9b48703f903c576f2c48fda0c627','[\"*\"]','2026-11-10 09:20:11','2026-11-17 09:20:09','2026-11-10 09:20:09','2026-11-10 09:20:09'),(109,'App\\Models\\User',1,'auth_token','b7a829fc1f73d98e1ec1ad2628e5d6c754ddd7a28113c0b60d4fc6ccdf48822a','[\"*\"]','2026-11-10 09:20:24','2026-11-17 09:20:23','2026-11-10 09:20:23','2026-11-10 09:20:23'),(110,'App\\Models\\User',1,'auth_token','f624b982bcd9fc50f8bf83274ba6a1021c2101591bfd930a3be9b18c85071a5a','[\"*\"]','2026-11-10 09:24:34','2026-11-17 09:24:33','2026-11-10 09:24:33','2026-11-10 09:24:33'),(111,'App\\Models\\User',3,'auth_token','260e5da01d34690cf38127233ab611a1826afce4ddf3cc619bf48876f755fff0','[\"*\"]','2026-11-10 09:51:52','2026-11-17 09:28:52','2026-11-10 09:28:52','2026-11-10 09:28:52'),(113,'App\\Models\\User',3,'auth_token','5560bb7d039388bc61bc88dd646e4dd3a6afe342b8c2cbaa16220a3069168b22','[\"*\"]','2026-11-25 08:19:11','2026-12-02 07:40:56','2026-11-25 07:40:56','2026-11-25 07:40:56'),(114,'App\\Models\\User',3,'auth_token','c0e5ad5a41d2918d20a71f4cc0d2f6e89afd40f567e78a8a88798a81deafca79','[\"*\"]','2026-11-25 08:46:01','2026-12-02 08:14:18','2026-11-25 08:14:18','2026-11-25 08:14:18'),(115,'App\\Models\\User',1,'auth_token','b06eb294e55129f6044cd722c584b73704bc9194f39762cf82273bd10cc4e9f2','[\"*\"]','2026-11-25 08:20:25','2026-12-02 08:20:25','2026-11-25 08:20:25','2026-11-25 08:20:25'),(116,'App\\Models\\User',4,'auth_token','0acc3f3f50aabf6c0526368a4be633ea3149757b7e6b21ede1005b04f6752864','[\"*\"]','2026-11-25 08:20:26','2026-12-02 08:20:25','2026-11-25 08:20:25','2026-11-25 08:20:25'),(117,'App\\Models\\User',4,'auth_token','8a21253b70a624771f64fbcab4211534afc34ccde62aea894ac3312dee4e4aab','[\"*\"]','2026-11-25 08:21:33','2026-12-02 08:21:32','2026-11-25 08:21:32','2026-11-25 08:21:32');
/*!40000 ALTER TABLE `personal_access_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `release_schedules`
--

DROP TABLE IF EXISTS `release_schedules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `release_schedules` (
  `id` int NOT NULL AUTO_INCREMENT,
  `day_id` int NOT NULL,
  `day_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `badge` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `book_id` bigint unsigned NOT NULL,
  `chapter_label` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `release_time` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '09:00',
  `is_hot` tinyint(1) DEFAULT '0',
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `release_schedules`
--

LOCK TABLES `release_schedules` WRITE;
/*!40000 ALTER TABLE `release_schedules` DISABLE KEYS */;
INSERT INTO `release_schedules` VALUES (1,2,'Thứ Hai','Đại Hải Trình',18,'Chap Mới & Tập Tái Bản','09:00',1,1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(2,2,'Thứ Hai','Đại Hải Trình',2,'Tập Đặc Biệt Bóng Rổ','14:30',0,1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(3,3,'Thứ Ba','Chiến Binh Quỷ',10,'Chương Mới - Quỷ Cưa','10:00',1,1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(4,3,'Thứ Ba','Chiến Binh Quỷ',39,'Lãnh Địa Sukuna','16:00',1,1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(5,4,'Thứ Tư','Đấu Trí Siêu Nhiên',37,'Cuốn Sổ Thiên Mệnh','11:00',1,1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(6,4,'Thứ Tư','Đấu Trí Siêu Nhiên',8,'Ngạ Quỷ Tokyo Tái Bản','15:00',0,1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(7,5,'Thứ Năm','Huyền Thoại Shonen',34,'Đại Chiến Nhẫn Giả','08:30',1,1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(8,5,'Thứ Năm','Huyền Thoại Shonen',1,'Huyết Chiến Ngàn Năm','14:00',1,1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(9,5,'Thứ Năm','Huyền Thoại Shonen',11,'Giả Kim Thuật Fullcolor','19:00',0,1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(10,6,'Thứ Sáu','Siêu Anh Hùng & Thể Thao',9,'Học Viện Anh Hùng Plus Ultra','10:30',1,1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(11,6,'Thứ Sáu','Siêu Anh Hùng & Thể Thao',7,'Trận Quyết Đấu Karasuno','16:30',0,1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(12,6,'Thứ Sáu','Siêu Anh Hùng & Thể Thao',3,'Lục Địa Đen Trở Lại','20:00',1,1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(13,7,'Thứ Bảy','Kỳ Ảo & Gia Đình',38,'Gia Đình Forger Đi Học','09:00',1,1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(14,7,'Thứ Bảy','Kỳ Ảo & Gia Đình',35,'Vô Hạn Thành Đại Chiến','15:00',1,1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(15,7,'Thứ Bảy','Kỳ Ảo & Gia Đình',13,'Ấn Bản Minh Họa Màu','19:30',0,1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(16,8,'Chủ Nhật','Kinh Điển Mọi Thời Đại',33,'Dragon Ball Super Tập Mới','09:30',1,1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(17,8,'Chủ Nhật','Kinh Điển Mọi Thời Đại',17,'Hồ Sơ Áo Đen Đặc Biệt','14:00',1,1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(18,8,'Chủ Nhật','Kinh Điển Mọi Thời Đại',16,'Bảo Bối Tương Lai Tuyển Tập','17:00',0,1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(19,8,'Chủ Nhật','Kinh Điển Mọi Thời Đại',36,'Đại Địa Chấn Kết Cục','21:00',1,1,'2026-11-25 07:52:31','2026-11-25 07:52:31');
/*!40000 ALTER TABLE `release_schedules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `schedule_subscriptions`
--

DROP TABLE IF EXISTS `schedule_subscriptions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `schedule_subscriptions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `schedule_id` int NOT NULL,
  `book_id` bigint unsigned NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_sched` (`user_id`,`schedule_id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `schedule_subscriptions`
--

LOCK TABLES `schedule_subscriptions` WRITE;
/*!40000 ALTER TABLE `schedule_subscriptions` DISABLE KEYS */;
INSERT INTO `schedule_subscriptions` VALUES (1,4,1,18,'2026-11-25 08:20:26');
/*!40000 ALTER TABLE `schedule_subscriptions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `ip_address` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
INSERT INTO `sessions` VALUES ('D3kudTjlEGp693fiiA1E6aDR78XOW48xfzPD2ea1',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36','eyJfdG9rZW4iOiJvVTlqdm5tdFFSRVo5WTJDMWs3TFQxTTlzOWE2cmV0ZzhudDltTWdyIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19',1790410250),('dFQsHMDcbLYDALTVUUSboNSRAv3wO9qt50vzMXWz',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36 Edg/153.0.0.0','eyJfdG9rZW4iOiIya1ZvZTdwZUtIWjRjZ3FtWDloRUVvdndXMWpVOTZJR0ZCQ0dUeVBOIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19',1790058262),('EmIEud0cW01xfGXOdjCxY1P0fPBbq4atHOHBAftx',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36 Edg/153.0.0.0','eyJfdG9rZW4iOiJVOUFkRk9vdlVGRmhrcll3U1AzY2pGamNneGRuUEhEb29reHRRSFlvIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19',1790144258),('i8UDDmcRXMjvaz0ozDV3WYAp65GakFG6YX40f56y',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36','eyJfdG9rZW4iOiJjOUc1Z2ZBYkZRRXRjVVZ3UWdHZllmeGt2WnFPRjRYQUYyWlg2NmtHIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19',1790058308),('kOl5DD8lU6nK2KeCenD9REQzPSBZQMsBZED9tSO8',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36 Edg/153.0.0.0','eyJfdG9rZW4iOiJzNGxxNmo5NThuZmdWOW5qbnVsc3NTakdYam1pcFowMVJZUUlJczdyIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19',1790144258),('nE24p14sa0AFSKkvgtCfahwVsysJYxKZrvqXEWFW',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36 Edg/153.0.0.0','eyJfdG9rZW4iOiJHbTZkVTJYclgzcWQxdVpMM2NIMjRCNWx2M2RDOEVBNFlMdElZN1ZHIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19',1790058261),('Nl0xCTvTEO0lOXaSVeR5flHJyyAyoVmxzX3ObXPf',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36','eyJfdG9rZW4iOiJCVllaWWVvMHE3YWJQcGN0b3Z4b2hNdlhwYVhIblBTRElxeTFSY0tiIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19',1790144269),('w1DkHgNeS9Rc7XklwX9Z80HflYJu0lVQASGMF3mf',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36','eyJfdG9rZW4iOiJBdjMxVE81VlFwSno3dDBpeWl0UXdCekJtV1UwdWJaNGwyRkx0WnhMIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19',1791797840),('wgFlzOz3CkrgWjjmCCI5FCworltf21JtsaVgHwNT',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36','eyJfdG9rZW4iOiIyVGVRcENDVFF2SHB1ZTFhU0J4Q21NaVRGY0hmMkdBSFBlZGpJTkJYIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzEyNy4wLjAuMTo4MDAwIiwicm91dGUiOm51bGx9LCJfZmxhc2giOnsib2xkIjpbXSwibmV3IjpbXX19',1790410249);
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shop_vouchers`
--

DROP TABLE IF EXISTS `shop_vouchers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shop_vouchers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code_prefix` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `voucher_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `discount_value` int NOT NULL,
  `max_discount` int DEFAULT '0',
  `min_order_amount` int DEFAULT '0',
  `price_stones` int NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shop_vouchers`
--

LOCK TABLES `shop_vouchers` WRITE;
/*!40000 ALTER TABLE `shop_vouchers` DISABLE KEYS */;
INSERT INTO `shop_vouchers` VALUES (1,'MANGA15K','Voucher Giảm 15.000đ Mua Truyện','discount_fixed',15000,15000,40000,100,'Giảm trực tiếp 15.000đ cho đơn mua truyện tranh từ 40.000đ trong Giỏ hàng',1,'2026-11-25 07:52:31'),(2,'MANGA35K','Voucher Giảm 35.000đ Đơn Từ 120k','discount_fixed',35000,35000,120000,200,'Giảm ngay 35.000đ khi mua combo từ 2–3 cuốn Manga trở lên',1,'2026-11-25 07:52:31'),(3,'VIP20PCT','Thẻ Hoàng Kim Giảm 20% (Tối đa 60k)','discount_percent',20,60000,80000,260,'Ưu đãi giảm 20% tổng giá trị đơn hàng mua sách truyện (tối đa 60.000đ)',1,'2026-11-25 07:52:31'),(4,'GIAHAN7D','Lệnh Bài Gia Hạn Mượn Truyện +7 Ngày','extend_borrow',7,0,0,80,'Cộng thêm 7 ngày hạn trả cho bất kỳ phiếu mượn truyện đang mượn nào',1,'2026-11-25 07:52:31');
/*!40000 ALTER TABLE `shop_vouchers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `system_configs`
--

DROP TABLE IF EXISTS `system_configs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `system_configs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `key` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `system_configs_key_unique` (`key`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `system_configs`
--

LOCK TABLES `system_configs` WRITE;
/*!40000 ALTER TABLE `system_configs` DISABLE KEYS */;
INSERT INTO `system_configs` VALUES (1,'max_borrow_limit','3','Số cuốn sách tối đa mượn cùng lúc','2026-09-21 09:47:03','2026-09-21 09:47:03'),(2,'max_borrow_days','14','Số ngày mượn sách mặc định','2026-09-21 09:47:03','2026-09-21 09:47:03'),(3,'late_fee_per_day','5000','Phí phạt trễ hạn mỗi ngày (VND)','2026-09-21 09:47:03','2026-09-21 09:47:03'),(4,'max_renew_count','1','Số lần tự gia hạn tối đa','2026-09-21 09:47:03','2026-09-21 09:47:03'),(5,'renew_days','7','Số ngày cộng thêm mỗi lần gia hạn','2026-09-21 09:47:03','2026-09-21 09:47:03'),(6,'bank_name','MB Bank (Ngân Hàng Quân Đội)','Tên ngân hàng thụ hưởng','2026-09-22 08:42:49','2026-09-22 08:44:41'),(7,'bank_id','MB','Mã ngân hàng VietQR','2026-09-22 08:42:49','2026-09-22 08:44:41'),(8,'bank_account_no','0798351169','Số tài khoản ngân hàng','2026-09-22 08:42:49','2026-09-22 08:44:41'),(9,'bank_account_holder','PHAM PHUC MANH GIAU','Tên chủ tài khoản','2026-09-22 08:42:49','2026-09-22 08:44:41');
/*!40000 ALTER TABLE `system_configs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `title_badges`
--

DROP TABLE IF EXISTS `title_badges`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `title_badges` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `icon` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT 0xF09F9191,
  `color_class` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `price_stones` int DEFAULT '150',
  `rarity` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'epic',
  `description` text COLLATE utf8mb4_unicode_ci,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `title_badges`
--

LOCK TABLES `title_badges` WRITE;
/*!40000 ALTER TABLE `title_badges` DISABLE KEYS */;
INSERT INTO `title_badges` VALUES (1,'Độc Giả Tân Tinh','🌱','bg-emerald-950/90 text-emerald-300 border-emerald-500/50',0,'common','Danh hiệu khởi đầu dành cho mọi thành viên yêu truyện tranh',1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(2,'Thợ Săn Manga','⚡','bg-sky-950/90 text-sky-300 border-sky-400/60 shadow-[0_0_10px_rgba(56,189,248,0.25)]',120,'rare','Dành cho độc giả đam mê sưu tầm các bộ Shonen kinh điển',1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(3,'Trụ Cột Diệt Quỷ','⚔️','bg-gradient-to-r from-orange-600/30 to-rose-600/30 text-orange-200 border-orange-400/60 shadow-[0_0_12px_rgba(251,146,60,0.3)]',200,'epic','Hơi thở rực cháy của kiếm sĩ bảo vệ công lý',1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(4,'Chú Thuật Sư Đặc Cấp','🔮','bg-gradient-to-r from-purple-700/40 to-indigo-600/40 text-purple-200 border-purple-400/70 shadow-[0_0_14px_rgba(168,85,247,0.35)]',280,'epic','Làm chủ Lãnh Địa Vô Lượng Không Xứ tối thượng',1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(5,'Tử Thần Đội Trưởng','🌙','bg-gradient-to-r from-cyan-700/40 to-blue-700/40 text-cyan-200 border-cyan-400/70 shadow-[0_0_14px_rgba(34,211,238,0.35)]',320,'legendary','Khai mở Bankai thống lĩnh Gotei 13 cõi Linh Giới',1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(6,'Siêu Saiyan Huyền Thoại','🔥','bg-gradient-to-r from-amber-500/30 via-yellow-500/30 to-orange-500/30 text-yellow-200 border-yellow-400/80 shadow-[0_0_16px_rgba(250,204,21,0.4)]',400,'legendary','Hào quang Bản Năng Vô Cực vượt qua mọi giới hạn chiến binh',1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(7,'Vua Hải Tặc Đại Hải Trình','👑','bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 text-white border-amber-300 shadow-[0_0_18px_rgba(245,158,11,0.5)]',500,'mythic','Danh hiệu Thần Thoại tối cao thống trị Tân Thế Giới',1,'2026-11-25 07:52:31','2026-11-25 07:52:31'),(8,'Đế Tôn Tàng Kinh Các','🐉','bg-gradient-to-r from-yellow-400 via-amber-500 to-red-500 text-slate-950 font-black border-yellow-200 shadow-[0_0_20px_rgba(251,191,36,0.6)]',650,'mythic','Chí tôn bảo hộ vạn quyển bí tịch Manga toàn thư viện',1,'2026-11-25 07:52:31','2026-11-25 07:52:31');
/*!40000 ALTER TABLE `title_badges` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_reading_progress`
--

DROP TABLE IF EXISTS `user_reading_progress`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_reading_progress` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `book_id` bigint unsigned NOT NULL,
  `chapter_number` int DEFAULT '1',
  `page_index` int DEFAULT '0',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_book_prog` (`user_id`,`book_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_reading_progress`
--

LOCK TABLES `user_reading_progress` WRITE;
/*!40000 ALTER TABLE `user_reading_progress` DISABLE KEYS */;
INSERT INTO `user_reading_progress` VALUES (1,1,37,1,2,'2026-11-25 08:14:11'),(2,4,18,1,2,'2026-11-25 08:20:25');
/*!40000 ALTER TABLE `user_reading_progress` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_unlocked_items`
--

DROP TABLE IF EXISTS `user_unlocked_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_unlocked_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `item_type` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `item_id` int NOT NULL,
  `price_paid` int DEFAULT '0',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_item` (`user_id`,`item_type`,`item_id`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_unlocked_items`
--

LOCK TABLES `user_unlocked_items` WRITE;
/*!40000 ALTER TABLE `user_unlocked_items` DISABLE KEYS */;
INSERT INTO `user_unlocked_items` VALUES (1,1,'avatar',1,0,'2026-11-10 09:04:43'),(2,1,'avatar',2,0,'2026-11-10 09:04:43'),(3,1,'avatar',3,0,'2026-11-10 09:04:43'),(4,1,'frame',1,0,'2026-11-10 09:04:43'),(5,6,'avatar',1,0,'2026-11-10 09:04:43'),(6,6,'avatar',2,0,'2026-11-10 09:04:43'),(7,6,'avatar',3,0,'2026-11-10 09:04:43'),(8,6,'frame',1,0,'2026-11-10 09:04:43'),(9,3,'avatar',1,0,'2026-11-10 09:04:43'),(10,3,'avatar',2,0,'2026-11-10 09:04:43'),(11,3,'avatar',3,0,'2026-11-10 09:04:43'),(12,3,'frame',1,0,'2026-11-10 09:04:43'),(13,4,'avatar',1,0,'2026-11-10 09:04:43'),(14,4,'avatar',2,0,'2026-11-10 09:04:43'),(15,4,'avatar',3,0,'2026-11-10 09:04:43'),(16,4,'frame',1,0,'2026-11-10 09:04:43'),(17,5,'avatar',1,0,'2026-11-10 09:04:43'),(18,5,'avatar',2,0,'2026-11-10 09:04:43'),(19,5,'avatar',3,0,'2026-11-10 09:04:43'),(20,5,'frame',1,0,'2026-11-10 09:04:43'),(21,2,'avatar',1,0,'2026-11-10 09:04:43'),(22,2,'avatar',2,0,'2026-11-10 09:04:43'),(23,2,'avatar',3,0,'2026-11-10 09:04:43'),(24,2,'frame',1,0,'2026-11-10 09:04:43'),(25,3,'avatar',15,150,'2026-11-10 09:14:01');
/*!40000 ALTER TABLE `user_unlocked_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_vouchers`
--

DROP TABLE IF EXISTS `user_vouchers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_vouchers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `voucher_id` int NOT NULL,
  `code` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `voucher_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `discount_value` int NOT NULL,
  `max_discount` int DEFAULT '0',
  `min_order_amount` int DEFAULT '0',
  `is_used` tinyint(1) DEFAULT '0',
  `used_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_vouchers`
--

LOCK TABLES `user_vouchers` WRITE;
/*!40000 ALTER TABLE `user_vouchers` DISABLE KEYS */;
INSERT INTO `user_vouchers` VALUES (1,4,1,'MANGA15K-O1MU','Voucher Giảm 15.000đ Mua Truyện','discount_fixed',15000,15000,40000,1,'2026-11-25 08:21:33','2026-11-25 08:20:26');
/*!40000 ALTER TABLE `user_vouchers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('admin','librarian','reader') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'reader',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `phone` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `avatar_url` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `remember_token` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `avatar_frame_id` int DEFAULT NULL,
  `avatar_frame_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `exp` int NOT NULL DEFAULT '0',
  `level` int NOT NULL DEFAULT '1',
  `spirit_stones` int NOT NULL DEFAULT '0',
  `streak_days` int NOT NULL DEFAULT '0',
  `last_checkin_at` datetime DEFAULT NULL,
  `active_title_id` int DEFAULT NULL,
  `active_title_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `active_title_icon` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `active_title_color` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Quản trị viên Hệ thống','admin@thuvien.vn',NULL,'$2y$12$.BEg9.JdYfk47xYyz5iZNOqc/NPSHa5HbRmbCHgnqzPyt07ghiM3W','admin',1,'0901234567','Thành phố Hồ Chí Minh','/storage/avatars/1794299080308_pg3rtz.png',NULL,'2026-09-21 09:47:03','2026-11-25 08:14:11',NULL,NULL,3215,33,943,1,'2026-11-25 07:41:15',8,'Đế Tôn Tàng Kinh Các','🐉','bg-gradient-to-r from-yellow-400 via-amber-500 to-red-500 text-slate-950 font-black border-yellow-200 shadow-[0_0_20px_rgba(251,191,36,0.6)]'),(2,'Thủ thư Nguyễn Văn A','thuthu@thuvien.vn',NULL,'$2y$12$CGvNKaM9TfxaHlEg/uHFtuL7AcgfmM1VWrL5r0.e2qlbEpFbLLbp.','librarian',1,'0912345678','Quận 1, TP. Hồ Chí Minh','/storage/avatars/1794298231197_n1f3g9.png',NULL,'2026-09-21 09:47:03','2026-11-25 07:18:39',1,'/frames/frame-moon-rabbit.webp',1665,17,525,1,'2026-11-25 07:18:39',5,'Tử Thần Đội Trưởng','🌙','bg-gradient-to-r from-cyan-700/40 to-blue-700/40 text-cyan-200 border-cyan-400/70 shadow-[0_0_14px_rgba(34,211,238,0.35)]'),(3,'Trần Thị Độc Giả','docgia1@gmail.com',NULL,'$2y$12$XxwrQl7o7mHlAzXnhxTBnel8Jgmad7wiVaXuJ49N.W.JmDF4ion1S','reader',1,'0987654321','123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh','/avatars/avatar-default-female.svg',NULL,'2026-09-21 09:47:03','2026-11-25 07:22:39',1,'/frames/frame-moon-rabbit.webp',680,8,50,1,'2026-11-25 07:22:39',3,'Trụ Cột Diệt Quỷ','⚔️','bg-gradient-to-r from-orange-600/30 to-rose-600/30 text-orange-200 border-orange-400/60 shadow-[0_0_12px_rgba(251,146,60,0.3)]'),(4,'Lê Minh Tuấn','docgia2@gmail.com',NULL,'$2y$12$hAoxWxy/5bAg/B1BVqnnyupFcIGe3GsNIvDC0KiF/fiSkpg0PM7em','reader',1,'0977112233','456 Đường Nguyễn Huệ, Quận 3, TP. Hồ Chí Minh','/covers/hunter-x-hunter-1.png',NULL,'2026-09-21 09:47:03','2026-11-25 08:20:26',3,'/frames/frame-flame-aura.svg',495,6,165,1,NULL,1,'Độc Giả Tân Tinh','🌱','bg-emerald-950/90 text-emerald-300 border-emerald-500/50'),(5,'Phạm Hoàng Nam','nam.pham@gmail.com',NULL,'$2y$12$tvx0Fwd.B7NBawGP6Vza6uolInVtua7LXpsRE9rThadDjQLjKWEJO','reader',1,'0933445566','789 Đường Điện Biên Phủ, Quận Bình Thạnh, TP. Hồ Chí Minh','/covers/naruto-1.jpg',NULL,'2026-09-21 09:47:04','2026-09-21 09:47:04',NULL,NULL,350,4,150,1,NULL,1,'Độc Giả Tân Tinh','🌱','bg-emerald-950/90 text-emerald-300 border-emerald-500/50'),(6,'giau','docgia10@gmail.com',NULL,'$2b$10$7qdU1hI9xrwGHHNG1MK22e5iqOW81JuUi0oMMd.0/PmgwJ61ckNg.','reader',1,'0798351169','adsda','/storage/avatars/1794293604264_6fip8c.jpg',NULL,'2026-11-10 06:53:13','2026-11-10 06:53:24',NULL,NULL,350,4,150,1,NULL,1,'Độc Giả Tân Tinh','🌱','bg-emerald-950/90 text-emerald-300 border-emerald-500/50');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `wishlists`
--

DROP TABLE IF EXISTS `wishlists`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `wishlists` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `reader_id` bigint unsigned NOT NULL,
  `book_id` bigint unsigned NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `wishlists_reader_id_book_id_unique` (`reader_id`,`book_id`),
  KEY `wishlists_book_id_foreign` (`book_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `wishlists`
--

LOCK TABLES `wishlists` WRITE;
/*!40000 ALTER TABLE `wishlists` DISABLE KEYS */;
INSERT INTO `wishlists` VALUES (1,3,2,'2026-09-21 09:47:04','2026-09-21 09:47:04'),(3,4,1,'2026-09-21 09:47:04','2026-09-21 09:47:04'),(6,3,11,'2026-09-23 08:18:10','2026-09-23 08:18:10'),(7,3,10,'2026-09-23 08:18:12','2026-09-23 08:18:12'),(8,3,35,'2026-11-10 08:57:06','2026-11-10 08:57:06');
/*!40000 ALTER TABLE `wishlists` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-29 18:24:39
