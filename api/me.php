<?php
require __DIR__ . '/config.php';
respond(['user' => $_SESSION['user'] ?? null]);