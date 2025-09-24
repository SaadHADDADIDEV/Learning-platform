<?php
require_once __DIR__ . '/vendor/autoload.php';

if (!class_exists('Google_Client')) {
    echo "Google_Client non chargé";
    exit;
}

echo "Google_Client chargé correctement";
