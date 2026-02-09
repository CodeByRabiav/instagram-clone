import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { Heart, MessageCircle, Send } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Home.css'; 

const BACKEND_URL = "http://localhost:8000";

const Home = () => {
    const [posts, setPosts] = useState([]);
    const [suggestions, setSuggestions] = useState([]);
    const [commentTexts, setCommentTexts] = useState({});
    const { token, user: currentUser } = useContext(AuthContext);
    const navigate = useNavigate();

    const getProfilePic = (pic) => {
        if (!pic || pic === "default.jpg") {
            return `${BACKEND_URL}/static/uploads/default.jpg`;
        }
        return pic.startsWith('http') ? pic : `${BACKEND_URL}/${pic}`;
    };

    const fetchData = async () => {
        if (!token) return;
        const config = { headers: { Authorization: `Bearer ${token}` } };
        try {
            const [postsRes, suggRes] = await Promise.all([
                axios.get(`${BACKEND_URL}/posts/feed`, config),
                axios.get(`${BACKEND_URL}/users/suggestions`, config)
            ]);
            setPosts(postsRes.data);
            setSuggestions(suggRes.data);
        } catch (err) { console.error("Veri hatası:", err); }
    };

    useEffect(() => { fetchData(); }, [token]);

    const handleLike = async (postId) => {
        try {
            await axios.post(`${BACKEND_URL}/interactions/like/${postId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchData();
        } catch (err) { console.error("Beğeni hatası:", err); }
    };

    const handleComment = async (postId) => {
        const content = commentTexts[postId];
        if (!content?.trim()) return;
        try {
            await axios.post(`${BACKEND_URL}/interactions/comment/${postId}`, 
                { content }, 
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setCommentTexts({ ...commentTexts, [postId]: "" });
            fetchData();
        } catch (err) { console.error("Yorum hatası:", err); }
    };

    return (
        <div className="home-layout">

            <div className="bg-bubble bubble-top"></div>
            <div className="bg-bubble bubble-bottom"></div>
            
            <div className="feed-wrapper">
                {posts.map((post) => (
                    <div key={post.id} className="modern-post-card">
                        
                        <div className="post-header-info">
                            <img 
                                src={getProfilePic(post.owner?.profile_pic)} 
                                className="profile-avatar post-avatar"
                                onClick={() => navigate(`/profile/${post.owner?.id}`)} 
                                alt="avatar"
                            />
                            <span className="post-username">{post.owner?.username}</span>
                        </div>

                        
                        <img 
                            src={post.image_url.startsWith('http') ? post.image_url : `${BACKEND_URL}/${post.image_url}`} 
                            className="post-main-image" 
                            alt="post" 
                        />

                        
                        <div className="post-content-area">
                            <div className="interaction-icons">
                                <Heart 
                                    size={26} 
                                    onClick={() => handleLike(post.id)} 
                                    className={`icon ${post.is_liked ? 'liked' : ''}`}
                                />
                                <MessageCircle size={26} className="icon" />
                                <Send size={26} className="icon" />
                            </div>
                            
                            <div className="likes-label">{post.likes_count} beğenme</div>
                            
                            <p className="caption">
                                <strong>{post.owner?.username}</strong> {post.caption}
                            </p>

                            <div className="comments-scroll">
                                {post.comments?.map((c) => (
                                    <p key={c.id} className="comment-text">
                                        <strong className="comment-user">{c.user?.username}</strong> {c.content}
                                    </p>
                                ))}
                            </div>
                        </div>

                        
                        <div className="comment-input-area">
                            <input 
                                type="text" 
                                placeholder="Düşüncelerini paylaş..." 
                                value={commentTexts[post.id] || ""} 
                                onChange={(e) => setCommentTexts({ ...commentTexts, [post.id]: e.target.value })} 
                            />
                            <button onClick={() => handleComment(post.id)} className="comment-submit-btn">Paylaş</button>
                        </div>
                    </div>
                ))}
            </div>

            
            <div className="modern-sidebar">
                <div className="my-profile-summary">
                    <img 
                        src={getProfilePic(currentUser?.profile_pic)} 
                        className="profile-avatar sidebar-large-avatar" 
                        alt="me" 
                    />
                    <div className="user-details">
                        <div className="username-bold">{currentUser?.username}</div>
                        <div className="fullname-light">{currentUser?.full_name}</div>
                    </div>
                </div>

                <div className="suggestions-header">
                    <span>Öneriler</span>
                    <span className="see-all-btn">Tümünü Gör</span>
                </div>

                {suggestions.map((sugg) => (
                    <div key={sugg.id} className="suggestion-item">
                        <div className="sugg-user-info">
                            <img 
                                src={getProfilePic(sugg.profile_pic)} 
                                className="profile-avatar sidebar-small-avatar" 
                                alt="s" 
                            />
                            <span className="sugg-username">{sugg.username}</span>
                        </div>
                        <button className="follow-btn-purple" onClick={() => navigate(`/profile/${sugg.id}`)}>Takip Et</button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Home;