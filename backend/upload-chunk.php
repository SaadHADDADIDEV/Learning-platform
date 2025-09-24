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

$uploadId = $_POST['uploadId'];
$chunkIndex = (int)$_POST['chunkIndex'];
$totalChunks = (int)$_POST['totalChunks'];
$filename = $_POST['filename'];

$tempDir = '../uploads/temp/' . $uploadId;

// Vérifier que le dossier existe
if (!file_exists($tempDir)) {
    echo json_encode(['success' => false, 'error' => 'Upload session not found']);
    exit;
}

// Sauvegarder le chunk
if (isset($_FILES['chunk']) && $_FILES['chunk']['error'] === UPLOAD_ERR_OK) {
    $chunkFile = $tempDir . '/chunk_' . $chunkIndex;
    
    if (move_uploaded_file($_FILES['chunk']['tmp_name'], $chunkFile)) {
        echo json_encode(['success' => true, 'chunkIndex' => $chunkIndex]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Failed to save chunk']);
    }
} else {
    echo json_encode(['success' => false, 'error' => 'No chunk received']);
}
?>