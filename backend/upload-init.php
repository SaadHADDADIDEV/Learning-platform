<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$uploadId = $input['uploadId'];
$filename = $input['filename'];
$filesize = $input['filesize'];
$totalChunks = $input['totalChunks'];

// Créer le dossier temporaire
$tempDir = '../uploads/temp/' . $uploadId;
if (!file_exists($tempDir)) {
    mkdir($tempDir, 0777, true);
}

// Sauvegarder les métadonnées
$metadata = [
    'filename' => $filename,
    'filesize' => $filesize,
    'totalChunks' => $totalChunks,
    'uploadId' => $uploadId,
    'created' => time()
];

file_put_contents($tempDir . '/metadata.json', json_encode($metadata));

echo json_encode(['success' => true, 'uploadId' => $uploadId]);
?>