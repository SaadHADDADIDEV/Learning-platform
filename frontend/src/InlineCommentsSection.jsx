// InlineCommentsSection.jsx
"use client"
import { useState, useEffect } from "react"
import { X, Send } from "lucide-react"
import { formatRelativeTime } from "./format-relative-time"
import styles from "./inlineCommentsSection.module.css" // Changed to CSS Modules

export default function InlineCommentsSection({
  currentVideoId,
  videos,
  userId,
  closeComments,
  addCommentToVideo,
}) {
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState("")
  const [loadingComments, setLoadingComments] = useState(false)

  // Note: The language is currently hardcoded to 'ar' in this component
  // If you want the relative time language to be dynamic,
  // you'll need to reintroduce a language context or pass the language as a prop.
  const currentLanguage = "ar" // Hardcoded to match previous request

  useEffect(() => {
    if (currentVideoId) {
      loadComments(currentVideoId)
    } else {
      setComments([])
    }
  }, [currentVideoId])

  const loadComments = async (videoId) => {
    setLoadingComments(true)
    try {
      const response = await fetch(`http://localhost/sheikh-site/backend/get-comments.php?video_id=${videoId}`)
      const data = await response.json()
      if (data.success) {
        // Sort comments from newest to oldest
        const sortedComments = [...data.comments].sort((a, b) => {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        })
        setComments(sortedComments)
      } else {
        console.error("Error loading comments:", data.error)
      }
    } catch (error) {
      console.error("Error loading comments:", error)
    } finally {
      setLoadingComments(false)
    }
  }

  const submitComment = async () => {
    if (!newComment.trim() || !currentVideoId || !userId) return

    const commentToSubmit = newComment.trim()

    try {
      const response = await fetch("http://localhost/sheikh-site/backend/add-comment.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          video_id: currentVideoId,
          user_id: userId,
          comment_text: commentToSubmit,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setNewComment("")
        loadComments(currentVideoId) // Reload comments to include the new one and sort it
        addCommentToVideo(currentVideoId) // Update the counter in the parent
      } else {
        console.error("Error adding comment:", data.error)
      }
    } catch (error) {
      console.error("Error adding comment:", error)
    }
  }

  if (!currentVideoId) return null

  const selectedVideo = videos.find((v) => v.id === currentVideoId)

  return (
    <div id="comments-section" className={styles.inlineCommentsSection}>
      <div className={styles.inlineCommentsHeader}>
        <h3>التعليقات على "{selectedVideo?.title}"</h3>
        <button onClick={closeComments} className={styles.inlineCommentsCloseButton}>
          <X />
        </button>
      </div>
      <div className={styles.commentInputArea}>
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              if (newComment.trim()) {
                submitComment()
              }
            }
          }}
          placeholder="اكتب تعليقك هنا..."
          rows="3"
          className={styles.commentTextarea} // Applied CSS module class
          // Inline styles for textarea behavior are kept for consistency/specific overrides
          style={{
            resize: "vertical",
            minHeight: "60px",
            userSelect: "text",
            webkitUserSelect: "text",
            mozUserSelect: "text",
            msUserSelect: "text",
            pointerEvents: "auto",
            autocomplete: "off",
            autocorrect: "off",
            autocapitalize: "off",
            spellcheck: false,
          }}
          onFocus={(e) => {
            e.target.style.borderColor = "#007bff"
          }}
          onBlur={(e) => {
            e.target.style.borderColor = "#ddd"
          }}
        />
        <button
          onClick={submitComment}
          disabled={!newComment.trim()}
          className={styles.submitCommentButton} // Applied CSS module class
          style={{
            opacity: newComment.trim() ? 1 : 0.5,
            cursor: newComment.trim() ? "pointer" : "not-allowed",
          }}
        >
          <Send />
          إرسال
        </button>
      </div>
      <div className={styles.commentsListArea}>
        {loadingComments ? (
          <div className={styles.loadingState}>
            <div className={styles.loadingSpinner}></div>
            <p>جاري تحميل التعليقات...</p>
          </div>
        ) : comments.length > 0 ? (
          <div className={styles.commentsScrollContainer}>
            {comments.map((comment) => (
              <div key={comment.id} className={styles.commentItem}>
                <div className={styles.commentMeta}>
                  <span className={styles.username}>{comment.username}</span>
                  <span className={styles.date}>{formatRelativeTime(comment.created_at, currentLanguage)}</span>
                </div>
                <p className={styles.commentText}>{comment.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <div className={styles.icon}>💬</div>
            <p>لا توجد تعليقات بعد</p>
          </div>
        )}
      </div>
    </div>
  )
}