import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { Search, X, Heart, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Explore.css'; 

const BACKEND_URL = "http://localhost:8000";

const Explore = () => {
    const [posts, setPosts] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [selectedPost, setSelectedPost] = useState(null);
    const { token } = useContext(AuthContext);
    const navigate = useNavigate();

    const getProfilePic = (pic) => {
        if (!pic || pic === "default.jpg") {
            return `${BACKEND_URL}/static/uploads/default.jpg`;
        }
        return pic.startsWith('http') ? pic : `${BACKEND_URL}/${pic}`;
    };

    useEffect(() => {
        if (token) {
            axios.get(`${BACKEND_URL}/posts/explore`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            .then(res => setPosts(res.data))
            .catch(err => console.error("Keşfet hatası:", err));
        }
    }, [token]);

    const handleSearch = async (e) => {
        const query = e.target.value;
        setSearchQuery(query);
        if (query.length > 1 && token) {
            try {
                const res = await axios.get(`${BACKEND_URL}/users/search?username=${query}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setSearchResults(res.data);
            } catch (err) { console.error("Arama hatası:", err); }
        } else { setSearchResults([]); }
    };

    return (
        <div className="explore-page-wrapper">
            <div className="bg-bubble bubble-top"></div>
            <div className="bg-bubble bubble-bottom"></div>
            
            
            <div style={{ position: 'relative', maxWidth: '600px', margin: '0 auto' }}>
                <div className="search-glass-container">
                    <Search size={20} color="#6c63ff" />
                    <input 
                        type="text" 
                        placeholder="Kullanıcı veya içerik ara..." 
                        value={searchQuery}
                        onChange={handleSearch}
                    />
                </div>
                
                
                {searchResults.length > 0 && (
                    <div className="search-results-glass">
                        {searchResults.map(user => (
                            <div key={user.id} onClick={() => navigate(`/profile/${user.id}`)} style={{ padding: '12px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '15px', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                                <img src={getProfilePic(user.profile_pic)} className="profile-avatar" style={{ width: '40px', height: '40px' }} alt="" />
                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <strong style={{ fontSize: '14px', color: '#2d3436' }}>{user.username}</strong>
                                    <span style={{ fontSize: '12px', color: '#8e8e8e' }}>{user.full_name}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            
            <div className="explore-grid-modern">
                {posts.map(post => (
                    <div key={post.id} onClick={() => setSelectedPost(post)} className="explore-grid-item">
                        <img 
                            src={post.image_url.startsWith('http') ? post.image_url : `${BACKEND_URL}/${post.image_url}`} 
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            alt="explore"
                        />
                    </div>
                ))}
            </div>

           
            {selectedPost && (
                <div className="modal-overlay-glass" onClick={() => setSelectedPost(null)}>
                    <X className="modal-close-icon" style={{ position: 'absolute', top: '30px', right: '30px', color: 'white', cursor: 'pointer', zIndex: 3000 }} size={35} />

                    <div className="modal-content-modern" onClick={e => e.stopPropagation()}>
                        {/* Sol: Görsel Bölümü */}
                        <div style={{ flex: 1.5, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <img 
                                src={selectedPost.image_url.startsWith('http') ? selectedPost.image_url : `${BACKEND_URL}/${selectedPost.image_url}`} 
                                style={{ width: '100%', maxHeight: '100%', objectFit: 'contain' }} 
                                alt="selected" 
                            />
                        </div>

                        
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fff' }}>
                            <div style={{ padding: '20px', borderBottom: '1px solid #efefef', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <img src={getProfilePic(selectedPost.owner?.profile_pic)} className="profile-avatar" style={{ width: '36px', height: '36px' }} alt="" />
                                <strong style={{ color: '#2d3436' }}>{selectedPost.owner?.username}</strong>
                            </div>

                            <div style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
                                <div style={{ marginBottom: '20px', fontSize: '15px' }}>
                                    <strong>{selectedPost.owner?.username}</strong> {selectedPost.caption}
                                </div>
                                <hr style={{ border: '0', borderTop: '1px solid #efefef', margin: '15px 0' }} />
                                {selectedPost.comments?.map(comment => (
                                    <div key={comment.id} style={{ marginBottom: '12px', fontSize: '14px' }}>
                                        <strong style={{ color: '#6c63ff' }}>{comment.user?.username}</strong> {comment.content}
                                    </div>
                                ))}
                            </div>

                            <div style={{ padding: '20px', borderTop: '1px solid #efefef', background: '#fafafa' }}>
                                <div style={{ display: 'flex', gap: '20px', marginBottom: '12px' }}>
                                    <Heart size={26} color="#636e72" />
                                    <MessageCircle size={26} color="#636e72" />
                                </div>
                                <strong style={{ color: '#2d3436' }}>{selectedPost.likes_count || 0} beğenme</strong>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Explore;