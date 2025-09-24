"use client";

import { useState } from "react";

import {

  auth,

  provider,

  signInWithPopup,

  createUserWithEmailAndPassword,

  signInWithEmailAndPassword,

  sendEmailVerification,

} from "./firebase";

import styles from "./login.module.css"; // Changed to CSS Module import

import { useNavigate } from "react-router-dom";



// Fonction pour créer le compte Sheikh (à utiliser une seule fois)

// IMPORTANT: Supprimez ou commentez cette fonction après la première utilisation pour des raisons de sécurité.

const createSheikhAccount = async () => {

  try {

    const userCredential = await createUserWithEmailAndPassword(auth, "fahd29693@gmail.com", "Sheikh123!");

    const user = userCredential.user;

    console.log("Compte Sheikh créé avec succès:", user);

    console.log("UID:", user.uid);

    const res = await fetch("http://localhost/sheikh-site/backend/create-admin.php", {

      method: "POST",

      headers: { "Content-Type": "application/json" },

      body: JSON.stringify({

        uid: user.uid,

        email: user.email,

        name: "Sheikh Mohamed",

        role: "sheikh",

      }),

    });

    const data = await res.json();

    console.log("Création Sheikh réussie:", data);

    alert("Compte Sheikh créé avec succès !");

  } catch (error) {

    console.error("Erreur lors de la création du compte:", error);

    alert("Erreur: " + error.message);

  }

};



function Login({ user, userRole, setUser, setUserRole }) {

  const navigate = useNavigate();

  const [mode, setMode] = useState("google");

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [username, setUsername] = useState("");

  const [showPendingMessage, setShowPendingMessage] = useState(false);



  const handleUserResponse = (data, firebaseUser) => {

    console.log("handleUserResponse data:", data);

    if (data.success) {

      const role = data.user?.role;

      const status = data.user?.status;



      if (status === "pending") {

        console.log("🕐 Nouvel utilisateur ou en attente d'approbation.");

        setShowPendingMessage(true);

        return;

      }



      if (role === "sheikh") {

        console.log("👳‍♂️ Utilisateur est un Sheikh. Redirection directe...");

        setUser(firebaseUser);

        setUserRole("sheikh");

        localStorage.setItem("firebase_uid", firebaseUser.uid); // Store UID for Sheikh

        navigate("/dashboard-admin");

        return;

      }



      if (status === "approved") {

        console.log("✅ Utilisateur approuvé. Connexion réussie.");

        setUser(firebaseUser);

        setUserRole(role);

        localStorage.setItem("firebase_uid", firebaseUser.uid); // Store UID for approved users



        if (role === "admin") {

          navigate("/dashboard-admin");

        } else if (role === "user") {

          navigate("/UserDashboard");

        } else {

          alert("⚠️ حالة المستخدم غير معروفة.");

        }

      } else {

        alert("⚠️ حالة المستخدم غير معروفة.");

      }

    } else {

      alert("❌ خطأ من الخادم: " + (data.error || "غير معروف"));

    }

  };



  const handleGoogleLogin = async () => {

    try {

      const result = await signInWithPopup(auth, provider);

      const user = result.user;

      console.log("Utilisateur Firebase :", user);



      // Store Firebase UID in localStorage

      localStorage.setItem("firebase_uid", user.uid);



      const res = await fetch("http://localhost/sheikh-site/backend/sync-user.php", {

        method: "POST",

        headers: { "Content-Type": "application/json" },

        body: JSON.stringify({

          uid: user.uid,

          email: user.email,

          name: user.displayName,

        }),

      });



      // --- ADD THIS BLOCK FOR DETAILED ERROR LOGGING ---

      if (!res.ok) {

        const errorText = await res.text();

        console.error(`❌ Erreur HTTP: ${res.status} ${res.statusText}`);

        console.error("Réponse du serveur (non-JSON):", errorText);

        alert(

          `Erreur de connexion: Le serveur a répondu avec le statut ${res.status}. Vérifiez la console pour plus de détails.`,

        );

        return; // Stop execution if response is not OK

      }

      // --- END OF NEW BLOCK ---



      const text = await res.text();

      console.log("=== RÉPONSE BRUTE DU BACKEND ===");

      console.log(text);

      console.log("=== FIN RÉPONSE ===");



      if (!text.trim().startsWith("{")) {

        console.error("❌ La réponse ne commence pas par JSON:", text.substring(0, 100));

        alert("Erreur: Le serveur ne retourne pas du JSON. Vérifiez la console.");

        return;

      }



      try {

        const data = JSON.parse(text);

        handleUserResponse(data, user);

      } catch (e) {

        console.error("❌ Erreur de parsing JSON:", e);

        console.error("Texte reçu:", text);

        alert("خطأ من الخادم: الرد ليس بتنسيق JSON صحيح");

      }

    } catch (error) {

      console.error("Erreur complète :", error);

      alert("حدث خطأ أثناء تسجيل الدخول باستخدام Google.");

    }

  };



  const handleRegister = async () => {

    try {

      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      const user = userCredential.user;

      await sendEmailVerification(user);



      // Store Firebase UID in localStorage

      localStorage.setItem("firebase_uid", user.uid);



      const res = await fetch("http://localhost/sheikh-site/backend/sync-user.php", {

        method: "POST",

        headers: { "Content-Type": "application/json" },

        body: JSON.stringify({

          uid: user.uid,

          email: user.email,

          name: username || "مستخدم",

        }),

      });

      const data = await res.json();

      alert("تم التسجيل بنجاح! يرجى التحقق من بريدك الإلكتروني قبل تسجيل الدخول.");

      setMode("login");

    } catch (error) {

      console.error(error);

      alert("خطأ أثناء التسجيل: " + error.message);

    }

  };



  const handleEmailLogin = async () => {

    try {

      const userCredential = await signInWithEmailAndPassword(auth, email, password);

      const user = userCredential.user;

      await user.reload();



      // Store Firebase UID in localStorage

      localStorage.setItem("firebase_uid", user.uid);



      if (!user.emailVerified && user.email !== "fahd29693@gmail.com") {

        alert("يرجى التحقق من بريدك الإلكتروني قبل تسجيل الدخول.");

        return;

      }

      const res = await fetch("http://localhost/sheikh-site/backend/sync-user.php", {

        method: "POST",

        headers: { "Content-Type": "application/json" },

        body: JSON.stringify({

          uid: user.uid,

          email: user.email,

          name: username || "مستخدم",

        }),

      });

      const data = await res.json();

      handleUserResponse(data, user);

    } catch (error) {

      console.error(error);

      if (error.code === "auth/invalid-credential") {

        alert("البريد الإلكتروني أو كلمة المرور غير صحيحة.");

      } else {

        alert("خطأ أثناء تسجيل الدخول: " + error.message);

      }

    }

  };



  if (showPendingMessage) {

    return (

      <div className={styles.loginContainer}>

        <div className={styles.contentWrapper}>

          <div className={styles.loginPendingSection}>

            <div className={styles.pendingIcon}>🕐</div>

            <h2 className={styles.loginPendingSectionH2}>في انتظار الموافقة</h2>

            <p className={styles.loginPendingSectionP}>طلبك قيد المراجعة من قبل الإدارة</p>

            <p className={styles.loginPendingSectionP}>سيتم إشعارك عبر البريد الإلكتروني عند الموافقة على حسابك</p>

            <button onClick={() => setShowPendingMessage(false)} className={styles.loginSecondaryBtn}>

              العودة لتسجيل الدخول

            </button>

          </div>

        </div>

      </div>

    );

  }



  return (

    <div className={styles.loginContainer}>

      <div className={styles.contentWrapper}>

        <div className={styles.headerSection}>

          <div className={styles.logoContainer}>

            <img src="../src/assets/madarij al-hikma logo_page-0001.jpg" alt="أكاديمية أهل القرآء" className={styles.logo} />

          </div>

          <h1 className={styles.headerSectionH1}>معهد مدارج الحكمة للعلوم الشرعية</h1>

          <h2 className={styles.headerSectionH2}>تسجيل الدخول / التسجيل</h2>

        </div>

        {/* Bouton temporaire pour créer le compte Sheikh - À SUPPRIMER après utilisation */}

        <button

          onClick={createSheikhAccount}

          className={styles.sheikhBtn}

          style={{ backgroundColor: "#ff6b6b", marginBottom: "20px" }}

        >

          إنشاء حساب الشيخ (مؤقت)

        </button>

        <div className={styles.formSection}>

          {mode === "google" && (

            <div className={`${styles.modeContainer} ${styles.googleMode}`}>

              <button onClick={handleGoogleLogin} className={styles.googleBtn}>

                <div className={styles.googleIcon}>

                  <svg viewBox="0 0 24 24" width="20" height="20">

                    <path

                      fill="#4285F4"

                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"

                    />

                    <path

                      fill="#34A853"

                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"

                    />

                    <path

                      fill="#FBBC05"

                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"

                    />

                    <path

                      fill="#EA4335"

                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"

                    />

                  </svg>

                </div>

                تسجيل الدخول باستخدام Google

              </button>

              <div className={styles.divider}>

                <span>أو</span>

              </div>

              <div className={styles.modeButtons}>

                <button onClick={() => setMode("login")} className={styles.loginSecondaryBtn}>

                  تسجيل الدخول بالبريد الإلكتروني

                </button>

                <button onClick={() => setMode("register")} className={styles.loginSecondaryBtn}>

                  إنشاء حساب جديد

                </button>

              </div>

            </div>

          )}

          {mode === "register" && (

            <div className={`${styles.modeContainer} ${styles.registerMode}`}>

              <h3 className={styles.modeContainerH3}>إنشاء حساب جديد</h3>

              <div className={styles.formContainer}>

                <div className={styles.inputGroup}>

                  <input

                    type="text"

                    placeholder="اسم المستخدم "

                    value={username}

                    onChange={(e) => setUsername(e.target.value)}

                    className={styles.inputField} required

                  />

                

                </div>

                <div className={styles.inputGroup}>

                  <input

                    type="email"

                    placeholder="البريد الإلكتروني"

                    value={email}

                    onChange={(e) => setEmail(e.target.value)}

                    className={styles.inputField}

                  />

                  <div className={styles.inputDecoration}></div>

                </div>

                <div className={styles.inputGroup}>

                  <input

                    type="password"

                    placeholder="كلمة المرور"

                    value={password}

                    onChange={(e) => setPassword(e.target.value)}

                    className={styles.inputField}

                  />

                  <div className={styles.inputDecoration}></div>

                </div>

                <div className={styles.formButtons}>

                  <button onClick={handleRegister} className={styles.primaryBtn}>

                    تسجيل

                  </button>

                  <button onClick={() => setMode("google")} className={styles.backBtn}>

                    رجوع

                  </button>

                </div>

              </div>

            </div>

          )}

          {mode === "login" && (

            <div className={`${styles.modeContainer} ${styles.loginMode}`}>

              <h3 className={styles.modeContainerH3}>تسجيل الدخول</h3>

              <div className={styles.formContainer}>

                <div className={styles.inputGroup}>

                  <input

                    type="email"

                    placeholder="البريد الإلكتروني"

                    value={email}

                    onChange={(e) => setEmail(e.target.value)}

                    className={styles.inputField}

                  />

                  <div className={styles.inputDecoration}></div>

                </div>

                <div className={styles.inputGroup}>

                  <input

                    type="password"

                    placeholder="كلمة المرور"

                    value={password}

                    onChange={(e) => setPassword(e.target.value)}

                    className={styles.inputField}

                  />

                  <div className={styles.inputDecoration}></div>

                </div>

                <div className={styles.formButtons}>

                  <button onClick={handleEmailLogin} className={styles.primaryBtn}>

                    تسجيل الدخول

                  </button>

                  <button onClick={() => setMode("google")} className={styles.backBtn}>

                    رجوع

                  </button>

                </div>

              </div>

            </div>

          )}

        </div>

      </div>

    </div>

  );

}



export default Login;