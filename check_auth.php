<?php
require_once __DIR__ . '/../config.php';
session_start();
header('Content-Type: application/json; charset=utf-8');
$isLoggedIn = isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true;
jsonResponse(['success' => true, 'logged_in' => $isLoggedIn]);
?>
