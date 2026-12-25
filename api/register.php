<?php
require __DIR__ . '/config.php';
require_post();

$in       = body();
$name     = trim($in['name'] ?? '');
$email    = strtolower(trim($in['email'] ?? ''));
$password = $in['password'] ?? '';

if ($name === '' || mb_strlen($name) > 100)  respond(['error' => 'Please enter your name.'], 422);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) respond(['error' => 'Please enter a valid email.'], 422);
if (strlen($password) < 6)                   respond(['error' => 'Password must be at least 6 characters.'], 422);

try {
    $stmt = db()->prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)');
    $stmt->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT)]);
    $id = (int) db()->lastInsertId();
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {   // duplicate email
        respond(['error' => 'An account with this email already exists.'], 409);
    }
    respond(['error' => 'Could not create account.'], 500);
}

session_regenerate_id(true);
$_SESSION['user'] = ['id' => $id, 'name' => $name, 'email' => $email];
respond(['user' => $_SESSION['user']], 201);