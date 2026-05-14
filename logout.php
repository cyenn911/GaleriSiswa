<?php
require_once __DIR__ . '/../config.php';
session_start();
header('Content-Type: application/json; charset=utf-8');
session_destroy();
jsonResponse(['success' => true, 'message' => 'Logout berhasil']);
?>
