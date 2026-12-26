import React, { useState, useEffect, useRef } from 'react';
import { 
  Heart, Volume2, VolumeX, Share2, Music, CheckCircle2, 
  ChevronUp, ChevronDown, Play, Pause, LayoutGrid, Film, 
  Video, Send, X, User, Clock, Check, 
  MessageSquare, RefreshCw, Sparkles, MessageCircle
} from 'lucide-react';
import API_BASE_URL, { VERIFY_BASE_URL } from '../../config/api';
import ideaLabLogo from '../../assets/logos/idealab.jpeg';
import './Vlog.css';

// Persistent client identifier for like tracking
const getClientIdentifier = () => {
  let id = localStorage.getItem('aicte_vlog_client_id');
  if (!id) {
    id = 'user_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now();
    localStorage.setItem('aicte_vlog_client_id', id);
  }
  return id;
};

export default function Vlog() {
  const [vlogs, setVlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [expandedCaption, setExpandedCaption] = useState(false);
  
  // Comments Drawer states
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');
  const [authorName, setAuthorName] = useState(() => localStorage.getItem('aicte_commenter_name') || '');
  const [submittingComment, setSubmittingComment] = useState(false);

  // Animations & Feedback
  const [showHeartPop, setShowHeartPop] = useState(false);
  const [showPlayPauseFeedback, setShowPlayPauseFeedback] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copiedToast, setCopiedToast] = useState(false);
  
  // View mode: 'feed' | 'grid'
  const [viewMode, setViewMode] = useState('feed');

  const videoRef = useRef(null);
  const touchStartY = useRef(null);
  const commentsEndRef = useRef(null);

  // Fetch published vlogs from server
  const fetchVlogs = async () => {
    try {
      const clientId = getClientIdentifier();
      const res = await fetch(`${API_BASE_URL}/api/vlogs/list.php?client_id=${clientId}&t=${Date.now()}`);
      const data = await res.json();
      if (data.status === 'success' && Array.isArray(data.data)) {
        setVlogs(data.data);
      }
    } catch (err) {
      console.error('Failed to load vlogs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVlogs();
  }, []);

  const currentVlog = vlogs[currentIndex] || null;

  // Resolve media URL
  const resolveUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    return `${VERIFY_BASE_URL}${url}`;
  };

  const isYouTube = (url) => {
    return Boolean(url && (url.includes('youtube.com') || url.includes('youtu.be')));
  };

  const getYouTubeEmbedUrl = (url) => {
    if (!url) return '';
    if (url.includes('youtube.com/watch?v=')) {
      const id = url.replace('watch?v=', 'embed/').split('&')[0];
      return `${id}?autoplay=1&mute=${isMuted ? 1 : 0}&loop=1&controls=0&modestbranding=1`;
    }
    if (url.includes('youtu.be/')) {
      const id = url.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${id}?autoplay=1&mute=${isMuted ? 1 : 0}&loop=1&controls=0&modestbranding=1`;
    }
    return url;
  };

  // Play/pause control
  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) {
        const playPromise = videoRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            if (!isMuted) {
              setIsMuted(true);
              videoRef.current.muted = true;
              videoRef.current.play().catch(() => {});
            }
          });
        }
      } else {
        videoRef.current.pause();
      }
    }
  }, [currentIndex, isPlaying, isMuted]);

  // Video progress updater
  const handleTimeUpdate = () => {
    if (videoRef.current && videoRef.current.duration) {
      const current = videoRef.current.currentTime;
      const total = videoRef.current.duration;
      setProgress((current / total) * 100);
    }
  };

  // Click on video toggles play/pause
  const handleVideoClick = () => {
    setIsPlaying(prev => !prev);
    setShowPlayPauseFeedback(true);
    setTimeout(() => setShowPlayPauseFeedback(false), 700);
  };

  // Double click / tap to like with heart animation
  const handleDoubleClick = () => {
    if (!currentVlog) return;
    handleToggleLike(currentVlog.id, true);
    setShowHeartPop(true);
    setTimeout(() => setShowHeartPop(false), 900);
  };

  // Workable Like Toggle: starts from 0 and updates database in real-time
  const handleToggleLike = async (vlogId, forceLike = false) => {
    const clientId = getClientIdentifier();

    // Optimistic UI update
    setVlogs(prev => prev.map(v => {
      if (v.id === vlogId) {
        const nextLiked = forceLike ? true : !v.is_liked;
        const diff = nextLiked === v.is_liked ? 0 : (nextLiked ? 1 : -1);
        return {
          ...v,
          is_liked: nextLiked,
          likes_count: Math.max(0, (v.likes_count || 0) + diff)
        };
      }
      return v;
    }));

    try {
      const res = await fetch(`${API_BASE_URL}/api/vlogs/like.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vlog_id: vlogId,
          user_identifier: clientId,
          force_like: forceLike
        })
      });
      const data = await res.json();
      if (data.status === 'success') {
        setVlogs(prev => prev.map(v => v.id === vlogId ? {
          ...v,
          is_liked: data.liked,
          likes_count: data.likes_count
        } : v));
      }
    } catch (err) {
      console.error('Like toggle error:', err);
    }
  };

  // Fetch comments for current vlog
  const fetchComments = async (vlogId) => {
    setLoadingComments(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/vlogs/comments.php?vlog_id=${vlogId}&t=${Date.now()}`);
      const data = await res.json();
      if (data.status === 'success' && Array.isArray(data.data)) {
        setComments(data.data);
      }
    } catch (err) {
      console.error('Fetch comments error:', err);
    } finally {
      setLoadingComments(false);
    }
  };

  // Open comments drawer
  const handleOpenComments = () => {
    if (!currentVlog) return;
    setIsCommentsOpen(true);
    fetchComments(currentVlog.id);
  };

  // Post a new comment
  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!currentVlog || !newCommentText.trim()) return;

    setSubmittingComment(true);
    try {
      const nameToSave = authorName.trim() || 'Innovator';
      localStorage.setItem('aicte_commenter_name', nameToSave);

      const res = await fetch(`${API_BASE_URL}/api/vlogs/comments.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vlog_id: currentVlog.id,
          author_name: nameToSave,
          comment_text: newCommentText.trim()
        })
      });

      const data = await res.json();
      if (data.status === 'success' && data.data) {
        setComments(prev => [data.data, ...prev]);
        setNewCommentText('');
        // Update comments count on active vlog
        setVlogs(prev => prev.map(v => v.id === currentVlog.id ? {
          ...v,
          comments_count: data.comments_count
        } : v));
      }
    } catch (err) {
      console.error('Post comment error:', err);
    } finally {
      setSubmittingComment(false);
    }
  };

  // Share link
  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 2500);
    }
  };

  // Next / Previous Reel navigation
  const handlePrev = () => {
    if (vlogs.length <= 1) return;
    setCurrentIndex(prev => (prev > 0 ? prev - 1 : vlogs.length - 1));
    setIsPlaying(true);
    setProgress(0);
    setExpandedCaption(false);
    setIsCommentsOpen(false);
  };

  const handleNext = () => {
    if (vlogs.length <= 1) return;
    setCurrentIndex(prev => (prev < vlogs.length - 1 ? prev + 1 : 0));
    setIsPlaying(true);
    setProgress(0);
    setExpandedCaption(false);
    setIsCommentsOpen(false);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (viewMode !== 'feed' || vlogs.length === 0 || isCommentsOpen) return;
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleNext();
      } else if (e.key === ' ' && e.target === document.body) {
        e.preventDefault();
        setIsPlaying(p => !p);
      } else if (e.key === 'm' || e.key === 'M') {
        setIsMuted(m => !m);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, vlogs.length, currentIndex, isCommentsOpen]);

  // Touch Swipe for mobile/tablet
  const handleTouchStart = (e) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    if (touchStartY.current === null || isCommentsOpen) return;
    const diffY = touchStartY.current - e.changedTouches[0].clientY;
    if (diffY > 50) {
      handleNext();
    } else if (diffY < -50) {
      handlePrev();
    }
    touchStartY.current = null;
  };

  // Relative time helper
  const formatTimeAgo = (dateStr) => {
    if (!dateStr) return 'just now';
    try {
      const past = new Date(dateStr.replace(' ', 'T'));
      const now = new Date();
      const diffSec = Math.floor((now - past) / 1000);
      if (diffSec < 60) return 'just now';
      const diffMin = Math.floor(diffSec / 60);
      if (diffMin < 60) return `${diffMin}m ago`;
      const diffHr = Math.floor(diffMin / 60);
      if (diffHr < 24) return `${diffHr}h ago`;
      const diffDay = Math.floor(diffHr / 24);
      if (diffDay < 7) return `${diffDay}d ago`;
      return past.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="section-container vlog-reels-section">
      {/* Toast Notification */}
      {copiedToast && (
        <div className="reels-toast">
          <Check size={16} /> Link copied to clipboard!
        </div>
      )}

      {/* Header Bar */}
      <div className="reels-main-header">
        <div className="reels-title-cluster">
          <div className="reels-brand-pill">
            <span className="reels-gradient-dot" />
            <span className="reels-brand-text">IDEA LAB VLOGS</span>
          </div>
          <h2 className="reels-title">IDEA Lab Vlogs</h2>
          <p className="reels-subtitle">
            Vertical innovation shorts, machine breakdowns, student project logs, and prototyping stories.
          </p>
        </div>

        {/* View Toggle Tabs */}
        {vlogs.length > 0 && (
          <div className="reels-view-switcher">
            <button
              type="button"
              className={`reels-tab-btn ${viewMode === 'feed' ? 'active' : ''}`}
              onClick={() => setViewMode('feed')}
            >
              <Film size={16} /> Vlog Feed
            </button>
            <button
              type="button"
              className={`reels-tab-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid size={16} /> Grid ({vlogs.length})
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="reels-loading-wrapper">
          <div className="reels-spinner" />
          <p>Loading Vlogs...</p>
        </div>
      ) : vlogs.length === 0 ? (
        /* Empty State */
        <div className="reels-empty-card">
          <div className="reels-empty-camera-ring">
            <div className="reels-camera-icon">
              <Film size={38} color="#ffffff" />
            </div>
          </div>
          <h3 className="reels-empty-title">No Vlogs Shared Yet</h3>
          <p className="reels-empty-desc">
            When innovation video logs are published by the admin, they will appear here as vertical video logs.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        /* Reels Grid View (Instagram Profile Style) */
        <div className="reels-grid-container">
          {vlogs.map((vlog, idx) => {
            const isSelected = currentIndex === idx;
            const thumb = vlog.thumbnail_url ? resolveUrl(vlog.thumbnail_url) : null;

            return (
              <div 
                key={vlog.id} 
                className={`reels-grid-card ${isSelected ? 'active' : ''}`}
                onClick={() => {
                  setCurrentIndex(idx);
                  setViewMode('feed');
                  setIsPlaying(true);
                }}
              >
                <div className="reels-grid-media">
                  {thumb ? (
                    <img src={thumb} alt={vlog.title} />
                  ) : (
                    <div className="reels-grid-placeholder">
                      <Film size={32} />
                    </div>
                  )}

                  <div className="reels-grid-overlay">
                    <div className="reels-grid-stat">
                      <Heart size={15} fill="#ffffff" />
                      <span>{vlog.likes_count || 0}</span>
                    </div>
                    <div className="reels-grid-stat">
                      <MessageSquare size={15} fill="#ffffff" />
                      <span>{vlog.comments_count || 0}</span>
                    </div>
                  </div>

                  {vlog.duration && (
                    <span className="reels-grid-duration">{vlog.duration}</span>
                  )}
                </div>

                <div className="reels-grid-meta">
                  <h4 className="reels-grid-title">{vlog.title}</h4>
                  {vlog.caption && (
                    <p className="reels-grid-caption">{vlog.caption}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ==========================================================================
           VERTICAL INSTAGRAM REEL EXPERIENCE (Workable Likes & Real Comments)
           ========================================================================== */
        <div className="reels-stage-wrapper">
          {/* Reel Stage Container */}
          <div 
            className="reels-player-container"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {/* Top Bar Overlay */}
            <div className="reels-top-bar">
              <div className="reels-top-tag">
                <Film size={14} />
                <span>Vlog</span>
              </div>

              <div className="reels-top-actions">
                <button
                  type="button"
                  className="reels-glass-btn"
                  onClick={() => setIsMuted(prev => !prev)}
                  title={isMuted ? "Unmute Audio" : "Mute Audio"}
                >
                  {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
              </div>
            </div>

            {/* Video Canvas Area */}
            <div 
              className="reels-video-viewport"
              onClick={handleVideoClick}
              onDoubleClick={handleDoubleClick}
            >
              {currentVlog && isYouTube(currentVlog.video_url) ? (
                <iframe
                  key={currentVlog.id}
                  src={getYouTubeEmbedUrl(currentVlog.video_url)}
                  title={currentVlog.title}
                  className="reels-video-element"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : currentVlog ? (
                <video
                  ref={videoRef}
                  key={currentVlog.id}
                  src={resolveUrl(currentVlog.video_url)}
                  poster={currentVlog.thumbnail_url ? resolveUrl(currentVlog.thumbnail_url) : undefined}
                  playsInline
                  loop
                  muted={isMuted}
                  onTimeUpdate={handleTimeUpdate}
                  className="reels-video-element"
                >
                  Your browser does not support video playback.
                </video>
              ) : null}

              {/* Heart Pop Animation on Double Tap */}
              {showHeartPop && (
                <div className="reels-heart-pop-anim">
                  <Heart size={90} fill="#ef4444" color="#ef4444" />
                </div>
              )}

              {/* Play / Pause Feedback Badge */}
              {showPlayPauseFeedback && (
                <div className="reels-play-pause-feedback">
                  {isPlaying ? <Play size={36} fill="#ffffff" /> : <Pause size={36} fill="#ffffff" />}
                </div>
              )}

              {/* Center Paused Indicator */}
              {!isPlaying && !showPlayPauseFeedback && (
                <div className="reels-center-paused-badge">
                  <Play size={38} fill="#ffffff" />
                </div>
              )}
            </div>

            {/* Right Action Rail (Signature Instagram Reels UI) */}
            <div className="reels-action-rail">
              {/* Workable Like Button */}
              <button
                type="button"
                className={`reels-action-btn ${currentVlog?.is_liked ? 'liked' : ''}`}
                onClick={() => currentVlog && handleToggleLike(currentVlog.id)}
                title={currentVlog?.is_liked ? "Unlike" : "Like"}
              >
                <div className="reels-action-icon-circle">
                  <Heart 
                    size={24} 
                    fill={currentVlog?.is_liked ? "#ef4444" : "none"} 
                    color={currentVlog?.is_liked ? "#ef4444" : "#ffffff"} 
                  />
                </div>
                {/* Real like count starting from 0 */}
                <span className="reels-action-count">{currentVlog?.likes_count || 0}</span>
              </button>

              {/* Workable Comments Button */}
              <button
                type="button"
                className="reels-action-btn"
                onClick={handleOpenComments}
                title="View and post comments"
              >
                <div className="reels-action-icon-circle">
                  <MessageSquare size={22} color="#ffffff" />
                </div>
                {/* Real comments count starting from 0 */}
                <span className="reels-action-count">{currentVlog?.comments_count || 0}</span>
              </button>

              {/* Share / Copy Link Button */}
              <button
                type="button"
                className="reels-action-btn"
                onClick={handleShare}
                title="Share Vlog"
              >
                <div className="reels-action-icon-circle">
                  <Share2 size={22} color="#ffffff" />
                </div>
                <span className="reels-action-count">Share</span>
              </button>

              {/* Reel Counter Tag */}
              <div className="reels-index-tag">
                {currentIndex + 1}/{vlogs.length}
              </div>
            </div>

            {/* Bottom Content Overlay */}
            <div className="reels-bottom-overlay">
              {/* Profile Header */}
              <div className="reels-profile-row">
                <div className="reels-story-avatar-ring">
                  <img src={ideaLabLogo} alt="AICTE IDEA Lab" className="reels-avatar-img" />
                </div>
                <div className="reels-profile-info">
                  <div className="reels-username-wrap">
                    <span className="reels-username">aicte_idealab</span>
                    <CheckCircle2 size={15} className="reels-verified-icon" />
                  </div>
                  <span className="reels-subtag">Official Lab Showcase</span>
                </div>
              </div>

              {/* Title */}
              {currentVlog && (
                <h3 className="reels-reel-title">{currentVlog.title}</h3>
              )}

              {/* Caption (expandable) */}
              {currentVlog?.caption && (
                <div className="reels-caption-box">
                  <p className={`reels-caption-text ${expandedCaption ? 'expanded' : ''}`}>
                    {currentVlog.caption}
                  </p>
                  {currentVlog.caption.length > 70 && (
                    <button
                      type="button"
                      className="reels-more-btn"
                      onClick={() => setExpandedCaption(p => !p)}
                    >
                      {expandedCaption ? 'less' : '...more'}
                    </button>
                  )}
                </div>
              )}

              {/* Audio Marquee Ticker */}
              <div className="reels-audio-ticker">
                <Music size={13} className="reels-music-note" />
                <span className="reels-audio-title">AICTE IDEA Lab • Original Audio</span>
                {currentVlog?.duration && (
                  <span className="reels-audio-duration">• {currentVlog.duration}</span>
                )}
              </div>
            </div>

            {/* Bottom Progress Bar */}
            <div 
              className="reels-progress-track"
              onClick={(e) => {
                if (videoRef.current && videoRef.current.duration) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const clickPos = (e.clientX - rect.left) / rect.width;
                  videoRef.current.currentTime = clickPos * videoRef.current.duration;
                }
              }}
            >
              <div 
                className="reels-progress-fill" 
                style={{ width: `${progress}%` }} 
              />
            </div>

            {/* ==========================================================================
               INSTAGRAM REELS COMMENTS DRAWER (In-Reel slide up)
               ========================================================================== */}
            {isCommentsOpen && (
              <div className="reels-comments-drawer" onClick={(e) => e.stopPropagation()}>
                {/* Comments Header */}
                <div className="reels-comments-header">
                  <div className="reels-comments-header-title">
                    <h4>Comments</h4>
                    <span className="reels-comments-counter">{comments.length}</span>
                  </div>
                  <button
                    type="button"
                    className="reels-comments-close-btn"
                    onClick={() => setIsCommentsOpen(false)}
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Comments List */}
                <div className="reels-comments-scroll-area">
                  {loadingComments ? (
                    <div className="reels-comments-loading">
                      <div className="reels-spinner" style={{ width: '24px', height: '24px' }} />
                      <span>Loading comments...</span>
                    </div>
                  ) : comments.length === 0 ? (
                    <div className="reels-comments-empty">
                      <MessageCircle size={32} color="#94a3b8" />
                      <p className="empty-head">No comments yet</p>
                      <p className="empty-sub">Be the first to share your feedback or ask a question about this project!</p>
                    </div>
                  ) : (
                    comments.map((c) => (
                      <div key={c.id} className="reels-comment-row">
                        <div className="reels-comment-avatar">
                          {c.author_name ? c.author_name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div className="reels-comment-content">
                          <div className="reels-comment-author-line">
                            <span className="reels-comment-author">{c.author_name}</span>
                            <span className="reels-comment-time">{formatTimeAgo(c.created_at)}</span>
                          </div>
                          <p className="reels-comment-text">{c.comment_text}</p>
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={commentsEndRef} />
                </div>

                {/* New Comment Submission Form */}
                <form onSubmit={handlePostComment} className="reels-new-comment-form">
                  <div className="reels-comment-author-input-row">
                    <User size={14} color="#94a3b8" />
                    <input
                      type="text"
                      className="reels-author-name-input"
                      placeholder="Your name (optional)"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      maxLength={50}
                    />
                  </div>

                  <div className="reels-comment-box-row">
                    <input
                      type="text"
                      className="reels-comment-input"
                      placeholder="Add a comment for @aicte_idealab..."
                      value={newCommentText}
                      onChange={(e) => setNewCommentText(e.target.value)}
                      disabled={submittingComment}
                      maxLength={500}
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="reels-comment-submit-btn"
                      disabled={!newCommentText.trim() || submittingComment}
                    >
                      {submittingComment ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : (
                        <Send size={16} />
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Desktop Vertical Navigation Chevrons */}
          {vlogs.length > 1 && (
            <div className="reels-nav-controls">
              <button
                type="button"
                className="reels-nav-arrow up"
                onClick={handlePrev}
                title="Previous Vlog (Up Arrow)"
              >
                <ChevronUp size={24} />
              </button>

              <button
                type="button"
                className="reels-nav-arrow down"
                onClick={handleNext}
                title="Next Vlog (Down Arrow)"
              >
                <ChevronDown size={24} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
