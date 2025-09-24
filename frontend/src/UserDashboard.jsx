"use client"

import { useState, useEffect, useRef } from "react"

import { Heart, MessageCircle, Play, Eye, Search, X, User, Calendar } from "lucide-react"

import styles from "./userDashboard.module.css" // Changed import to CSS Modules

import InlineCommentsSection from "./InlineCommentsSection"

const UserDashboard = () => {
  const [videos, setVideos] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState("")
  const [searchQuery, setSearchQuery] = useState("")

  const [currentUserId, setCurrentUserId] = useState(null)
  const [userInfo, setUserInfo] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [userStatus, setUserStatus] = useState(null)

  const [currentVideoId, setCurrentVideoId] = useState(null)
  const [selectedVideoForPlayback, setSelectedVideoForPlayback] = useState(null)
  const [isVideoPlayerModalOpen, setIsVideoPlayerModalOpen] = useState(false)

  const scrollPositionRef = useRef(0)
  const viewsBeingAddedRef = useRef(new Set())

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const firebaseUid = localStorage.getItem("firebase_uid")

      if (!firebaseUid) {
        window.location.href = "/login"
        return
      }

      const response = await fetch("http://localhost/sheikh-site/backend/get-user-by-uid.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ uid: firebaseUid }),
      })
      const data = await response.json()

      console.log("Response from get-user-by-uid.php:", data)

      if (data.success) {
        setCurrentUserId(data.user_id)
        setUserInfo(data.user_info)
        setUserStatus(data.user_info.status)
        setAuthLoading(false)
      } else {
        if (data.status === "pending") {
          setCurrentUserId(null)
          setUserInfo(data.user_info)
          setUserStatus("pending")
          setAuthLoading(false)
        } else {
          console.error("Authentication verification failed:", data.error)
          localStorage.removeItem("firebase_uid")
          window.location.href = "/login"
        }
      }
    } catch (error) {
      console.error("Error during authentication verification:", error)
      setAuthLoading(false)
      localStorage.removeItem("firebase_uid")
      window.location.href = "/login"
    }
  }

  useEffect(() => {
    if (currentUserId && (userStatus === "approved" || userStatus === "sheikh")) {
      loadCategories()
      loadVideos()
    }
  }, [currentUserId, userStatus, selectedCategory, searchQuery])

  const loadCategories = async () => {
    try {
      const response = await fetch("http://localhost/sheikh-site/backend/get-categories.php")
      const data = await response.json()
      if (data.success) {
        setCategories(data.categories)
      }
    } catch (error) {
      console.error("خطأ في تحميل الفئات:", error)
    }
  }

  const loadVideos = async () => {
    if (!currentUserId) return

    setLoading(true)
    try {
      const params = new URLSearchParams({
        user_id: currentUserId,
        ...(selectedCategory && { category_id: selectedCategory }),
        ...(searchQuery && { search: searchQuery }),
      })
      const response = await fetch(`http://localhost/sheikh-site/backend/get-user-videos.php?${params}`)
      const data = await response.json()
      if (data.success) {
        setVideos(data.videos)
      } else {
        console.error("Erreur côté serveur:", data.error)
      }
    } catch (error) {
      console.error("خطأ في تحميل الفيديوهات:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (scrollPositionRef.current !== 0) {
      requestAnimationFrame(() => {
        window.scrollTo(0, scrollPositionRef.current)
        scrollPositionRef.current = 0
      })
    }
  }, [videos])

  const toggleLike = async (videoId) => {
    if (!currentUserId) return

    scrollPositionRef.current = window.scrollY
    try {
      const response = await fetch("http://localhost/sheikh-site/backend/toggle-like.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          video_id: videoId,
          user_id: currentUserId,
        }),
      })
      const data = await response.json()
      if (data.success) {
        setVideos(
          videos.map((video) =>
            video.id === videoId
              ? {
                  ...video,
                  user_liked: data.action === "liked" ? "1" : "0",
                  likes_count: data.total_likes,
                }
              : video,
          ),
        )
      }
    } catch (error) {
      console.error("خطأ في الإعجاب:", error)
    }
  }

  const addView = async (videoId) => {
    if (!currentUserId) {
      console.warn("Cannot add view: currentUserId is null.")
      return
    }

    if (viewsBeingAddedRef.current.has(videoId)) {
      console.log("View already being added for video:", videoId)
      return
    }

    viewsBeingAddedRef.current.add(videoId)

    try {
      console.log("Attempting to add view for video ID:", videoId, "by user ID:", currentUserId)

      const response = await fetch("http://localhost/sheikh-site/backend/add-view.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          video_id: videoId,
          user_id: currentUserId,
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error(`HTTP error! status: ${response.status}, response: ${errorText}`)
        return
      }

      const data = await response.json()
      console.log("Response from add-view.php:", data)

      if (data.success && data.new_views_count !== undefined) {
        setVideos((prevVideos) => {
          return prevVideos.map((video) => {
            if (video.id === videoId) {
              console.log(`Updating video ${videoId} views from ${video.views_count} to ${data.new_views_count}`)
              return {
                ...video,
                views_count: data.new_views_count,
              }
            }
            return video
          })
        })
      } else {
        console.error("Failed to record view or get new count:", data.error || "Unknown error", data)
      }
    } catch (error) {
      console.error("خطأ في إضافة المشاهدة:", error)
    } finally {
      setTimeout(() => {
        viewsBeingAddedRef.current.delete(videoId)
      }, 1000)
    }
  }

  const openInlineComments = async (videoId) => {
    setCurrentVideoId(videoId)
    // Assuming InlineCommentsSection will handle its own scrolling or is always visible
    // if a videoId is set. If it's a modal, it will appear on top.
  }

  const closeInlineComments = () => {
    setCurrentVideoId(null)
  }

  const handleSearch = () => {
    loadVideos()
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const extractYouTubeId = (url) => {
    const regExp = /(?:youtube\.com\/(?:[^/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    const match = url.match(regExp)
    return match ? match[1] : null
  }

  const openVideoPlayerModal = (video) => {
    console.log("Opening video player for video:", video.id)
    setSelectedVideoForPlayback(video)
    setIsVideoPlayerModalOpen(true)

    setTimeout(() => {
      addView(video.id)
    }, 100)
  }

  const closeVideoPlayerModal = () => {
    setSelectedVideoForPlayback(null)
    setIsVideoPlayerModalOpen(false)
  }

  const handleLogout = () => {
    localStorage.removeItem("firebase_uid")
    window.location.href = "/login"
  }

  const addCommentToVideo = (videoId) => {
    setVideos((prevVideos) =>
      prevVideos.map((video) =>
        video.id === videoId ? { ...video, comments_count: Number.parseInt(video.comments_count) + 1 } : video,
      ),
    )
  }

  const VideoCard = ({ video }) => {
    const youtubeId = extractYouTubeId(video.video_path)
    // Corrected thumbnail URL interpolation
    const thumbnailUrl = youtubeId
      ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
      : "/placeholder.svg?height=360&width=480"

    return (
      <div className={styles.videoCard}>
        <div className={styles.videoThumbnail}>
          <img
            src={thumbnailUrl || "/placeholder.svg"}
            alt={`Thumbnail for ${video.title}`}
            className={styles.thumbnailImage}
          />
          <div
            className={styles.playOverlay}
            onClick={() => {
              openVideoPlayerModal(video)
            }}
          >
            <div className={styles.playButton}>
              <Play />
            </div>
          </div>
        </div>
        <div className={styles.videoContent}>
          <h3>{video.title}</h3>
          <div className={styles.videoMeta}>
            <div>
              <User className="w-4 h-4" /> {/* Lucide icons don't use CSS Modules for their own styling */}
              <span>{video.sheikh_name}</span>
            </div>
            <div>
              <Calendar className="w-4 h-4" />
              <span>{formatDate(video.created_at)}</span>
            </div>
          </div>
          <div className={styles.videoStats}>
            <div>
              <Eye className="w-4 h-4" />
              <span>{video.views_count}</span>
            </div>
            <div>
              <Heart className="w-4 h-4" />
              <span>{video.likes_count}</span>
            </div>
            <div>
              <MessageCircle className="w-4 h-4" />
              <span>{video.comments_count}</span>
            </div>
          </div>
          <div className={styles.videoActions}>
            <button
              onClick={() => toggleLike(video.id)}
              className={`${styles.actionButton} ${styles.likeButton} ${video.user_liked === "1" ? styles.liked : ""}`}
              title="أعجبني"
            >
              <Heart className={`w-4 h-4 ${video.user_liked === "1" ? "fill-current" : ""}`} />
              إعجاب
            </button>
            <button
              onClick={() => openInlineComments(video.id)}
              className={`${styles.actionButton} ${styles.commentButton}`}
              title="التعليقات"
            >
              <MessageCircle className="w-4 h-4" />
              تعليق
            </button>
          </div>
        </div>
      </div>
    )
  }

  const VideoPlayerModal = () => {
    if (!selectedVideoForPlayback) return null
    const youtubeId = extractYouTubeId(selectedVideoForPlayback.video_path)
    return (
      <div className={`${styles.videoPlayerModalOverlay} ${isVideoPlayerModalOpen ? "" : styles.hidden}`}>
        <div className={styles.videoPlayerModalContent} onClick={(e) => e.stopPropagation()}>
          <div className={styles.modalHeader}>
            <h3>{selectedVideoForPlayback.title}</h3>
            <button onClick={closeVideoPlayerModal} className={styles.videoPlayerCloseButton}>
              <X />
            </button>
          </div>
          <div className={styles.videoPlayerContainer}>
            {youtubeId ? (
              <iframe
                width="100%"
                height="100%"
                // Corrected YouTube embed URL interpolation
                src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1`}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title={selectedVideoForPlayback.title}
              ></iframe>
            ) : (
              <div className={styles.videoPlayerError}>
                <p>لا يمكن تشغيل هذا الفيديو. الرابط غير صالح أو غير مدعوم.</p>
                <p>رابط الفيديو: {selectedVideoForPlayback.video_path}</p>
              </div>
            )}
          </div>
          <div className={styles.videoDetailsSection}>
            <p>
              <strong>الوصف:</strong> {selectedVideoForPlayback.description || "لا يوجد وصف."}
            </p>
            <p>
              <strong>الشيخ:</strong> {selectedVideoForPlayback.sheikh_name}
            </p>
            <p>
              <strong>الفئة:</strong> {selectedVideoForPlayback.category_name}
            </p>
            <p>
              <strong>تاريخ الرفع:</strong> {formatDate(selectedVideoForPlayback.created_at)}
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (authLoading) {
    return (
      <div className={styles.userDashboardContainer}>
        <div className={styles.loadingState}>
          <div className={styles.loadingSpinner}></div>
          <p>جاري التحقق من الهوية...</p>
        </div>
      </div>
    )
  }

  if (userStatus === "pending") {
    return (
      <div className={styles.userDashboardContainer}>
        <div className={styles.contentWrapper}>
          {/* Header with Logo for Pending State */}
          <div className={styles.academyHeader}>
            <div className={styles.academyInfo}>
              <img
                src="../src/assets/madarij al-hikma logo_page-0001.jpg"
                alt="أكاديمية الإرتقاء للعلوم الشرعية"
                className={styles.academyLogo}
              />
              <div className={styles.academyText}>
                <h1 className={styles.academyTitle}>معهد مدارج الحكمة للعلوم الشرعية</h1>
                <p className={styles.academySubtitle}>منصة تعليمية شاملة للعلوم الشرعية والدراسات الإسلامية</p>
              </div>
            </div>

            <div className={styles.pendingSection}>
              <div className={styles.pendingIcon}>🕐</div>
              <h2>بارك الله فيك - طلبك قيد المراجعة</h2>
              <p>نحن نراجع طلب انضمامك إلى معهد مدارج الحكمة</p>
              <p>سيتم إشعارك عبر البريد الإلكتروني عند الموافقة على حسابك إن شاء الله</p>
              <div className={styles.pendingQuote}>
                <p>"وَاصْبِرْ وَمَا صَبْرُكَ إِلَّا بِاللَّهِ"</p>
                <span>- سورة النحل</span>
              </div>
              <button onClick={handleLogout} className={styles.secondaryBtn}>
                تسجيل الخروج
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!currentUserId) {
    return (
      <div className={styles.userDashboardContainer}>
        <div className={styles.emptyState}>
          <div className={styles.icon}>🔒</div>
          <p>يجب تسجيل الدخول للوصول إلى هذه الصفحة</p>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.userDashboardContainer}>
      <div className={`${styles.container} mx-auto px-4 py-8`}>
        {/* Academy Header with Logo */}
        <div className={styles.academyHeader}>
          <div className={styles.academyInfo}>
            <img
              src="../src/assets/madarij al-hikma logo_page-0001.jpg"
              alt="أكاديمية الإرتقاء للعلوم الشرعية"
              className={styles.academyLogo}
            />
            <div className={styles.academyText}>
              <h1 className={styles.academyTitle}>معهد مدارج الحكمة للعلوم الشرعية</h1>
              <p className={styles.academySubtitle}>منصة تعليمية شاملة للعلوم الشرعية والدراسات الإسلامية</p>
            </div>
          </div>

          {/* Welcome Message */}
          <div className={styles.welcomeMessage}>
            <p className={styles.welcomeMain}>🌟 أهلاً وسهلاً بك في معهد مدارج الحكمة للعلوم الشرعية 🌟</p>
            <p className={styles.welcomeSub}>"وقل رب زدني علماً" - رحلة مباركة في طلب العلم الشرعي</p>
            <div className={styles.islamicQuote}>
              <p>قال رسول الله ﷺ: "من سلك طريقاً يلتمس فيه علماً، سهل الله له به طريقاً إلى الجنة"</p>
              <span className={styles.hadithSource}>- رواه مسلم</span>
            </div>
          </div>
        </div>

        {/* User Info Section */}
        <div className={styles.userInfoSection}>
          <div className={styles.userInfoContent}>
            <User className="w-5 h-5" />
            <span>السلام عليكم  {userInfo?.name || "طالب العلم"}</span>
            <div className={styles.userBadge}>
             
            </div>
          </div>
          <button onClick={handleLogout} className={styles.logoutBtn}>
            تسجيل الخروج
          </button>
        </div>

        {/* Dashboard Header */}
        <div className={styles.dashboardHeader}>
          <h1>🎬 مكتبة الدروس والمحاضرات الشرعية</h1>
          <p>تصفح واستمتع بالمحتوى التعليمي المتنوع من علماء وطلبة العلم</p>
          
        </div>

        {/* Filters Section */}
        <div className={styles.filtersSection}>
          <div className={styles.filterGroup}>
            <label>الفئة</label>
            <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
              <option value="">جميع الفئات</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.filterGroup}>
            <label>البحث</label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في العنوان أو الوصف..."
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
            />
          </div>
          <button onClick={handleSearch} className={styles.filterButton}>
            <Search />
            بحث
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className={styles.loadingState}>
            <div className={styles.loadingSpinner}></div>
            <p>جاري تحميل الفيديوهات...</p>
          </div>
        ) : videos.length > 0 ? (
          <div className={styles.videosGrid}>
            {videos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <div className={styles.icon}>📚</div>
            <h3>لا توجد دروس متاحة حالياً</h3>
            <p>نعمل على إضافة المزيد من المحتوى التعليمي القيم</p>
            <p className={styles.emptyStateQuote}>"اطلبوا العلم من المهد إلى اللحد"</p>
          </div>
        )}

        {/* Comments Section */}
        {currentVideoId && (
          <InlineCommentsSection
            currentVideoId={currentVideoId}
            videos={videos}
            userId={currentUserId}
            userInfo={userInfo}
            closeComments={closeInlineComments}
            addCommentToVideo={addCommentToVideo}
          />
        )}

        {/* Video Player Modal */}
        <VideoPlayerModal />
      </div>
    </div>
  )
}

export default UserDashboard
