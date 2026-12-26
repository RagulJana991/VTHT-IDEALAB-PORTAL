-- AICTE IDEA Lab Complete Schema Patch
-- Run this in phpMyAdmin SQL tab for database: velhight_idealab

ALTER TABLE `event_registration_tokens` MODIFY COLUMN `expires_at` datetime DEFAULT NULL;

DROP TABLE IF EXISTS `event_email_logs`;

CREATE TABLE `event_email_logs` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `event_id` int(11) NOT NULL,
  `student_id` bigint(20) NOT NULL,
  `email` varchar(255) NOT NULL,
  `status` enum('PENDING','SENT','FAILED','BOUNCED') DEFAULT 'PENDING',
  `attempts` int(11) DEFAULT 0,
  `last_error` text DEFAULT NULL,
  `sent_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `event_student` (`event_id`, `student_id`),
  KEY `status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- --------------------------------------------------------
-- Tables for IDEA Lab Vlogs (Vlog Reel, Real Likes, Comments)
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `vlogsil` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `caption` text DEFAULT NULL,
  `video_url` varchar(500) NOT NULL,
  `video_type` varchar(50) DEFAULT 'file',
  `thumbnail_url` varchar(500) DEFAULT NULL,
  `duration` varchar(50) DEFAULT NULL,
  `display_order` int(11) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

CREATE TABLE IF NOT EXISTS `vlog_likes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `vlog_id` int(11) NOT NULL,
  `user_identifier` varchar(100) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_vlog_likes_vlog_id` (`vlog_id`),
  KEY `idx_vlog_likes_user` (`user_identifier`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

CREATE TABLE IF NOT EXISTS `vlog_comments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `vlog_id` int(11) NOT NULL,
  `author_name` varchar(100) NOT NULL,
  `comment_text` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_vlog_comments_vlog_id` (`vlog_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- --------------------------------------------------------
-- Table for IDEA Lab Ambassadors
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `ambassadors` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `role` varchar(255) NOT NULL DEFAULT 'Student Ambassador',
  `year` varchar(100) DEFAULT NULL,
  `dept` varchar(255) NOT NULL,
  `college` varchar(500) DEFAULT 'Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College',
  `email` varchar(255) DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `domains` text DEFAULT NULL,
  `display_order` int(11) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;
