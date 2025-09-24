<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'error' => 'Méthode non autorisée']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['uid'])) {
    echo json_encode(['success' => false, 'error' => 'UID manquant']);
    exit;
}

$uid = $input['uid'];

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Vérifier l'utilisateur et son rôle
    $stmt = $pdo->prepare("SELECT id, username, email, role, status FROM users WHERE uid = ?");
    $stmt->execute([$uid]);
    
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($user) {
        // Vérifier si l'utilisateur est approuvé (sauf pour le sheikh)
        if ($user['role'] === 'sheikh' || $user['status'] === 'approved') {
            echo json_encode([
                'success' => true,
                'user' => $user
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'error' => 'Utilisateur en attente d\'approbation',
                'pending' => true
            ]);
        }
    } else {
        echo json_encode([
            'success' => false,
            'error' => 'Utilisateur non trouvé'
        ]);
    }
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'error' => 'Erreur de base de données: ' . $e->getMessage()
    ]);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => 'Erreur: ' . $e->getMessage()
    ]);
}
?>