"use client"



import { useState, useEffect } from "react"

import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"

import { GoogleOAuthProvider } from "@react-oauth/google"

import { auth } from "./firebase"

import { onAuthStateChanged, signOut } from "firebase/auth" // Importez signOut

import Login from "./login"

import DashboardAdmin from "./dashboard-admin"

import UserDashboard from "./UserDashboard" // Import UserDashboard

import ProtectedRoute from "./ProtectedRoute"



function App() {

  const [user, setUser] = useState(null) // L'objet utilisateur Firebase

  const [loading, setLoading] = useState(true)

  const [userRole, setUserRole] = useState(null)

  // NOUVEAUX ÉTATS POUR L'ID LOCAL ET LE NOM D'UTILISATEUR DE LA DB

  const [currentUserId, setCurrentUserId] = useState(null)

  const [localUsername, setLocalUsername] = useState(null)



  useEffect(() => {

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {

      setLoading(true)

      if (firebaseUser) {

        // Utilisateur Firebase connecté

        setUser(firebaseUser)



        // Tenter de récupérer l'ID local et le nom d'utilisateur depuis localStorage

        const storedLocalUserId = localStorage.getItem("localUserId")

        const storedLocalUsername = localStorage.getItem("localUsername")



        if (storedLocalUserId && storedLocalUsername) {

          setCurrentUserId(Number(storedLocalUserId))

          setLocalUsername(storedLocalUsername)

          // Si l'ID local est trouvé, on peut considérer l'utilisateur comme pleinement authentifié pour le dashboard

          // et ensuite vérifier son rôle via le backend si nécessaire pour ProtectedRoute

          try {

            const res = await fetch("http://localhost/sheikh-site/backend/check-role-user.php", {

              method: "POST",

              headers: { "Content-Type": "application/json" },

              body: JSON.stringify({

                uid: firebaseUser.uid,

              }),

            })

            const data = await res.json()

            if (data.success && data.user) {

              setUserRole(data.user.role)

            } else {

              // Si le rôle ne peut pas être vérifié, déconnecter l'utilisateur pour éviter un état incohérent

              console.error("Erreur: Rôle utilisateur non trouvé ou non valide.")

              handleLogout() // Déconnexion complète

            }

          } catch (error) {

            console.error("Erreur lors de la vérification du rôle:", error)

            handleLogout() // Déconnexion complète en cas d'erreur réseau/serveur

          }

        } else {

          // Utilisateur Firebase connecté mais pas d'ID local (nouvelle session ou localStorage vidé)

          // Rediriger vers la page de login pour que sync-user.php soit appelé et l'ID local stocké

          console.warn("Utilisateur Firebase connecté mais ID local manquant. Redirection vers le login.")

          setUser(null) // Pour forcer la redirection vers le login

          setUserRole(null)

          setCurrentUserId(null)

          setLocalUsername(null)

          // Optionnel: signOut(auth); si vous voulez forcer une nouvelle connexion complète

        }

      } else {

        // Utilisateur Firebase déconnecté

        setUser(null)

        setUserRole(null)

        setCurrentUserId(null)

        setLocalUsername(null)

        // Nettoyer localStorage en cas de déconnexion Firebase

        localStorage.removeItem("firebaseUid")

        localStorage.removeItem("localUserId")

        localStorage.removeItem("localUsername")

      }

      setLoading(false)

    })

    return () => unsubscribe()

  }, [])



  // Fonction de déconnexion centralisée

  const handleLogout = async () => {

    await signOut(auth) // Déconnexion de Firebase

    // onAuthStateChanged ci-dessus gérera le nettoyage des états et de localStorage

  }



  if (loading) {

    return <div className="flex items-center justify-center min-h-screen">جاري التحميل...</div>

  }



  return (

    <GoogleOAuthProvider clientId="YOUR_GOOGLE_CLIENT_ID">

      <Router>

        <Routes>

          <Route

            path="/login"

            element={

              user && currentUserId ? ( // Vérifier aussi currentUserId pour s'assurer que l'ID local est là

                userRole === "admin" ? (

                  <Navigate to="/dashboard-admin" replace />

                ) : (

                  <Navigate to="/UserDashboard" replace />

                )

              ) : (

                // Passer les props nécessaires à votre composant Login

                <Login user={user} setUser={setUser} userRole={userRole} setUserRole={setUserRole} />

              )

            }

          />



          <Route

            path="/dashboard-admin"

            element={

              <ProtectedRoute user={user} userRole={userRole} requiredRole="admin">

                <DashboardAdmin />

              </ProtectedRoute>

            }

          />



          <Route

            path="/UserDashboard"

            element={

              <ProtectedRoute user={user} userRole={userRole} requiredRole="user">

                {/* PASSER currentUserId, localUsername et onLogout à UserDashboard */}

                <UserDashboard currentUserId={currentUserId} username={localUsername} onLogout={handleLogout} />

              </ProtectedRoute>

            }

          />



          <Route

            path="/"

            element={

              user && currentUserId ? ( // Vérifier aussi currentUserId pour s'assurer que l'ID local est là

                userRole === "admin" ? (

                  <Navigate to="/dashboard-admin" replace />

                ) : (

                  <Navigate to="/UserDashboard" replace />

                )

              ) : (

                <Navigate to="/login" replace />

              )

            }

          />

        </Routes>

      </Router>

    </GoogleOAuthProvider>

  )

}



export default App