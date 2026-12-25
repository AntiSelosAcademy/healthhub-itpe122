<?php
require __DIR__ . '/config.php';
require_post();

$in       = body();
$email    = strtolower(trim($in['email'] ?? ''));
$password = $in['password'] ?? '';

$stmt = db()->prepare('SELECT id, name, email, password_hash FROM users WHERE email = ?');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    respond(['error' => 'Incorrect email or password.'], 401);
}

session_regenerate_id(true);
$_SESSION['user'] = ['id' => (int) $user['id'], 'name' => $user['name'], 'email' => $user['email']];
respond(['user' => $_SESSION['user']]);