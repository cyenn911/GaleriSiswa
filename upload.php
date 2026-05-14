<?php
require_once __DIR__ . '/../config.php';
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$requiredFields = ['judul', 'nama_siswa', 'kelas', 'kategori'];
foreach ($requiredFields as $field) {
    if (empty($_POST[$field])) {
        jsonResponse(['success' => false, 'message' => "Field '$field' wajib diisi"], 400);
    }
}

if (!isset($_FILES['gambar']) || $_FILES['gambar']['error'] !== UPLOAD_ERR_OK) {
    jsonResponse(['success' => false, 'message' => 'File gambar wajib diupload'], 400);
}

$file = $_FILES['gambar'];

if ($file['size'] > MAX_FILE_SIZE) {
    jsonResponse(['success' => false, 'message' => 'Ukuran file maksimal 5MB'], 400);
}

if (!in_array($file['type'], ALLOWED_TYPES)) {
    jsonResponse(['success' => false, 'message' => 'Hanya file JPG dan PNG yang diperbolehkan'], 400);
}

$ext = pathinfo($file['name'], PATHINFO_EXTENSION);
$filename = uniqid('karya_') . '_' . time() . '.' . $ext;
$filepath = UPLOAD_DIR . $filename;

if (!move_uploaded_file($file['tmp_name'], $filepath)) {
    jsonResponse(['success' => false, 'message' => 'Gagal menyimpan file'], 500);
}

$allowedKategori = ['IOT', 'GAME', 'APLIKASI', 'WEBSITE'];
$kategori = strtoupper($_POST['kategori']);
if (!in_array($kategori, $allowedKategori)) {
    jsonResponse(['success' => false, 'message' => 'Kategori tidak valid. Pilih: IOT, GAME, APLIKASI, atau WEBSITE'], 400);
}

$pdo = getDB();
$stmt = $pdo->prepare("
    INSERT INTO karya (judul, nama_siswa, kelas, kategori, keterangan, gambar, tahun, status)
    VALUES (:judul, :nama_siswa, :kelas, :kategori, :keterangan, :gambar, :tahun, 'pending')
");

$stmt->execute([
    ':judul'       => htmlspecialchars($_POST['judul']),
    ':nama_siswa'  => htmlspecialchars($_POST['nama_siswa']),
    ':kelas'       => htmlspecialchars($_POST['kelas']),
    ':kategori'    => $kategori,
    ':keterangan'  => htmlspecialchars($_POST['keterangan'] ?? ''),
    ':gambar'      => $filename,
    ':tahun'       => date('Y'),
]);

jsonResponse(['success' => true, 'message' => 'Karya berhasil diupload! Menunggu persetujuan admin.', 'id' => $pdo->lastInsertId()]);
?>

