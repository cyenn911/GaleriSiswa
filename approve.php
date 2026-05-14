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
$stmt = $pdo->prepare("SELECT * FROM karya WHERE id = :id AND status = 'pending'");
$stmt->execute([':id' => $id]);
$photo = $stmt->fetch();

if (!$photo) {
    jsonResponse(['success' => false, 'message' => 'Karya tidak ditemukan atau sudah disetujui'], 404);
}

$stmt = $pdo->prepare("UPDATE karya SET status = 'approved' WHERE id = :id");
$stmt->execute([':id' => $id]);

jsonResponse(['success' => true, 'message' => 'Karya berhasil disetujui dan ditampilkan di galeri']);
?>
