<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

include 'db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $email = $input['email'];
    
    try {
        $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ? AND role = 'sheikh'");
        $stmt->execute([$email]);
        $admin = $stmt->fetch();
        
        if ($admin) {
            echo json_encode([
                'success' => true,
                'admin_id' => $admin['id']
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'error' => 'Admin not found'
            ]);
        }
    } catch (PDOException $e) {
        echo json_encode([
            'success' => false,
            'error' => 'Database error: ' . $e->getMessage()
        ]);
    }
}
?>