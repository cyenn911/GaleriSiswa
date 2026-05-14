CREATE DATABASE IF NOT EXISTS `galeri` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `galeri`;

CREATE TABLE IF NOT EXISTS `karya` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `judul` VARCHAR(255) NOT NULL,
  `nama_siswa` VARCHAR(100) NOT NULL,
  `kelas` VARCHAR(50) NOT NULL,
  `kategori` ENUM('IOT','GAME','APLIKASI','WEBSITE') NOT NULL,
  `keterangan` TEXT DEFAULT NULL,
  `gambar` VARCHAR(255) NOT NULL,
  `tahun` VARCHAR(10) DEFAULT NULL,
  `status` ENUM('pending','approved') NOT NULL DEFAULT 'pending',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_kategori` (`kategori`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `karya` (`judul`, `nama_siswa`, `kelas`, `kategori`, `keterangan`, `gambar`, `tahun`, `status`) VALUES
('Mahakarya', 'Razan', 'SIJA 2025', 'WEBSITE', 'Karya seni digital yang menggambarkan kreativitas tanpa batas.', 'razan.jpg', '2025', 'approved');
