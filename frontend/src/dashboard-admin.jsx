"use client"
import { useState, useEffect } from "react"
import { auth } from "./firebase"
import { signOut } from "firebase/auth"
import styles from "./dashboard-admin.module.css"
import { Eye, Heart, MessageCircle, X } from "lucide-react"
import logo from "../src/assets/madarij al-hikma logo_page-0001.jpg"

function DashboardAdmin() {
  const [pendingUsers, setPendingUsers] = useState([])
  const [youtubeLink, setYoutubeLink] = useState("")
  const [videos, setVideos] = useState([])
  const [categories, setCategories] = useState([])
  const [activeTab, setActiveTab] = useState("requests")
  const [loading, setLoading] = useState(false)
  const [adminUserId, setAdminUserId] = useState(null)
  const [selectedVideo, setSelectedVideo] = useState(null)
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false)

  // États pour l'upload de vidéo
  const [videoTitle, setVideoTitle] = useState("")
  const [videoDescription, setVideoDescription] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [uploading, setUploading] = useState(false)

  // États pour les catégories
  const [newCategoryName, setNewCategoryName] = useState("")
  const [newCategoryDescription, setNewCategoryDescription] = useState("")
  const [addingCategory, setAddingCategory] = useState(false)

  // Nouveaux états pour les modales de likes et commentaires
  const [isLikesModalOpen, setIsLikesModalOpen] = useState(false)
  const [isCommentsModalOpen, setIsCommentsModalOpen] = useState(false)
  const [videoLikes, setVideoLikes] = useState([])
  const [videoComments, setVideoComments] = useState([])

  // Récupérer l'ID de l'admin connecté
  const getCurrentAdminId = async () => {
    try {
      const user = auth.currentUser
      if (user) {
        const response = await fetch("http://localhost/sheikh-site/backend/get-admin-id.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: user.email }),
        })
        const data = await response.json()
        if (data.success) {
          setAdminUserId(data.admin_id)
        }
      }
    } catch (error) {
      console.error("Erreur lors de la récupération de l'ID admin:", error)
    }
  }

  // Charger les catégories
  const loadCategories = async () => {
    try {
      const response = await fetch("http://localhost/sheikh-site/backend/get-categories.php")
      const data = await response.json()
      if (data.success) {
        setCategories(data.categories)
      }
    } catch (error) {
      console.error("Erreur lors du chargement des catégories:", error)
    }
  }

  // Ajouter une nouvelle catégorie
  const addCategory = async () => {
    if (!newCategoryName.trim()) {
      alert("يرجى إدخال اسم الفئة")
      return
    }
    setAddingCategory(true)
    try {
      const response = await fetch("http://localhost/sheikh-site/backend/add-category.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCategoryName,
          description: newCategoryDescription,
        }),
      })
      const data = await response.json()
      if (data.success) {
        alert("تم إضافة الفئة بنجاح")
        setNewCategoryName("")
        setNewCategoryDescription("")
        loadCategories()
      } else {
        alert("خطأ: " + data.error)
      }
    } catch (error) {
      console.error("Erreur:", error)
      alert("حدث خطأ أثناء إضافة الفئة")
    }
    setAddingCategory(false)
  }

  // Supprimer une catégorie
  const deleteCategory = async (categoryId) => {
    if (confirm("هل أنت متأكد من حذف هذه الفئة؟")) {
      try {
        const response = await fetch("http://localhost/sheikh-site/backend/delete-category.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ categoryId }),
        })
        const data = await response.json()
        if (data.success) {
          alert("تم حذف الفئة بنجاح")
          loadCategories()
        } else {
          alert("خطأ: " + data.error)
        }
      } catch (error) {
        console.error("Erreur:", error)
        alert("حدث خطأ أثناء حذف الفئة")
      }
    }
  }

  // Charger les demandes en attente
  const loadPendingRequests = async () => {
    try {
      const response = await fetch("http://localhost/sheikh-site/backend/get-pending-users.php")
      const data = await response.json()
      if (data.success) {
        setPendingUsers(data.users)
      }
    } catch (error) {
      console.error("Erreur lors du chargement des demandes:", error)
    }
  }

  // Charger les vidéos
  const loadVideos = async () => {
    try {
      const response = await fetch("http://localhost/sheikh-site/backend/get-videos.php")
      const data = await response.json()
      if (data.success) {
        setVideos(data.videos)
      }
    } catch (error) {
      console.error("Erreur lors du chargement des vidéos:", error)
    }
  }

  // Envoyer un email d'approbation
  const sendApprovalEmail = async (userEmail, username) => {
    try {
      const response = await fetch("http://localhost/sheikh-site/backend/send-approval-email.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: userEmail,
          username: username,
        }),
      })
      const data = await response.json()
      if (!data.success) {
        console.error("Erreur lors de l'envoi de l'email:", data.error)
      }
    } catch (error) {
      console.error("Erreur lors de l'envoi de l'email:", error)
    }
  }

  // Approuver un utilisateur
  const approveUser = async (userId) => {
    setLoading(true)
    try {
      const user = pendingUsers.find((u) => u.id === userId)
      const response = await fetch("http://localhost/sheikh-site/backend/approve-user.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action: "approve" }),
      })
      const data = await response.json()
      if (data.success) {
        if (user) {
          await sendApprovalEmail(user.email, user.username)
        }
        alert("تم قبول المستخدم بنجاح وإرسال بريد إلكتروني تأكيدي")
        loadPendingRequests()
      } else {
        alert("خطأ: " + data.error)
      }
    } catch (error) {
      console.error("Erreur:", error)
      alert("حدث خطأ أثناء الموافقة")
    }
    setLoading(false)
  }

  // Refuser un utilisateur
  const rejectUser = async (userId) => {
    setLoading(true)
    try {
      const response = await fetch("http://localhost/sheikh-site/backend/approve-user.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action: "reject" }),
      })
      const data = await response.json()
      if (data.success) {
        alert("تم رفض المستخدم")
        loadPendingRequests()
      } else {
        alert("خطأ: " + data.error)
      }
    } catch (error) {
      console.error("Erreur:", error)
      alert("حدث خطأ أثناء الرفض")
    }
    setLoading(false)
  }

  // Fonction pour extraire l'ID YouTube
  const extractYouTubeId = (url) => {
    const regExp = /(?:youtube\.com\/(?:[^/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    const match = url.match(regExp)
    return match ? match[1] : null
  }

  // Upload de vidéo
  const uploadVideo = async () => {
    if (!youtubeLink || !videoTitle || !selectedCategory) {
      alert("يرجى إدخال رابط الفيديو والعنوان واختيار الفئة")
      return
    }
    if (!adminUserId) {
      alert("خطأ: لم يتم العثور على معرف المسؤول")
      return
    }
    setUploading(true)
    try {
      const response = await fetch("http://localhost/sheikh-site/backend/upload-video-link.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sheikh_id: adminUserId,
          title: videoTitle,
          description: videoDescription,
          youtube_link: youtubeLink,
          category_id: selectedCategory,
        }),
      })
      const data = await response.json()
      if (data.success) {
        alert("تم حفظ رابط الفيديو بنجاح")
        setYoutubeLink("")
        setVideoTitle("")
        setVideoDescription("")
        setSelectedCategory("")
        loadVideos()
      } else {
        alert("خطأ: " + data.error)
      }
    } catch (error) {
      console.error("Erreur upload:", error)
      alert("حدث خطأ أثناء الحفظ")
    }
    setUploading(false)
  }

  // Supprimer une vidéo
  const deleteVideo = async (videoId) => {
    if (confirm("هل أنت متأكد من حذف هذا الفيديو؟")) {
      try {
        const response = await fetch("http://localhost/sheikh-site/backend/delete-video.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ video_id: videoId }),
        })
        const data = await response.json()
        if (data.success) {
          alert("تم حذف الفيديو بنجاح")
          loadVideos()
        } else {
          alert("خطأ: " + data.error)
        }
      } catch (error) {
        console.error("Erreur:", error)
        alert("حدث خطأ أثناء حذف الفيديو")
      }
    }
  }

  // Ouvrir le lecteur vidéo
  const openVideoPlayer = (video) => {
    setSelectedVideo(video)
    setIsVideoModalOpen(true)
  }

  // Fermer le lecteur vidéo
  const closeVideoPlayer = () => {
    setSelectedVideo(null)
    setIsVideoModalOpen(false)
  }

  // Charger les likes pour une vidéo
  const fetchVideoLikes = async (videoId) => {
    try {
      const response = await fetch(`http://localhost/sheikh-site/backend/get-video-likes.php?video_id=${videoId}`)
      const data = await response.json()
      if (data.success) {
        setVideoLikes(data.likes)
        setSelectedVideo(videos.find((v) => v.id === videoId))
        setIsLikesModalOpen(true)
      } else {
        console.error("Erreur lors du chargement des likes:", data.error)
        alert("خطأ في تحميل الإعجابات: " + data.error)
      }
    } catch (error) {
      console.error("Erreur réseau lors du chargement des likes:", error)
      alert("حدث خطأ في الشبكة أثناء تحميل الإعجابات")
    }
  }

  // Charger les commentaires pour une vidéo
  const fetchVideoComments = async (videoId) => {
    try {
      const response = await fetch(`http://localhost/sheikh-site/backend/get-comments.php?video_id=${videoId}`)
      const data = await response.json()
      if (data.success) {
        setVideoComments(data.comments)
        setSelectedVideo(videos.find((v) => v.id === videoId))
        setIsCommentsModalOpen(true)
      } else {
        console.error("Erreur lors du chargement des commentaires:", data.error)
        alert("خطأ في تحميل التعليقات: " + data.error)
      }
    } catch (error) {
      console.error("Erreur réseau lors du chargement des commentaires:", error)
      alert("حدث خطأ في الشبكة أثناء تحميل التعليقات")
    }
  }

  // Déconnexion
  const handleLogout = async () => {
    try {
      await signOut(auth)
      window.location.href = "/"
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error)
    }
  }

  // Charger les données au montage du composant
  useEffect(() => {
    getCurrentAdminId()
    loadPendingRequests()
    loadVideos()
    loadCategories()
  }, [])

  return (
    <div className={styles.dashboardAdmin}>
      <header className={styles.adminHeader}>
        <div className={styles.headerContent}>
          <div className={styles.logoContainer}>
            <img
              src={logo || "/placeholder.svg?height=60&width=60&query=islamic logo"}
              alt="Logo Sheikh"
              className={styles.logo}
            />
          </div>
          <h1>🕌 لوحة تحكم الشيخ</h1>
        </div>
        <button onClick={handleLogout} className={styles.logoutBtn}>
          تسجيل الخروج
        </button>
      </header>

      <nav className={styles.adminNav}>
        <button className={activeTab === "requests" ? "active" : ""} onClick={() => setActiveTab("requests")}>
          📋 طلبات التسجيل ({pendingUsers.length})
        </button>
        <button className={activeTab === "categories" ? "active" : ""} onClick={() => setActiveTab("categories")}>
          📁 إدارة الفئات ({categories.length})
        </button>
        <button className={activeTab === "videos" ? "active" : ""} onClick={() => setActiveTab("videos")}>
          🎥 إدارة الفيديوهات ({videos.length})
        </button>
      </nav>

      <main className={styles.adminContent}>
        {activeTab === "requests" && (
          <div>
            <h2>طلبات التسجيل المعلقة</h2>
            {pendingUsers.length === 0 ? (
              <p className={styles.noRequests}>لا توجد طلبات معلقة حالياً</p>
            ) : (
              <div className={styles.requestsGrid}>
                {pendingUsers.map((user) => (
                  <div key={user.id} className={styles.requestCard}>
                    <div className={styles.userInfo}>
                      <h3>{user.username}</h3>
                      <p>📧 {user.email}</p>
                      <p>📅 {new Date(user.created_at).toLocaleDateString("ar-EG")}</p>
                    </div>
                    <div className={styles.actionButtons}>
                      <button onClick={() => approveUser(user.id)} disabled={loading} className={styles.approveBtn}>
                        ✅ قبول
                      </button>
                      <button onClick={() => rejectUser(user.id)} disabled={loading} className={styles.rejectBtn}>
                        ❌ رفض
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "categories" && (
          <div>
            <div>
              <h2>إضافة فئة جديدة</h2>
              <div className={styles.categoryForm}>
                <div className={styles.formGroup}>
                  <label>اسم الفئة:</label>
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="أدخل اسم الفئة"
                    disabled={addingCategory}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>وصف الفئة:</label>
                  <textarea
                    value={newCategoryDescription}
                    onChange={(e) => setNewCategoryDescription(e.target.value)}
                    placeholder="أدخل وصف الفئة (اختياري)"
                    disabled={addingCategory}
                    rows="3"
                  />
                </div>
                <button
                  onClick={addCategory}
                  disabled={addingCategory || !newCategoryName.trim()}
                  className={styles.addCategoryBtn}
                >
                  {addingCategory ? "جاري الإضافة..." : "➕ إضافة الفئة"}
                </button>
              </div>
            </div>

            <div>
              <h2>الفئات الحالية</h2>
              {categories.length === 0 ? (
                <p className={styles.noCategories}>لا توجد فئات حالياً</p>
              ) : (
                <div className={styles.categoriesGrid}>
                  {categories.map((category) => (
                    <div key={category.id} className={styles.categoryCard}>
                      <div className={styles.categoryInfo}>
                        <h3>{category.name}</h3>
                        <p>{category.description}</p>
                        <small>📅 {new Date(category.created_at).toLocaleDateString("ar-EG")}</small>
                      </div>
                      <div className={styles.categoryActions}>
                        <button onClick={() => deleteCategory(category.id)} className={styles.deleteBtn}>
                          🗑️ حذف
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "videos" && (
          <div>
            <div>
              <h2>إضافة فيديو </h2>
              <div className={styles.uploadForm}>
                <div className={styles.formGroup}>
                  <label>رابط فيديو اليوتيوب:</label>
                  <input
                    type="url"
                    value={youtubeLink}
                    onChange={(e) => setYoutubeLink(e.target.value)}
                    placeholder="مثال: https://www.youtube.com/watch?v=xxxx"
                    disabled={uploading}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>عنوان الفيديو:</label>
                  <input
                    type="text"
                    value={videoTitle}
                    onChange={(e) => setVideoTitle(e.target.value)}
                    placeholder="أدخل عنوان الفيديو"
                    disabled={uploading}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>اختر الفئة:</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    disabled={uploading}
                  >
                    <option value="">اختر الفئة</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>وصف الفيديو:</label>
                  <textarea
                    value={videoDescription}
                    onChange={(e) => setVideoDescription(e.target.value)}
                    placeholder="أدخل وصف الفيديو (اختياري)"
                    disabled={uploading}
                    rows="3"
                  />
                </div>
                <button
                  onClick={uploadVideo}
                  disabled={uploading || !youtubeLink || !videoTitle || !selectedCategory}
                  className={styles.uploadBtn}
                >
                  {uploading ? "جاري الحفظ..." : "📤 حفظ  الفيديو"}
                </button>
              </div>
            </div>

            {/* Liste des vidéos */}
            <div>
              <h2>الفيديوهات المرفوعة</h2>
              {videos.length === 0 ? (
                <p className={styles.noVideos}>لا توجد فيديوهات مرفوعة حالياً</p>
              ) : (
                <div className={styles.videosGrid}>
                  {videos.map((video) => (
                    <div key={video.id} className={styles.videoCard}>
                      <div className={styles.videoThumbnail} onClick={() => openVideoPlayer(video)}>
                        <img
                          src={`https://img.youtube.com/vi/${extractYouTubeId(video.video_path)}/mqdefault.jpg`}
                          alt={video.title}
                          style={{ width: "100%", height: "150px", objectFit: "cover" }}
                        />
                        <div className={styles.playButton}></div>
                      </div>
                      <div className={styles.videoInfo}>
                        <h3>{video.title}</h3>
                        <p>{video.description}</p>
                        <p>📁 {video.category_name}</p>
                        <small>📅 {new Date(video.created_at).toLocaleDateString("ar-EG")}</small>

                        {/* Nouveaux compteurs */}
                        <div className={styles.videoStats}>
                          <div className={styles.statItem}>
                            <Eye className="w-4 h-4" />
                            <span>{video.views_count || 0}</span>
                          </div>
                          <div className={styles.statItem}>
                            <Heart className="w-4 h-4" />
                            <span>{video.likes_count || 0}</span>
                          </div>
                          <div className={styles.statItem}>
                            <MessageCircle className="w-4 h-4" />
                            <span>{video.comments_count || 0}</span>
                          </div>
                        </div>
                      </div>
                      <div className={styles.videoActions}>
                        <button onClick={() => openVideoPlayer(video)} className={styles.watchBtn}>
                          👁️ مشاهدة
                        </button>
                        <button onClick={() => fetchVideoLikes(video.id)} className={styles.actionBtn}>
                          ❤️ الإعجابات
                        </button>
                        <button onClick={() => fetchVideoComments(video.id)} className={styles.actionBtn}>
                          💬 التعليقات
                        </button>
                        <button onClick={() => deleteVideo(video.id)} className={styles.deleteBtn}>
                          🗑️ حذف
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Modal pour le lecteur vidéo */}
        {isVideoModalOpen && selectedVideo && (
          <div className={styles.videoModal} onClick={closeVideoPlayer}>
            <div className={styles.videoModalContent} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h3>{selectedVideo.title}</h3>
                <button className={styles.closeBtn} onClick={closeVideoPlayer}>
                  <X />
                </button>
              </div>
              <div className={styles.videoPlayerContainer}>
                {selectedVideo.video_path &&
                (selectedVideo.video_path.includes("youtube.com") || selectedVideo.video_path.includes("youtu.be")) ? (
                  <iframe
                    width="100%"
                    height="400"
                    src={`https://www.youtube.com/embed/${extractYouTubeId(selectedVideo.video_path)}`}
                    frameBorder="0"
                    allow="autoplay; encrypted-media"
                    allowFullScreen
                    title="YouTube Video"
                  ></iframe>
                ) : (
                  <div style={{ padding: "20px", textAlign: "center" }}>
                    <p>لا يمكن تشغيل هذا الفيديو</p>
                    <p>رابط الفيديو: {selectedVideo.video_path}</p>
                  </div>
                )}
              </div>
              <div className={styles.videoDetails}>
                <p>
                  <strong>الوصف:</strong> {selectedVideo.description}
                </p>
                <p>
                  <strong>الفئة:</strong> {selectedVideo.category_name}
                </p>
                <p>
                  <strong>تاريخ الرفع:</strong> {new Date(selectedVideo.created_at).toLocaleDateString("ar-EG")}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Modal pour les Likes */}
        {isLikesModalOpen && selectedVideo && (
          <div className={styles.modalOverlay} onClick={() => setIsLikesModalOpen(false)}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h3>الإعجابات على "{selectedVideo.title}"</h3>
                <button className={styles.closeBtn} onClick={() => setIsLikesModalOpen(false)}>
                  <X />
                </button>
              </div>
              <div className={styles.modalBody}>
                {videoLikes.length === 0 ? (
                  <p>لا توجد إعجابات بعد.</p>
                ) : (
                  <ul>
                    {videoLikes.map((like) => (
                      <li key={like.user_id} className={styles.modalListItem}>
                        {like.username} ({like.email})
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Modal pour les Commentaires */}
        {isCommentsModalOpen && selectedVideo && (
          <div className={styles.modalOverlay} onClick={() => setIsCommentsModalOpen(false)}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h3>التعليقات على "{selectedVideo.title}"</h3>
                <button className={styles.closeBtn} onClick={() => setIsCommentsModalOpen(false)}>
                  <X />
                </button>
              </div>
              <div className={styles.modalBody}>
                {videoComments.length === 0 ? (
                  <p>لا توجد تعليقات بعد.</p>
                ) : (
                  <ul>
                    {videoComments.map((comment) => (
                      <li key={comment.id} className={styles.modalListItem}>
                        <strong>{comment.username}:</strong> {comment.comment}
                        <br />
                        <small>{new Date(comment.created_at).toLocaleDateString("ar-EG")}</small>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default DashboardAdmin
