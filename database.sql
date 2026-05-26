-- MySQL dump 10.13  Distrib 8.0.45, for Linux (x86_64)
--
-- Host: localhost    Database: wpoets_db
-- ------------------------------------------------------
-- Server version	8.0.45-0ubuntu0.24.04.1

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
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `icon_svg` text NOT NULL COMMENT 'Inline SVG string for the tab icon',
  `color` varchar(20) NOT NULL DEFAULT '#3ab4c8' COMMENT 'Slider background hex',
  `sort_order` tinyint unsigned NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Learning','https://raw.githubusercontent.com/kartik08-it/full-stack-test/660525b4b3bc42c631bda6ef774a92268142a89b/files/images/DL-learning.svg','#3ab4c8',1,1,'2026-05-23 09:25:11'),(2,'Technology','https://raw.githubusercontent.com/kartik08-it/full-stack-test/660525b4b3bc42c631bda6ef774a92268142a89b/files/images/DL-technology.svg','#2c6fad',2,1,'2026-05-23 09:25:11'),(3,'Communication','https://raw.githubusercontent.com/kartik08-it/full-stack-test/660525b4b3bc42c631bda6ef774a92268142a89b/files/images/DL-communication.svg','#1d6a4f',3,1,'2026-05-23 09:25:11');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `gallery_images`
--

DROP TABLE IF EXISTS `gallery_images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `gallery_images` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `category_id` int unsigned NOT NULL,
  `image_url` varchar(500) NOT NULL COMMENT 'URL or relative path to image',
  `alt_text` varchar(200) NOT NULL DEFAULT '',
  `sort_order` tinyint unsigned NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_image_category` (`category_id`),
  CONSTRAINT `fk_image_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `gallery_images`
--

LOCK TABLES `gallery_images` WRITE;
/*!40000 ALTER TABLE `gallery_images` DISABLE KEYS */;
INSERT INTO `gallery_images` VALUES (1,1,'https://raw.githubusercontent.com/kartik08-it/full-stack-test/refs/heads/master/files/images/DL-Learning-1.jpg','Learning project screenshot 1',1,1,'2026-05-23 09:25:11'),(5,2,'https://raw.githubusercontent.com/kartik08-it/full-stack-test/refs/heads/master/files/images/DL-Technology.jpg','Technology project screenshot 1',1,1,'2026-05-23 09:25:11'),(9,3,'https://raw.githubusercontent.com/kartik08-it/full-stack-test/refs/heads/master/files/images/DL-Communication.jpg','Communication project screenshot 1',1,1,'2026-05-23 09:25:11');
/*!40000 ALTER TABLE `gallery_images` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `slides`
--

DROP TABLE IF EXISTS `slides`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `slides` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `category_id` int unsigned NOT NULL,
  `eyebrow` varchar(120) NOT NULL COMMENT 'Small label above the title',
  `title` varchar(255) NOT NULL,
  `link_url` varchar(255) NOT NULL DEFAULT '#',
  `link_label` varchar(80) NOT NULL DEFAULT 'Learn More',
  `sort_order` tinyint unsigned NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_slide_category` (`category_id`),
  CONSTRAINT `fk_slide_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `slides`
--

LOCK TABLES `slides` WRITE;
/*!40000 ALTER TABLE `slides` DISABLE KEYS */;
INSERT INTO `slides` VALUES (1,1,'Digital Learning Infrastructure','Usability enhancement and Training for Transaction Portal for Customers','#','Learn More',1,1,'2026-05-23 09:25:11'),(2,1,'Digital Learning Infrastructure','Interactive e-learning modules with real-time assessment tools','#','Learn More',2,1,'2026-05-23 09:25:11'),(3,1,'Digital Learning Infrastructure','Blended learning solutions for enterprise workforce development','#','Learn More',3,1,'2026-05-23 09:25:11'),(4,2,'Technology Solutions','Cloud-native infrastructure design and DevOps pipeline automation','#','Learn More',1,1,'2026-05-23 09:25:11'),(5,2,'Technology Solutions','Scalable API architecture for high-traffic enterprise platforms','#','Learn More',2,1,'2026-05-23 09:25:11'),(6,2,'Technology Solutions','AI-powered analytics dashboards for real-time business intelligence','#','Learn More',3,1,'2026-05-23 09:25:11'),(7,3,'Communication Strategy','Omnichannel customer engagement platform design and deployment','#','Learn More',1,1,'2026-05-23 09:25:11'),(8,3,'Communication Strategy','Brand identity and messaging framework for global market entry','#','Learn More',2,1,'2026-05-23 09:25:11'),(9,3,'Communication Strategy','Internal communications portal for distributed workforce teams','#','Learn More',3,1,'2026-05-23 09:25:11'),(10,1,'New Way of Learning','New Way of Learning: Smarter, Faster, and More Interactive Education for the Future.','https://image-processor-storage.s3.us-west-2.amazonaws.com/images/3cf61c1011912a2173ea4dfa260f1108/halo-of-neon-ring-illuminated-in-the-stunning-landscape-of-yosemite.jpg','Learn More',4,1,'2026-05-24 17:06:54');
/*!40000 ALTER TABLE `slides` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-05-26 19:15:15
