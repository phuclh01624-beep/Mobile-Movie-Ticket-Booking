CREATE DATABASE  IF NOT EXISTS `movieappdb` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `movieappdb`;
-- MySQL dump 10.13  Distrib 8.0.45, for Win64 (x86_64)
--
-- Host: localhost    Database: movieappdb
-- ------------------------------------------------------
-- Server version	8.0.45

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `comments`
--

DROP TABLE IF EXISTS `comments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `comments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `movie_id` int NOT NULL,
  `content` text NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `movie_id` (`movie_id`),
  CONSTRAINT `comments_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `comments_ibfk_2` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `comments`
--

LOCK TABLES `comments` WRITE;
/*!40000 ALTER TABLE `comments` DISABLE KEYS */;
INSERT INTO `comments` VALUES (1,1,1,'Phim hay quá mọi người ơi, mong chờ tập tiếp theo!','2026-05-29 09:38:52'),(2,1,1,'1sao thoi ban oi','2026-05-29 09:42:47'),(3,1,5,'quá đã ','2026-05-29 09:44:32'),(4,1,5,'??','2026-05-29 09:45:42'),(5,3,1,'lừa đảo à','2026-05-29 09:59:25'),(10,4,1,'alo','2026-05-30 05:02:11'),(11,3,1,'111','2026-05-30 05:08:59'),(13,3,2,'?','2026-05-31 05:36:03'),(14,3,2,'ngày em ra đi anh như thằng điên mất chí','2026-06-13 04:40:37'),(15,3,4,'phim kiểu gì đấy','2026-06-16 09:18:09');
/*!40000 ALTER TABLE `comments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `episodes`
--

DROP TABLE IF EXISTS `episodes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `episodes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `movie_id` int DEFAULT NULL,
  `episode_number` int DEFAULT NULL,
  `title` varchar(255) DEFAULT NULL,
  `video_url` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `movie_id` (`movie_id`),
  CONSTRAINT `episodes_ibfk_1` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `episodes`
--

LOCK TABLES `episodes` WRITE;
/*!40000 ALTER TABLE `episodes` DISABLE KEYS */;
INSERT INTO `episodes` VALUES (1,2,1,'Tập 1: Định mệnh bắt đầu','/uploads/mov_bbb.mp4'),(2,2,2,'Tập 2: Hoán đổi linh hồn','/uploads/mov_bbb.mp4'),(3,2,3,'Tập 3: Cuộc sống mới','/uploads/tap2.mp4'),(4,2,4,'Tập 4: Tìm kiếm bóng hình','/uploads/tap1.mp4'),(5,2,5,'Tập 5: Khoảng cách mong manh','https://d23dyxeqlo5pv.cloudfront.net/big_buck_bunny.mp4'),(6,2,6,'Tập 6: Lời nhắn nhủ','https://d23dyxeqlo5pv.cloudfront.net/big_buck_bunny.mp4'),(7,2,7,'Tập 7: Sự thật ngỡ ngàng','https://d23dyxeqlo5pv.cloudfront.net/big_buck_bunny.mp4'),(8,2,8,'Tập 8: Sao băng rực cháy','https://d23dyxeqlo5pv.cloudfront.net/big_buck_bunny.mp4'),(9,2,9,'Tập 9: Hành trình ngược thời gian','https://d23dyxeqlo5pv.cloudfront.net/big_buck_bunny.mp4'),(10,2,10,'Tập 10: Sợi dây kết nối','https://d23dyxeqlo5pv.cloudfront.net/big_buck_bunny.mp4'),(11,2,11,'Tập 11: Ký ức mờ nhạt','https://d23dyxeqlo5pv.cloudfront.net/big_buck_bunny.mp4'),(14,2,12,'Tập 12: ppppppppppp','https://youtu.be/G-qPwpNE93g?si=5R6r1Ufsoiy_bZ2S'),(15,1,1,'Tập 1: Khởi đầu của lời nguyền ','https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
/*!40000 ALTER TABLE `episodes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `genres`
--

DROP TABLE IF EXISTS `genres`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `genres` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `genres`
--

LOCK TABLES `genres` WRITE;
/*!40000 ALTER TABLE `genres` DISABLE KEYS */;
INSERT INTO `genres` VALUES (4,'Phiêu lưu','https://i.pinimg.com/736x/ea/e6/ab/eae6ab0cc00da38dc36d7c76d099a886.jpg'),(5,'Học đường','https://cdn.sforum.vn/sforum/wp-content/uploads/2023/10/anime-hoc-duong-18.jpg'),(10,'Tình Cảm','https://simg.zalopay.com.vn/zlp-website/assets/nhung_bo_phim_anime_tinh_cam_hay_nhat_Vuot_Ngoai_Ranh_Gioi_a596ef8f1a.jpg'),(11,'Khoa Học','https://gcs.tripi.vn/public-tripi/tripi-feed/img/473753Cfz/zeta-gundam-kido-senshi-z-gundam-696130.jpg');
/*!40000 ALTER TABLE `genres` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `histories`
--

DROP TABLE IF EXISTS `histories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `histories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `movie_id` int NOT NULL,
  `progress` int DEFAULT '0',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `episode_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_movie_history` (`user_id`,`movie_id`),
  UNIQUE KEY `unique_user_movie` (`user_id`,`movie_id`),
  KEY `movie_id` (`movie_id`),
  CONSTRAINT `histories_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `histories_ibfk_2` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `histories_chk_1` CHECK (((`progress` >= 0) and (`progress` <= 100)))
) ENGINE=InnoDB AUTO_INCREMENT=93 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `histories`
--

LOCK TABLES `histories` WRITE;
/*!40000 ALTER TABLE `histories` DISABLE KEYS */;
INSERT INTO `histories` VALUES (1,3,1,7,'2026-05-30 09:54:14',NULL),(3,3,5,20,'2026-05-29 13:13:05',NULL),(33,3,3,75,'2026-05-30 02:24:35',NULL),(35,3,2,50,'2026-06-16 09:17:41',1),(42,4,1,14,'2026-05-30 05:05:51',NULL),(73,3,4,26,'2026-06-07 05:55:14',NULL),(89,8,2,33,'2026-06-09 11:08:02',4),(91,6,2,100,'2026-06-11 08:05:06',1);
/*!40000 ALTER TABLE `histories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `movie_genres`
--

DROP TABLE IF EXISTS `movie_genres`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `movie_genres` (
  `movie_id` int NOT NULL,
  `genre_id` int NOT NULL,
  PRIMARY KEY (`movie_id`,`genre_id`),
  KEY `genre_id` (`genre_id`),
  CONSTRAINT `movie_genres_ibfk_1` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `movie_genres_ibfk_2` FOREIGN KEY (`genre_id`) REFERENCES `genres` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `movie_genres`
--

LOCK TABLES `movie_genres` WRITE;
/*!40000 ALTER TABLE `movie_genres` DISABLE KEYS */;
INSERT INTO `movie_genres` VALUES (1,4),(4,4),(1,5),(2,5),(3,5),(5,5),(2,10),(3,10),(4,10),(5,10),(5,11);
/*!40000 ALTER TABLE `movie_genres` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `movies`
--

DROP TABLE IF EXISTS `movies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `movies` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `description` text,
  `release_year` int DEFAULT NULL,
  `poster_url` varchar(255) DEFAULT NULL,
  `video_url` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `movies`
--

LOCK TABLES `movies` WRITE;
/*!40000 ALTER TABLE `movies` DISABLE KEYS */;
INSERT INTO `movies` VALUES (1,'Chú Thuật Hồi Chiến (Jujutsu Kaisen)','Trận chiến rực lửa của các chú thuật sư chống lại những lời nguyền tàn ác.',NULL,'https://images.wallpapersden.com/image/download/jujutsu-kaisen-shibuya-incident-arc-art_bmZubm6UmZqaraWkpJRmaWllrW5lZQ.jpg',NULL,'2026-05-24 06:23:26'),(2,'Your Name (Kimi no Na wa)','Câu chuyện hoán đổi thân xác kỳ diệu và cảm động giữa hai người trẻ tuổi.',2016,'https://images2.alphacoders.com/742/thumb-1920-742320.png','https://www.w3schools.com/html/mov_bbb.mp4','2026-05-24 06:23:26'),(3,'Steins;Gate','Một nhóm bạn tình cờ phát hiện ra cách gửi tin nhắn về quá khứ làm thay đổi tương lai.',NULL,'https://images7.alphacoders.com/344/344627.jpg',NULL,'2026-05-24 06:23:26'),(4,'Re:ZERO','Chàng trai Natsuki Subaru bị chuyển sinh sang thế giới khác với khả năng quay về từ cõi chết.',NULL,'https://m.media-amazon.com/images/S/pv-target-images/0c22bdae64b7c1b411977eda1e069bfda04f078dd07402b8577a479eb2ab7fac.jpg',NULL,'2026-05-24 06:23:26'),(5,'Lớp Học Đề Cao Thực Lực (Classroom of the Elite)','Cuộc chiến trí tuệ và tâm lý học đường tại ngôi trường danh giá bậc nhất.',NULL,'https://cdn.zenquiz.net/external/2021/02/19/03/0a698410-7266-11eb-9906-050901070303-compressed.jpg',NULL,'2026-05-24 06:23:26');
/*!40000 ALTER TABLE `movies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ratings`
--

DROP TABLE IF EXISTS `ratings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ratings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `movie_id` int NOT NULL,
  `score` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_movie_rating` (`user_id`,`movie_id`),
  KEY `movie_id` (`movie_id`),
  CONSTRAINT `ratings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ratings_ibfk_2` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ratings_chk_1` CHECK (((`score` >= 1) and (`score` <= 5)))
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ratings`
--

LOCK TABLES `ratings` WRITE;
/*!40000 ALTER TABLE `ratings` DISABLE KEYS */;
INSERT INTO `ratings` VALUES (5,1,2,5,'2026-05-29 09:46:43'),(8,3,1,1,'2026-05-29 09:59:08'),(11,4,1,5,'2026-05-30 05:02:17'),(15,3,2,2,'2026-05-31 05:36:04'),(17,3,5,3,'2026-06-07 05:53:33'),(24,3,4,1,'2026-06-07 06:18:01'),(28,4,2,5,'2026-06-07 06:22:45'),(29,4,3,5,'2026-06-07 06:22:52'),(30,4,4,5,'2026-06-07 06:22:56'),(31,4,5,5,'2026-06-07 06:22:59');
/*!40000 ALTER TABLE `ratings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `transactions`
--

DROP TABLE IF EXISTS `transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `transactions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `amount` decimal(10,2) NOT NULL DEFAULT '99000.00',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `transactions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `transactions`
--

LOCK TABLES `transactions` WRITE;
/*!40000 ALTER TABLE `transactions` DISABLE KEYS */;
INSERT INTO `transactions` VALUES (1,4,99000.00,'2026-06-09 18:08:14'),(2,3,99000.00,'2026-06-09 18:23:19'),(3,4,99000.00,'2026-06-09 18:23:52'),(4,6,99000.00,'2026-06-11 15:08:24'),(5,9,99000.00,'2026-06-13 12:04:39');
/*!40000 ALTER TABLE `transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `email` varchar(100) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `role` varchar(20) DEFAULT 'user',
  `vip_expiration` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'phuchiphat','123','phat@gmail.com','2026-05-24 04:57:49','admin',NULL),(3,'ppp','123','ppp','2026-05-24 05:58:15','vip','2026-07-09 18:23:19'),(4,'qqq','123','qqq','2026-05-30 05:01:06','vip','2026-07-09 18:23:52'),(6,'mmm','123','mmm','2026-05-31 07:53:02','vip','2026-07-11 15:08:24'),(8,'oo','123','ooo','2026-06-09 10:25:13','user',NULL),(9,'ee','123','eee','2026-06-13 05:01:30','vip','2026-07-13 12:04:39'),(10,'vvv','123','vvv','2026-06-16 09:15:49','user',NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `watchlists`
--

DROP TABLE IF EXISTS `watchlists`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `watchlists` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `movie_id` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_movie_watchlist` (`user_id`,`movie_id`),
  KEY `movie_id` (`movie_id`),
  CONSTRAINT `watchlists_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `watchlists_ibfk_2` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=53 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `watchlists`
--

LOCK TABLES `watchlists` WRITE;
/*!40000 ALTER TABLE `watchlists` DISABLE KEYS */;
INSERT INTO `watchlists` VALUES (12,4,1,'2026-05-30 05:05:50'),(35,1,1,'2026-05-30 10:38:43'),(41,3,1,'2026-06-07 05:34:23'),(42,3,2,'2026-06-07 05:34:29'),(45,3,5,'2026-06-07 05:54:07'),(46,4,2,'2026-06-07 06:23:13'),(47,8,2,'2026-06-09 10:36:02'),(48,6,1,'2026-06-11 08:04:45'),(49,6,2,'2026-06-11 08:04:49'),(50,6,5,'2026-06-11 08:04:52');
/*!40000 ALTER TABLE `watchlists` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-06-16 17:54:34
