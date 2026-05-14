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
$stmt = $pdo->prepare("SELECT * FROM karya WHERE id = :id");
$stmt->execute([':id' => $id]);
$photo = $stmt->fetch();

if (!$photo) {
    jsonResponse(['success' => false, 'message' => 'Karya tidak ditemukan'], 404);
}

$fields = [];
$params = [':id' => $id];
$editableFields = ['judul', 'nama_siswa', 'kelas', 'kategori', 'keterangan'];

foreach ($editableFields as $field) {
    if (isset($input[$field]) && $input[$field] !== '') {
        $fields[] = "$field = :$field";
        $params[":$field"] = htmlspecialchars($input[$field]);
    }
}

if (empty($fields)) {
    jsonResponse(['success' => false, 'message' => 'Tidak ada data yang diubah'], 400);
}

$sql = "UPDATE karya SET " . implode(', ', $fields) . " WHERE id = :id";
$stmt = $pdo->prepare($sql);
$stmt->execute($params);

jsonResponse(['success' => true, 'message' => 'Karya berhasil diperbarui']);
?>
