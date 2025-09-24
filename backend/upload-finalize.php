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
$totalChunks = $input['totalChunks'];

$tempDir = '../uploads/temp/' . $uploadId;
$finalDir = '../uploads/videos/';

// Créer le dossier final
if (!file_exists($finalDir)) {
    mkdir($finalDir, 0777, true);
}

// Vérifier que tous les chunks sont présents
for ($i = 0; $i < $totalChunks; $i++) {
    $chunkFile = $tempDir . '/chunk_' . $i;
    if (!file_exists($chunkFile)) {
        echo json_encode(['success' => false, 'error' => 'Missing chunk ' . $i]);
        exit;
    }
}

// Assembler les chunks
$finalFile = $finalDir . $filename;
$output = fopen($finalFile, 'wb');

if (!$output) {
    echo json_encode(['success' => false, 'error' => 'Cannot create final file']);
    exit;
}

for ($i = 0; $i < $totalChunks; $i++) {
    $chunkFile = $tempDir . '/chunk_' . $i;
    $chunk = fopen($chunkFile, 'rb');
    
    if ($chunk) {
        while (!feof($chunk)) {
            fwrite($output, fread($chunk, 8192));
        }
        fclose($chunk);
        unlink($chunkFile); // Supprimer le chunk
    }
}

fclose($output);

// Nettoyer le dossier temporaire
unlink($tempDir . '/metadata.json');
rmdir($tempDir);

echo json_encode([
    'success' => true, 
    'filename' => $filename,
    'path' => $finalFile,
    'size' => filesize($finalFile)
]);
?>