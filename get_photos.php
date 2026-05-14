<?php
require_once __DIR__ . '/../config.php';
header('Content-Type: application/json; charset=utf-8');

$pdo = getDB();
$sql = "SELECT * FROM karya WHERE status = 'approved' ORDER BY created_at DESC";
$params = [];

if (!empty($_GET['kategori'])) {
    $sql = "SELECT * FROM karya WHERE status = 'approved' AND kategori = :kategori ORDER BY created_at DESC";
    $params[':kategori'] = $_GET['kategori'];
}

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$photos = $stmt->fetchAll();

foreach ($photos as &$photo) {
    if (!filter_var($photo['gambar'], FILTER_VALIDATE_URL) && strpos($photo['gambar'], 'uploads/') !== 0) {
        $photo['gambar'] = UPLOAD_URL . $photo['gambar'];
    }
}

jsonResponse(['success' => true, 'data' => $photos, 'total' => count($photos)]);
?>
