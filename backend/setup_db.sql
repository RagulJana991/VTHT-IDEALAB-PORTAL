CREATE DATABASE IF NOT EXISTS `aicte`;
USE `aicte`;

-- phpMyAdmin SQL Dump
-- version 5.1.1
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Jun 11, 2026 at 03:26 PM
-- Server version: 10.3.39-MariaDB
-- PHP Version: 7.2.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `velhight_aicteidealab`
--

-- --------------------------------------------------------

--
-- Table structure for table `academic_yearsil`
--

CREATE TABLE `academic_yearsil` (
  `id` int(11) NOT NULL,
  `label` varchar(50) NOT NULL,
  `is_current` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `academic_yearsil`
--

INSERT INTO `academic_yearsil` (`id`, `label`, `is_current`) VALUES
(1, '1 year', 1),
(2, '2 year', 1),
(3, '3 year', 1),
(4, '4 year', 1);

-- --------------------------------------------------------

--
-- Table structure for table `admins`
--

CREATE TABLE `admins` (
  `id` int(11) NOT NULL,
  `hts_id` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `is_first_login` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `admins`
--

INSERT INTO `admins` (`id`, `hts_id`, `email`, `password`, `is_first_login`, `created_at`) VALUES
(1, '13872', 'janaragul566@gmail.com', '$2y$10$Rg1IN7Kku2L5/dI8GpbfIOgq8n.ryzOt/UKpuSEN6WOLhQk9FlFqW', 0, '2026-03-16 09:54:37');

-- --------------------------------------------------------

--
-- Table structure for table `attendanceil`
--

CREATE TABLE `attendanceil` (
  `id` int(11) NOT NULL,
  `event_id` int(11) NOT NULL,
  `student_id` bigint(20) NOT NULL,
  `user_type` enum('INSTITUTIONAL','SCHOOL') DEFAULT 'INSTITUTIONAL',
  `session_date` date NOT NULL,
  `session_type` enum('FN','AN') NOT NULL,
  `status` enum('Present','Absent') DEFAULT 'Present',
  `marked_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `attendanceil`
--


-- --------------------------------------------------------

--
-- Table structure for table `awards_master`
--

CREATE TABLE `awards_master` (
  `id` int(11) NOT NULL,
  `award_type` enum('National','International') NOT NULL,
  `award_name` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `awards_master`
--

INSERT INTO `awards_master` (`id`, `award_type`, `award_name`) VALUES
(22, 'National', 'Budding Engineering Innovation Award by NASSCOM'),
(5, 'National', 'Chhatra Vishwakarma Awards, by AICTE'),
(6, 'National', 'Clean and Smart Campus Award, by AICTE'),
(16, 'National', 'Concur Innovation Awards by Concur Technologies India Pvt Ltd'),
(1, 'National', 'CSIR Award for S&T Innovation for Rural Development (CAIRD) by CSIR'),
(2, 'National', 'CSIR Innovation Award for School Children (CIASC)'),
(8, 'National', 'E-Innovation Award by Mugu International Foundation'),
(17, 'National', 'Fintech India Innovation Awards'),
(7, 'National', 'Gandhian Young Technological Innovation Awards (GYTI) by SRISTI'),
(9, 'National', 'Golden Peacock Eco-Innovation Award (GPEIA)'),
(18, 'National', 'India IT Innovation Awards by Lenovo'),
(23, 'National', 'Innovation for India Awards, Marico Innovation Foundation'),
(11, 'National', 'ISGF Innovation Awards by India Smart Grid Forum'),
(20, 'National', 'Knimibus Young Innovator Award'),
(3, 'National', 'National Award for Innovative Practices & Experiments in Education for Schools and Teachers'),
(19, 'National', 'National Awards for Innovations by The Akshaya Patra Foundation'),
(13, 'National', 'National Innovation Award by NRDC'),
(15, 'National', 'National Innovation Challenge Award, DST'),
(14, 'National', 'National Productivity and Innovation Awards'),
(21, 'National', 'PDMA India Innovation Contest'),
(12, 'National', 'Quality Innovation Award by Indian Society for Quality'),
(10, 'National', 'Safety Innovation Award by the Institute of Engineers'),
(4, 'National', 'Smart India Hackathon, MOE'),
(49, 'International', '3D Printing Industry Awards'),
(31, 'International', 'Amazon Launchpad Innovation Awards'),
(27, 'International', 'BIG Innovation Awards by Business Intelligence Group'),
(40, 'International', 'Cresta Awards'),
(30, 'International', 'E&T Innovation Awards by Institute of Engineering and Technology'),
(37, 'International', 'Edison Awards'),
(24, 'International', 'ERCI Innovation Award'),
(33, 'International', 'Global Aquaculture Innovation Award'),
(39, 'International', 'Green Concept Award'),
(38, 'International', 'Green Product Award'),
(50, 'International', 'Hiiibrand Awards'),
(41, 'International', 'IEEE Standards Association Awards'),
(35, 'International', 'iF Design Award'),
(34, 'International', 'International Design Excellence Awards (IDEA)'),
(25, 'International', 'International Innovation Award for Sustainable Food and Agriculture (UN FAO)'),
(32, 'International', 'JEC World Innovation Awards'),
(42, 'International', 'Jing Shan Classic Cultural and Creative Arts Awards'),
(45, 'International', 'K-Design Award'),
(43, 'International', 'Lexus Design Awards'),
(44, 'International', 'LIT Lighting Design Awards'),
(47, 'International', 'London International Creative Competition'),
(29, 'International', 'NADO Innovation Awards'),
(46, 'International', 'One Show Award'),
(28, 'International', 'Red Hat Innovation Awards'),
(26, 'International', 'SMEIEF Top 30 Innovation Awards (SVIEF)'),
(36, 'International', 'Spark Design and Architecture Awards'),
(48, 'International', 'The Drum Awards for Design');

-- --------------------------------------------------------

--
-- Table structure for table `certificate_recordsil`
--

CREATE TABLE `certificate_recordsil` (
  `id` int(11) NOT NULL,
  `certificate_number` varchar(100) NOT NULL,
  `event_id` int(11) NOT NULL,
  `event_name` varchar(255) NOT NULL,
  `student_id` int(11) NOT NULL,
  `student_name` varchar(255) NOT NULL,
  `department` varchar(100) NOT NULL,
  `issued_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `certificate_recordsil`
--


-- --------------------------------------------------------

--
-- Table structure for table `departmentsil`
--

CREATE TABLE `departmentsil` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `code` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `departmentsil`
--

INSERT INTO `departmentsil` (`id`, `name`, `code`) VALUES
(1, 'Computer Science and Engineering', 'CSE'),
(2, 'Computer Science and Engineering (AI&ML)', 'CSE_AIML'),
(3, 'Artificial Intelligence and Data Science', 'AIDS'),
(4, 'Information Technology', 'IT'),
(5, 'Electronics and Communication Engineering', 'ECE'),
(6, 'Civil Engineering', 'CIVIL'),
(7, 'Bio Technology', 'BIO'),
(8, 'Mechanical Engineering', 'MECH'),
(9, 'Chemical Engineering', 'CHEM');

-- --------------------------------------------------------

--
-- Table structure for table `eventsil`
--

CREATE TABLE `eventsil` (
  `id` int(11) NOT NULL,
  `event_number` varchar(50) NOT NULL,
  `event_type` varchar(100) NOT NULL,
  `department_id` varchar(255) DEFAULT 'All',
  `academic_year_id` varchar(100) DEFAULT 'All',
  `section_id` int(11) DEFAULT NULL,
  `student_type_id` int(11) DEFAULT NULL,
  `event_name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `detailed_report` longtext DEFAULT NULL,
  `agenda_format` varchar(50) DEFAULT 'paragraph',
  `guest_profile_text` longtext DEFAULT NULL,
  `guest_profile_format` varchar(50) DEFAULT 'paragraph',
  `guest_profile_photo` varchar(255) DEFAULT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `approval_doc_path` varchar(255) DEFAULT NULL,
  `brochure_path` varchar(255) DEFAULT NULL,
  `status` enum('DRAFT','Registration Open','LIVE','Completed','Archived') DEFAULT 'DRAFT',
  `created_by_admin` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `eventsil`
--


-- --------------------------------------------------------

--
-- Table structure for table `event_awards`
--

CREATE TABLE `event_awards` (
  `id` int(11) NOT NULL,
  `event_id` int(11) DEFAULT NULL,
  `award_type` enum('National','International') NOT NULL,
  `award_name` varchar(255) NOT NULL,
  `rank` varchar(255) NOT NULL,
  `certificate_path` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `event_awards`
--


-- --------------------------------------------------------

--
-- Table structure for table `event_evidenceil`
--

CREATE TABLE `event_evidenceil` (
  `id` int(11) NOT NULL,
  `event_id` int(11) NOT NULL,
  `category` varchar(100) NOT NULL,
  `file_name` varchar(255) NOT NULL,
  `file_path` varchar(255) NOT NULL,
  `status` varchar(50) DEFAULT 'Uploaded',
  `uploaded_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `event_evidenceil`
--


-- --------------------------------------------------------

--
-- Table structure for table `event_expensesil`
--

CREATE TABLE `event_expensesil` (
  `id` int(11) NOT NULL,
  `event_id` int(11) NOT NULL,
  `category` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `amount` decimal(10,2) NOT NULL,
  `quantity` int(11) DEFAULT 1,
  `remarks` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `bill_no` varchar(255) DEFAULT '',
  `expense_date` varchar(255) DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `event_expensesil`
--


-- --------------------------------------------------------

--
-- Table structure for table `facultiesil`
--

CREATE TABLE `facultiesil` (
  `id` bigint(20) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `hts_id` varchar(50) NOT NULL,
  `department_id` int(11) DEFAULT NULL,
  `mobile_number` varchar(20) DEFAULT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `password_updated_at` datetime DEFAULT NULL,
  `is_first_login` tinyint(1) DEFAULT 1,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `profile_photo` varchar(255) DEFAULT NULL,
  `dob` date DEFAULT NULL,
  `section` varchar(10) DEFAULT NULL,
  `resume_link` varchar(255) DEFAULT NULL,
  `github_link` varchar(255) DEFAULT NULL,
  `linkedin_link` varchar(255) DEFAULT NULL,
  `portfolio_link` varchar(255) DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `facultiesil`
--


-- --------------------------------------------------------

--
-- Table structure for table `feedbackil`
--

CREATE TABLE `feedbackil` (
  `id` int(11) NOT NULL,
  `event_id` int(11) NOT NULL,
  `student_id` bigint(20) NOT NULL,
  `user_type` enum('INSTITUTIONAL','SCHOOL') DEFAULT 'INSTITUTIONAL',
  `rating` int(11) DEFAULT NULL CHECK (`rating` between 1 and 5),
  `comments` text DEFAULT NULL,
  `submitted_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `feedbackil`
--


-- --------------------------------------------------------

--
-- Table structure for table `issued_certificatesil`
--

CREATE TABLE `issued_certificatesil` (
  `id` int(11) NOT NULL,
  `event_id` int(11) NOT NULL,
  `student_id` bigint(20) NOT NULL,
  `user_type` enum('INSTITUTIONAL','SCHOOL') DEFAULT 'INSTITUTIONAL',
  `certificate_number` varchar(100) NOT NULL,
  `issued_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `issued_certificatesil`
--


-- --------------------------------------------------------

--
-- Table structure for table `lab_access_requestsil`
--

CREATE TABLE `lab_access_requestsil` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `user_type` enum('INSTITUTIONAL','SCHOOL') DEFAULT 'INSTITUTIONAL',
  `student_name` varchar(255) NOT NULL,
  `vh_number` varchar(20) NOT NULL,
  `dept_name` varchar(100) NOT NULL,
  `academic_year` varchar(50) NOT NULL,
  `mobile` varchar(15) NOT NULL,
  `email` varchar(255) NOT NULL,
  `project_title` varchar(255) NOT NULL,
  `purpose` text NOT NULL,
  `lab_type` varchar(100) NOT NULL,
  `target_depts` text NOT NULL,
  `start_time` datetime NOT NULL,
  `end_time` datetime NOT NULL,
  `team_members` text DEFAULT NULL,
  `team_size` int(11) DEFAULT 1,
  `has_faculty` tinyint(1) DEFAULT 0,
  `faculty_name` varchar(255) DEFAULT NULL,
  `supporting_doc` varchar(255) DEFAULT NULL,
  `status` enum('Pending','Approved','Rejected') DEFAULT 'Pending',
  `admin_remarks` text DEFAULT NULL,
  `lab_room` varchar(255) DEFAULT NULL,
  `supervisor` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `lab_masteril`
--

CREATE TABLE `lab_masteril` (
  `id` int(11) NOT NULL,
  `lab_name` varchar(255) NOT NULL,
  `capacity` int(11) DEFAULT 30,
  `icon_name` varchar(50) DEFAULT 'Monitor',
  `status` enum('Available','Maintenance','Closed') DEFAULT 'Available',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `lab_masteril`
--

INSERT INTO `lab_masteril` (`id`, `lab_name`, `capacity`, `icon_name`, `status`, `created_at`) VALUES
(1, 'Unmanned Aerial Vehicle Lab', 30, 'flask', 'Available', '2026-06-11 05:59:50'),
(2, 'Immersive Technologies Lab', 30, 'flask', 'Available', '2026-06-11 05:59:50'),
(3, 'Additive Manufacturing Lab', 30, 'flask', 'Available', '2026-06-11 05:59:50'),
(4, 'Laser Technology Lab', 30, 'flask', 'Available', '2026-06-11 05:59:50'),
(5, 'Internet of Things (IoT) Lab', 30, 'flask', 'Available', '2026-06-11 05:59:50'),
(6, 'PCB Design Lab', 30, 'flask', 'Available', '2026-06-11 05:59:50'),
(7, 'Robotics Lab', 30, 'flask', 'Available', '2026-06-11 05:59:50'),
(8, 'Artificial Intelligence Lab', 30, 'flask', 'Available', '2026-06-11 05:59:50'),
(9, 'Antenna Design Lab', 30, 'flask', 'Available', '2026-06-11 05:59:50'),
(10, 'Arduino Lab', 30, 'flask', 'Available', '2026-06-11 05:59:50'),
(11, 'MATLAB / SIMULINK Lab', 30, 'flask', 'Available', '2026-06-11 05:59:50'),
(12, 'Edge AI Lab', 30, 'flask', 'Available', '2026-06-11 05:59:50'),
(13, 'Advanced Manufacturing Lab', 30, 'flask', 'Available', '2026-06-11 05:59:50'),
(14, 'Design Thinking Lab', 30, 'flask', 'Available', '2026-06-11 05:59:50'),
(15, 'Simulation Lab', 30, 'flask', 'Available', '2026-06-11 05:59:50');

-- --------------------------------------------------------

--
-- Table structure for table `registrationsil`
--

CREATE TABLE `registrationsil` (
  `id` int(11) NOT NULL,
  `event_id` int(11) NOT NULL,
  `student_id` bigint(20) NOT NULL,
  `user_type` enum('INSTITUTIONAL','SCHOOL') DEFAULT 'INSTITUTIONAL',
  `status` enum('Pending','Approved','Rejected') DEFAULT 'Pending',
  `registered_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `approved_at` datetime DEFAULT NULL,
  `approved_by_admin` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `registrationsil`
--


-- --------------------------------------------------------

--
-- Table structure for table `registration_otps`
--

CREATE TABLE `registration_otps` (
  `id` int(11) NOT NULL,
  `email` varchar(255) NOT NULL,
  `otp` varchar(6) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `registration_otps`
--


-- --------------------------------------------------------

--
-- Table structure for table `reportsil`
--

CREATE TABLE `reportsil` (
  `id` int(11) NOT NULL,
  `event_id` int(11) DEFAULT NULL,
  `report_type` varchar(100) NOT NULL,
  `report_name` varchar(255) NOT NULL,
  `file_path` varchar(255) NOT NULL,
  `metadata` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `generated_by` varchar(100) DEFAULT NULL,
  `generated_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Table structure for table `school_users`
--

CREATE TABLE `school_users` (
  `id` int(11) NOT NULL,
  `user_type` enum('STUDENT','TEACHER') NOT NULL,
  `full_name` varchar(255) NOT NULL,
  `gender` varchar(50) DEFAULT NULL,
  `school_name` varchar(255) NOT NULL,
  `roll_no_id` varchar(100) DEFAULT NULL,
  `class_grade` varchar(50) DEFAULT NULL,
  `designation` varchar(100) DEFAULT NULL,
  `specialization` varchar(100) DEFAULT NULL,
  `parent_name` varchar(255) DEFAULT NULL,
  `contact_no` varchar(20) NOT NULL,
  `email` varchar(255) NOT NULL,
  `city` varchar(100) DEFAULT NULL,
  `experience_years` int(11) DEFAULT 0,
  `password` varchar(255) NOT NULL,
  `aicte_id` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `school_users`
--


-- --------------------------------------------------------

--
-- Table structure for table `sectionsil`
--

CREATE TABLE `sectionsil` (
  `id` int(11) NOT NULL,
  `label` varchar(50) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `sectionsil`
--

INSERT INTO `sectionsil` (`id`, `label`, `created_at`) VALUES
(1, 'A Section', '2026-03-23 12:06:16'),
(2, 'B Section', '2026-03-23 12:06:16'),
(3, 'C Section', '2026-03-23 12:06:16');

-- --------------------------------------------------------

--
-- Table structure for table `skillsil`
--

CREATE TABLE `skillsil` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `category` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `icon` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `skillsil`
--

INSERT INTO `skillsil` (`id`, `name`, `category`, `description`, `icon`) VALUES
(1, 'Artificial Intelligence', 'AI', 'Machine Learning, Deep Learning, Computer Vision', NULL),
(2, 'Cloud Computing', 'Cloud', 'AWS, Azure, DevOps and Cloud Architecture', NULL),
(3, 'Internet of Things (IoT)', 'IoT Systems', 'Embedded systems, Sensors, Hardware interface', NULL),
(4, 'Data Science', 'Data', 'Data Analytics, Visualization, SQL, Big Data', NULL),
(5, 'Robotics', 'Robotics', 'Automation, Robot Kinematics, Control systems', NULL),
(6, 'Web Development', 'Full Stack', 'Modern frontend and robust backend architectures', NULL),
(7, 'Cybersecurity', 'Security', 'Network safety, Ethical hacking, Data protection', NULL),
(8, 'Frontend Development', 'Engineering', NULL, NULL),
(9, 'Backend Core', 'Engineering', NULL, NULL),
(10, 'Database Management', 'Infrastructure', NULL, NULL),
(11, 'Cloud Architecture', 'Cloud', NULL, NULL),
(12, 'AI & Machine Learning', 'AI', NULL, NULL),
(13, 'Internet of Things', 'Hardware', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `skill_badgesil`
--

CREATE TABLE `skill_badgesil` (
  `id` int(11) NOT NULL,
  `badge_name` varchar(100) NOT NULL,
  `skill_id` int(11) NOT NULL,
  `required_points` int(11) NOT NULL,
  `icon` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `skill_eventsil`
--

CREATE TABLE `skill_eventsil` (
  `id` int(11) NOT NULL,
  `event_id` int(11) NOT NULL,
  `skill_id` int(11) NOT NULL,
  `points_awarded` int(11) DEFAULT 20
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `studentsil`
--

CREATE TABLE `studentsil` (
  `id` bigint(20) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `profile_photo` varchar(255) DEFAULT NULL,
  `dob` date DEFAULT NULL,
  `section` varchar(10) DEFAULT NULL,
  `vh_number` varchar(50) NOT NULL,
  `department_id` int(11) DEFAULT NULL,
  `academic_year_id` int(11) DEFAULT NULL,
  `section_id` int(11) DEFAULT NULL,
  `student_type_id` int(11) DEFAULT NULL,
  `semester` varchar(20) DEFAULT NULL,
  `mobile_number` varchar(20) DEFAULT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `password_updated_at` datetime DEFAULT NULL,
  `is_first_login` tinyint(1) DEFAULT 1,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `resume_link` varchar(255) DEFAULT NULL,
  `github_link` varchar(255) DEFAULT NULL,
  `linkedin_link` varchar(255) DEFAULT NULL,
  `portfolio_link` varchar(255) DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `studentsil`
--


-- --------------------------------------------------------

--
-- Table structure for table `student_skillsil`
--

CREATE TABLE `student_skillsil` (
  `id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `user_type` enum('INSTITUTIONAL','SCHOOL') DEFAULT 'INSTITUTIONAL',
  `skill_id` int(11) NOT NULL,
  `points` int(11) DEFAULT 0,
  `progress_percentage` int(11) DEFAULT 0,
  `level` varchar(20) DEFAULT 'Beginner',
  `last_updated` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `student_skillsil`
--


-- --------------------------------------------------------

--
-- Table structure for table `student_typesil`
--

CREATE TABLE `student_typesil` (
  `id` int(11) NOT NULL,
  `label` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `student_typesil`
--

INSERT INTO `student_typesil` (`id`, `label`) VALUES
(3, 'All Students'),
(1, 'First 30'),
(2, 'Last 30');

-- --------------------------------------------------------

--
-- Table structure for table `system_settingsil`
--

CREATE TABLE `system_settingsil` (
  `setting_key` varchar(100) NOT NULL,
  `setting_value` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `system_settingsil`
--

INSERT INTO `system_settingsil` (`setting_key`, `setting_value`) VALUES
('advanced_security', '1'),
('attendance_security', '1');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `academic_yearsil`
--
ALTER TABLE `academic_yearsil`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `label` (`label`);

--
-- Indexes for table `admins`
--
ALTER TABLE `admins`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `hts_id` (`hts_id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `attendanceil`
--
ALTER TABLE `attendanceil`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_session_attendance` (`event_id`,`student_id`,`session_date`,`session_type`),
  ADD KEY `student_id` (`student_id`);

--
-- Indexes for table `awards_master`
--
ALTER TABLE `awards_master`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_award` (`award_type`,`award_name`);

--
-- Indexes for table `certificate_recordsil`
--
ALTER TABLE `certificate_recordsil`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `certificate_number` (`certificate_number`),
  ADD UNIQUE KEY `unique_student_event` (`event_id`,`student_id`),
  ADD KEY `event_id` (`event_id`),
  ADD KEY `student_id` (`student_id`);

--
-- Indexes for table `departmentsil`
--
ALTER TABLE `departmentsil`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`);

--
-- Indexes for table `eventsil`
--
ALTER TABLE `eventsil`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_events_section` (`section_id`);

--
-- Indexes for table `event_awards`
--
ALTER TABLE `event_awards`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_event` (`event_id`);

--
-- Indexes for table `event_evidenceil`
--
ALTER TABLE `event_evidenceil`
  ADD PRIMARY KEY (`id`),
  ADD KEY `event_id` (`event_id`);

--
-- Indexes for table `event_expensesil`
--
ALTER TABLE `event_expensesil`
  ADD PRIMARY KEY (`id`),
  ADD KEY `event_id` (`event_id`);

--
-- Indexes for table `facultiesil`
--
ALTER TABLE `facultiesil`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `hts_id` (`hts_id`),
  ADD KEY `fk_faculty_dept` (`department_id`);

--
-- Indexes for table `feedbackil`
--
ALTER TABLE `feedbackil`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_feedback` (`event_id`,`student_id`),
  ADD KEY `student_id` (`student_id`);

--
-- Indexes for table `issued_certificatesil`
--
ALTER TABLE `issued_certificatesil`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `certificate_number` (`certificate_number`),
  ADD UNIQUE KEY `unique_student_event` (`event_id`,`student_id`),
  ADD KEY `student_id` (`student_id`);

--
-- Indexes for table `lab_access_requestsil`
--
ALTER TABLE `lab_access_requestsil`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user_type_lab` (`student_id`,`user_type`);

--
-- Indexes for table `lab_masteril`
--
ALTER TABLE `lab_masteril`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `lab_name` (`lab_name`);

--
-- Indexes for table `registrationsil`
--
ALTER TABLE `registrationsil`
  ADD PRIMARY KEY (`id`),
  ADD KEY `event_id` (`event_id`),
  ADD KEY `idx_user_type_student` (`student_id`,`user_type`);

--
-- Indexes for table `registration_otps`
--
ALTER TABLE `registration_otps`
  ADD PRIMARY KEY (`id`),
  ADD KEY `email` (`email`);

--
-- Indexes for table `reportsil`
--
ALTER TABLE `reportsil`
  ADD PRIMARY KEY (`id`),
  ADD KEY `event_id` (`event_id`);

--
-- Indexes for table `school_users`
--
ALTER TABLE `school_users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `aicte_id` (`aicte_id`);

--
-- Indexes for table `sectionsil`
--
ALTER TABLE `sectionsil`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `label` (`label`);

--
-- Indexes for table `skillsil`
--
ALTER TABLE `skillsil`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `skill_badgesil`
--
ALTER TABLE `skill_badgesil`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `skill_eventsil`
--
ALTER TABLE `skill_eventsil`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `event_id` (`event_id`);

--
-- Indexes for table `studentsil`
--
ALTER TABLE `studentsil`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `vh_number` (`vh_number`),
  ADD KEY `fk_student_section` (`section_id`),
  ADD KEY `fk_student_type` (`student_type_id`);

--
-- Indexes for table `student_skillsil`
--
ALTER TABLE `student_skillsil`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `student_skill` (`student_id`,`skill_id`);

--
-- Indexes for table `student_typesil`
--
ALTER TABLE `student_typesil`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `label` (`label`);

--
-- Indexes for table `system_settingsil`
--
ALTER TABLE `system_settingsil`
  ADD PRIMARY KEY (`setting_key`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `academic_yearsil`
--
ALTER TABLE `academic_yearsil`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `admins`
--
ALTER TABLE `admins`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `attendanceil`
--
ALTER TABLE `attendanceil`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=242;

--
-- AUTO_INCREMENT for table `awards_master`
--
ALTER TABLE `awards_master`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=52;

--
-- AUTO_INCREMENT for table `certificate_recordsil`
--
ALTER TABLE `certificate_recordsil`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=55;

--
-- AUTO_INCREMENT for table `departmentsil`
--
ALTER TABLE `departmentsil`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `eventsil`
--
ALTER TABLE `eventsil`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `event_awards`
--
ALTER TABLE `event_awards`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `event_evidenceil`
--
ALTER TABLE `event_evidenceil`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT for table `event_expensesil`
--
ALTER TABLE `event_expensesil`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `facultiesil`
--
ALTER TABLE `facultiesil`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `feedbackil`
--
ALTER TABLE `feedbackil`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=64;

--
-- AUTO_INCREMENT for table `issued_certificatesil`
--
ALTER TABLE `issued_certificatesil`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=55;

--
-- AUTO_INCREMENT for table `lab_access_requestsil`
--
ALTER TABLE `lab_access_requestsil`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `lab_masteril`
--
ALTER TABLE `lab_masteril`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `registrationsil`
--
ALTER TABLE `registrationsil`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=62;

--
-- AUTO_INCREMENT for table `registration_otps`
--
ALTER TABLE `registration_otps`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `reportsil`
--
ALTER TABLE `reportsil`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `school_users`
--
ALTER TABLE `school_users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `sectionsil`
--
ALTER TABLE `sectionsil`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `skillsil`
--
ALTER TABLE `skillsil`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `skill_badgesil`
--
ALTER TABLE `skill_badgesil`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `skill_eventsil`
--
ALTER TABLE `skill_eventsil`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `studentsil`
--
ALTER TABLE `studentsil`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=200;

--
-- AUTO_INCREMENT for table `student_skillsil`
--
ALTER TABLE `student_skillsil`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `student_typesil`
--
ALTER TABLE `student_typesil`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `attendanceil`
--
ALTER TABLE `attendanceil`
  ADD CONSTRAINT `attendanceil_ibfk_1` FOREIGN KEY (`event_id`) REFERENCES `eventsil` (`id`),
  ADD CONSTRAINT `attendanceil_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `studentsil` (`id`);

--
-- Constraints for table `eventsil`
--
ALTER TABLE `eventsil`
  ADD CONSTRAINT `fk_events_section` FOREIGN KEY (`section_id`) REFERENCES `sectionsil` (`id`);

--
-- Constraints for table `event_evidenceil`
--
ALTER TABLE `event_evidenceil`
  ADD CONSTRAINT `event_evidenceil_ibfk_1` FOREIGN KEY (`event_id`) REFERENCES `eventsil` (`id`);

--
-- Constraints for table `event_expensesil`
--
ALTER TABLE `event_expensesil`
  ADD CONSTRAINT `event_expensesil_ibfk_1` FOREIGN KEY (`event_id`) REFERENCES `eventsil` (`id`);

--
-- Constraints for table `facultiesil`
--
ALTER TABLE `facultiesil`
  ADD CONSTRAINT `fk_faculty_dept` FOREIGN KEY (`department_id`) REFERENCES `departmentsil` (`id`);

--
-- Constraints for table `feedbackil`
--
ALTER TABLE `feedbackil`
  ADD CONSTRAINT `feedbackil_ibfk_1` FOREIGN KEY (`event_id`) REFERENCES `eventsil` (`id`),
  ADD CONSTRAINT `feedbackil_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `studentsil` (`id`);

--
-- Constraints for table `issued_certificatesil`
--
ALTER TABLE `issued_certificatesil`
  ADD CONSTRAINT `issued_certificatesil_ibfk_1` FOREIGN KEY (`event_id`) REFERENCES `eventsil` (`id`),
  ADD CONSTRAINT `issued_certificatesil_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `studentsil` (`id`);

--
-- Constraints for table `registrationsil`
--
ALTER TABLE `registrationsil`
  ADD CONSTRAINT `registrationsil_ibfk_1` FOREIGN KEY (`event_id`) REFERENCES `eventsil` (`id`),
  ADD CONSTRAINT `registrationsil_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `studentsil` (`id`);

--
-- Constraints for table `reportsil`
--
ALTER TABLE `reportsil`
  ADD CONSTRAINT `reportsil_ibfk_1` FOREIGN KEY (`event_id`) REFERENCES `eventsil` (`id`);

--
-- Constraints for table `studentsil`
--
ALTER TABLE `studentsil`
  ADD CONSTRAINT `fk_student_section` FOREIGN KEY (`section_id`) REFERENCES `sectionsil` (`id`),
  ADD CONSTRAINT `fk_student_type` FOREIGN KEY (`student_type_id`) REFERENCES `student_typesil` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
