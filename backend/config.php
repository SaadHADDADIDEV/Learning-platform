<?php
// Configuration de la base de données
$host = 'localhost';
$dbname = 'sheikh_site';
$username = 'root';
$password = '';

// Configuration des uploads
define('MAX_FILE_SIZE', 100 * 1024 * 1024); // 100MB
define('UPLOAD_DIR', '../uploads/');
define('VIDEO_UPLOAD_DIR', '../uploads/videos/');
define('THUMBNAIL_UPLOAD_DIR', '../uploads/thumbnails/');

// Types de fichiers autorisés
$allowedVideoTypes = [
    'video/mp4',
    'video/avi',
    'video/mov',
    'video/wmv',
    'video/flv',
    'video/webm'
];

$allowedImageTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif'
];

// Fonction pour générer un nom de fichier unique
function generateUniqueFileName($originalName) {
    $extension = pathinfo($originalName, PATHINFO_EXTENSION);
    return uniqid() . '_' . time() . '.' . $extension;
}

// Fonction pour vérifier le type de fichier
function isValidFileType($fileType, $allowedTypes) {
    return in_array($fileType, $allowedTypes);
}

// Fonction pour créer un dossier s'il n'existe pas
function createDirectoryIfNotExists($path) {
    if (!is_dir($path)) {
        mkdir($path, 0755, true);
    }
}
?>