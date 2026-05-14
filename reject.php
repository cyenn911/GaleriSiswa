<?php
require_once __DIR__ . '/../config.php';
requireAdmin();
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$input = json_decode(file_get_contents('php://input'), true);
$id = intval($input['id'] ?? 0);

if ($id <= 0) {
    jsonResponse(['success' => false, 'message' => 'ID tidak valid'], 400);
}

$pdo = getDB();
$stmt = $pdo->prepare("SELECT gambar FROM karya WHERE id = :id AND status = 'pending'");
$stmt->execute([':id' => $id]);
$photo = $stmt->fetch();

if (!$photo) {
    jsonResponse(['success' => false, 'message' => 'Karya tidak ditemukan'], 404);
}

$filepath = UPLOAD_DIR . $photo['gambar'];
if (file_exists($filepath)) {
    unlink($filepath);
}

$stmt = $pdo->prepare("DELETE FROM karya WHERE id = :id");
$stmt->execute([':id' => $id]);

jsonResponse(['success' => true, 'message' => 'Karya berhasil ditolak dan dihapus']);
?>
