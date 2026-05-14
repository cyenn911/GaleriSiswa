<?php
require_once __DIR__ . '/../config.php';
session_start();
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$input = json_decode(file_get_contents('php://input'), true);
$username = $input['username'] ?? '';
$password = $input['password'] ?? '';

if ($username === ADMIN_USERNAME && $password === ADMIN_PASSWORD) {
    $_SESSION['admin_logged_in'] = true;
    jsonResponse(['success' => true, 'message' => 'Login berhasil']);
} else {
    jsonResponse(['success' => false, 'message' => 'Username atau password salah'], 401);
}
?>
