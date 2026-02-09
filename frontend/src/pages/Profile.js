import React, { useState, useEffect, useContext, useCallback } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Heart, MessageCircle, X } from 'lucide-react'; 
import './Profile.css';

const BACKEND_URL = "http://localhost:8000";

const Profile = () => {
    const { token } = useContext(AuthContext);
    const navigate = useNavigate();
    const { userId } = useParams(); 
    
    const [profile, setProfile] = useState(null);
    const [myId, setMyId] = useState(null);
    const [userPosts, setUserPosts] = useState([]);
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({ bio: '', selectedFile: null });
    const [isFollowing, setIsFollowing] = useState(false);
    const [loadingFollow, setLoadingFollow] = useState(false);

   
    const [selectedPost, setSelectedPost] = useState(null);
    const [modalCommentText, setModalCommentText] = useState("");

    const getProfilePic = (pic) => {
        if (!pic || pic === "default.jpg") {
            return `${BACKEND_URL}/static/uploads/default.jpg`;
        }
        return pic.startsWith('data:') || pic.startsWith('http') ? pic : `${BACKEND_URL}/${pic}`;
    };

  
const fetchProfileData = useCallback(async () => {
    if (!token) return;

    try {
        const meRes = await axios.get(`${BACKEND_URL}/users/me`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        setMyId(meRes.data.id);
        const targetId = userId || meRes.data.id;
        
        const [profileRes, postsRes] = await Promise.all([
            axios.get(`${BACKEND_URL}/users/${targetId}`, { headers: { Authorization: `Bearer ${token}` } }),
            axios.get(`${BACKEND_URL}/posts/user/${targetId}`, { headers: { Authorization: `Bearer ${token}` } })
        ]);
        
        
        const mappedPosts = postsRes.data.map(post => ({
            ...post,
            comments: post.comments?.map(c => ({
                ...c,
                content: c.content || c.text
            }))
        }));

        setProfile(profileRes.data);
        setUserPosts(mappedPosts);
        setEditData(prev => ({ ...prev, bio: profileRes.data.bio || '' }));

        
        setSelectedPost(current => {
            if (current) {
               
                const updated = mappedPosts.find(p => p.id === current.id);
                return updated || current;
            }
            return null;
        });

        if (targetId !== meRes.data.id) {
            const followRes = await axios.get(`${BACKEND_URL}/users/is_following/${targetId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsFollowing(followRes.data.is_following);
        }
    } catch (err) {
        if (err.response?.status === 401) navigate('/login');
    }

}, [token, userId, navigate]);

    useEffect(() => {
        if (token) fetchProfileData();
    }, [token, userId, fetchProfileData]);

    
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setSelectedPost(null);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const handleLike = async (postId) => {
        try {
            await axios.post(`${BACKEND_URL}/interactions/like/${postId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchProfileData();
        } catch (err) { console.error("Beğeni hatası:", err); }
    };

    const handleComment = async (postId) => {
        if (!modalCommentText.trim()) return;
        try {
            await axios.post(`${BACKEND_URL}/interactions/comment/${postId}`, 
                { content: modalCommentText }, 
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setModalCommentText(""); 
            fetchProfileData(); 
        } catch (err) { console.error("Yorum hatası:", err); }
    };

    const handleFollowToggle = async () => {
        setLoadingFollow(true);
        try {
            const endpoint = isFollowing ? 'unfollow' : 'follow';
            await axios.post(`${BACKEND_URL}/users/${endpoint}/${profile.id}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setIsFollowing(!isFollowing);
            setProfile(prevProfile => ({
                ...prevProfile,
                followers_count: isFollowing 
                    ? prevProfile.followers_count - 1 
                    : prevProfile.followers_count + 1
            }));
        } catch (err) {
            alert("İşlem gerçekleştirilemedi.");
        } finally {
            setLoadingFollow(false);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setEditData({ ...editData, selectedFile: file });
            const reader = new FileReader();
            reader.onloadend = () => {
                setProfile({ ...profile, profile_pic: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleUpdate = async () => {
        try {
            const formData = new FormData();
            if (editData.selectedFile) formData.append('file', editData.selectedFile);
            formData.append('bio', editData.bio);

            const response = await axios.post(`${BACKEND_URL}/users/update-profile`, formData, {
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data' 
                }
            });

            if (response.status === 200) {
                alert("Profil başarıyla güncellendi!");
                setIsEditing(false);
                window.location.reload();
            }
        } catch (err) {
            alert("Güncelleme başarısız.");
        }
    };

    if (!profile) return <div className="profile-page-wrapper" style={{textAlign:'center'}}>Yükleniyor...</div>;

    const isMyProfile = profile.id === myId;

    return (
        <div className="profile-page-wrapper">
            <div className="bg-bubble bubble-top"></div>
            <div className="bg-bubble bubble-bottom"></div>

            <div className="profile-glass-header" style={{ maxWidth: '935px', margin: '0 auto' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '40px', alignItems: 'center' }}>
                    <div style={{ flex: '0 0 160px' }}>
                        <img 
                            src={getProfilePic(profile.profile_pic)} 
                            className="profile-main-avatar"
                            alt="avatar"
                        />
                    </div>

                    <div style={{ flex: '1', minWidth: '300px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '25px', flexWrap: 'wrap' }}>
                            <h2 style={{ fontSize: '28px', fontWeight: '700', color: '#2d3436' }}>{profile.username}</h2>
                            {isMyProfile ? (
                                <button onClick={() => setIsEditing(true)} className="btn-modern-glass">Profili Düzenle</button>
                            ) : (
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button onClick={() => navigate(`/messages?user=${profile.id}`)} className="btn-modern-glass">Mesaj Gönder</button>
                                    <button 
                                        onClick={handleFollowToggle} 
                                        disabled={loadingFollow} 
                                        className={isFollowing ? "btn-modern-glass" : "btn-modern-purple"}
                                    >
                                        {isFollowing ? 'Takibi Bırak' : 'Takip Et'}
                                    </button>
                                </div>
                            )}
                        </div>

                        <div style={{ display: 'flex', gap: '40px', marginBottom: '25px' }}>
                            <div className="stat-item"><span className="stat-value">{userPosts.length}</span><span className="stat-label">gönderi</span></div>
                            <div className="stat-item"><span className="stat-label">takipçi</span><span className="stat-value">{profile.followers_count || 0}</span></div>
                            <div className="stat-item"><span className="stat-label">takip</span><span className="stat-value">{profile.following_count || 0}</span></div>
                        </div>

                        {isEditing ? (
                            <div className="edit-area">
                                <textarea 
                                    value={editData.bio} 
                                    onChange={(e) => setEditData({...editData, bio: e.target.value})}
                                    style={{ width: '100%', marginBottom: '15px', borderRadius: '15px', border: '1px solid #efefef', padding: '15px', background: '#f8f9fa' }}
                                    placeholder="Biyografini yaz..."
                                />
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flexWrap: 'wrap' }}>
                                    <input 
                                        id="profile-upload" 
                                        type="file" 
                                        onChange={handleFileChange} 
                                        accept="image/*"
                                        className="hidden-file-input" 
                                    />
                                    <label htmlFor="profile-upload" className="btn-file-select">
                                        Fotoğrafı Değiştir
                                    </label>
                                    {editData.selectedFile && <span className="selected-file-info">{editData.selectedFile.name}</span>}

                                    <button onClick={handleUpdate} className="btn-modern-purple">Kaydet</button>
                                    <button onClick={() => setIsEditing(false)} style={{ background: 'none', border: 'none', color: '#8e8e8e', cursor: 'pointer' }}>İptal</button>
                                </div>
                            </div>
                        ) : (
                            <div className="bio-area">
                                <div style={{ fontWeight: '700', color: '#2d3436' }}>{profile.full_name}</div>
                                <p style={{ marginTop: '8px', color: '#636e72', whiteSpace: 'pre-wrap' }}>{profile.bio || "Henüz biyografi yok."}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="post-grid-modern" style={{ maxWidth: '935px', margin: '0 auto' }}>
                {userPosts.map(post => (
                    <div key={post.id} className="grid-item-container" onClick={() => setSelectedPost(post)}>
                        <img 
                            src={post.image_url.startsWith('http') ? post.image_url : `${BACKEND_URL}/${post.image_url}`} 
                            className="grid-post-img"
                            alt="post"
                        />
                        <div className="grid-item-overlay">
                            <div className="overlay-content">
                                <span><Heart fill="white" size={20} /> {post.likes_count || 0}</span>
                                <span><MessageCircle fill="white" size={20} /> {post.comments?.length || 0}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {selectedPost && (
                <div className="post-detail-modal-overlay" onClick={() => setSelectedPost(null)}>
                    
                    

                    <div className="post-detail-modal-content" onClick={(e) => e.stopPropagation()}>

                        <button 
                            className="modal-close-btn-fixed" 
                            onClick={() => setSelectedPost(null)}
                            aria-label="Kapat"
                        >
                            <X size={28} />
                         </button>

                        <div className="modal-body-wrapper">
                            <div className="modal-image-section">
                                <img 
                                    src={selectedPost.image_url.startsWith('http') ? selectedPost.image_url : `${BACKEND_URL}/${selectedPost.image_url}`} 
                                    alt="modal-img" 
                                />
                            </div>

                            <div className="modal-info-section">
                                <div className="modal-header">
                                    <img src={getProfilePic(profile.profile_pic)} className="modal-avatar" alt="av" />
                                    <strong>{profile.username}</strong>
                                </div>
                                <div className="modal-scroll-area">
                                    <p className="modal-caption">
                                        <strong>{profile.username}</strong> {selectedPost.caption}
                                    </p>
                                    {selectedPost.comments?.map(c => (
                                        <p key={c.id} className="modal-comment">
                                            <strong>{c.user?.username}</strong> {c.content}
                                        </p>
                                    ))}
                                </div>
                                
                                <div className="modal-footer">
                                    <div className="modal-actions">
                                        <Heart 
                                            size={24} 
                                            className={`icon ${selectedPost.is_liked ? 'liked' : ''}`} 
                                            onClick={() => handleLike(selectedPost.id)}
                                            fill={selectedPost.is_liked ? "#a29bfe" : "none"}
                                        />
                                        <MessageCircle size={24} className="icon" />
                                    </div>
                                    <div className="modal-likes-count">
                                        <strong>{selectedPost.likes_count || 0} beğenme</strong>
                                    </div>

                                    <div className="modal-comment-input-area" style={{display:'flex', gap:'10px', marginTop:'10px', borderTop:'1px solid #eee', paddingTop:'10px'}}>
                                        <input 
                                            type="text" 
                                            placeholder="Yorum ekle..." 
                                            value={modalCommentText}
                                            onChange={(e) => setModalCommentText(e.target.value)}
                                            style={{border:'none', outline:'none', flex:1}}
                                        />
                                        <button 
                                            onClick={() => handleComment(selectedPost.id)}
                                            style={{background:'none', border:'none', color:'#a29bfe', fontWeight:'bold', cursor:'pointer'}}
                                        >
                                            Paylaş
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;