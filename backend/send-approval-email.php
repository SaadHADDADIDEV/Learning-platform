<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Charger PHPMailer
require_once 'vendor/autoload.php'; // Assure-toi d'avoir installé PHPMailer via Composer

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;
use PHPMailer\PHPMailer\Exception;

// Configuration de votre email
$SMTP_HOST = 'smtp.gmail.com'; // Remplacez par votre serveur SMTP
$SMTP_PORT = 587;
$SMTP_USERNAME = 'academieirtiqae@gmail.com'; // Votre email
$SMTP_PASSWORD = 'dxhz mqjd zhgh mtqm'; // Mot de passe d'application Gmail
$FROM_EMAIL = 'academieirtiqae@gmail.com';
$FROM_NAME = 'أكاديمية الإرتقاء ';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $email = $input['email'] ?? '';
    $username = $input['username'] ?? '';
    
    if (empty($email) || empty($username)) {
        echo json_encode(['success' => false, 'error' => 'Email et nom d\'utilisateur requis']);
        exit;
    }
    
    try {
        $mail = new PHPMailer(true);
        
        // Configuration du serveur SMTP
        $mail->isSMTP();
        $mail->Host = $SMTP_HOST;
        $mail->SMTPAuth = true;
        $mail->Username = $SMTP_USERNAME;
        $mail->Password = $SMTP_PASSWORD;
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port = $SMTP_PORT;
        
        // Configuration de l'email
        $mail->setFrom($FROM_EMAIL, $FROM_NAME);
        $mail->addAddress($email, $username);
        $mail->CharSet = 'UTF-8';
        
        // Contenu de l'email
        $mail->isHTML(true);
        $mail->Subject = 'مرحباً بك - تم قبول طلب تسجيلك';
        
        $mail->Body = '
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; direction: rtl;">
            <div style="background-color: #f8f9fa; padding: 30px; border-radius: 10px; text-align: center;">
                <h1 style="color: #28a745; margin-bottom: 20px;">🕌 مرحباً بك في موقع الشيخ</h1>
                
                <h2 style="color: #333; margin-bottom: 20px;">عزيزي/عزيزتي ' . htmlspecialchars($username) . '</h2>
                
                <p style="font-size: 16px; color: #555; line-height: 1.6; margin-bottom: 20px;">
                    نحن سعداء لإبلاغك أنه تم قبول طلب تسجيلك في موقعنا بنجاح! 🎉
                </p>
                
                <div style="background-color: #d4edda; border: 1px solid #c3e6cb; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <h3 style="color: #155724; margin-bottom: 15px;">ماذا يمكنك فعله الآن؟</h3>
                    <ul style="text-align: right; color: #155724; line-height: 1.8;">
                        <li>تسجيل الدخول إلى حسابك</li>
                        <li>مشاهدة الفيديوهات التعليمية</li>
                        <li>الاستفادة من المحتوى الديني</li>
                        <li>التفاعل مع المجتمع</li>
                    </ul>
                </div>
                
                <div style="margin: 30px 0;">
                    <a href="http://localhost:3000/" style="background-color: #28a745; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                        🚀 ابدأ الآن
                    </a>
                </div>
                
                <p style="color: #666; font-size: 14px; margin-top: 30px;">
                    إذا كانت لديك أي أسئلة، لا تتردد في التواصل معنا
                </p>
                
                <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;">
                
                <p style="color: #999; font-size: 12px;">
                    هذا البريد الإلكتروني تم إرساله تلقائياً، يرجى عدم الرد عليه
                </p>
            </div>
        </div>';
        
        $mail->AltBody = 'مرحباً ' . $username . '، تم قبول طلب تسجيلك في موقع الشيخ بنجاح! يمكنك الآن تسجيل الدخول والاستفادة من المحتوى المتاح.';
        
        $mail->send();
        
        echo json_encode(['success' => true, 'message' => 'Email envoyé avec succès']);
        
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'error' => 'Erreur lors de l\'envoi de l\'email: ' . $mail->ErrorInfo]);
    }
} else {
    echo json_encode(['success' => false, 'error' => 'Méthode non autorisée']);
}
?>