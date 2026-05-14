
<?php
require_once __DIR__ . '/../config.php';
requireAdmin();
header('Content-Type: application/json; charset=utf-8');

$pdo = getDB();
$stmt = $pdo->query("SELECT * FROM karya WHERE status = 'pending' ORDER BY created_at DESC");
$photos = $stmt->fetchAll();

foreach ($photos as &$photo) {
    if (!filter_var($photo['gambar'], FILTER_VALIDATE_URL) && strpos($photo['gambar'], 'uploads/') !== 0) {
        $photo['gambar'] = UPLOAD_URL . $photo['gambar'];
    }
}

jsonResponse(['success' => true, 'data' => $photos, 'total' => count($photos)]);
?>

