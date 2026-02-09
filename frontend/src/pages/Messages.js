import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Send } from 'lucide-react';
import './Messages.css';

const BACKEND_URL = "http://localhost:8000";

const Messages = () => {
    const { token } = useContext(AuthContext);
    const location = useLocation();
    const navigate = useNavigate();
    const queryParams = new URLSearchParams(location.search);
    const receiverId = queryParams.get('user');

    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [inbox, setInbox] = useState([]);

    const getProfilePic = (pic) => {
        if (!pic || pic === "default.jpg") {
            return `${BACKEND_URL}/static/uploads/default.jpg`;
        }
        return pic.startsWith('http') ? pic : `${BACKEND_URL}/${pic}`;
    };

    const fetchInbox = async () => {
        try {
            const res = await axios.get(`${BACKEND_URL}/messages/inbox`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setInbox(res.data);
        } catch (err) { console.error("Inbox hatası:", err); }
    };

    const fetchMessages = async () => {
        if (!receiverId) return;
        try {
            const res = await axios.get(`${BACKEND_URL}/messages/chat/${receiverId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessages(res.data);
        } catch (err) { console.error("Mesaj çekme hatası:", err); }
    };

    useEffect(() => { if (token) fetchInbox(); }, [token]);
    useEffect(() => {
        if (token && receiverId) {
            fetchMessages();
            const interval = setInterval(fetchMessages, 3000);
            return () => clearInterval(interval);
        }
    }, [receiverId, token]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !receiverId) return;
        try {
            await axios.post(`${BACKEND_URL}/messages/send`, {
                receiver_id: parseInt(receiverId),
                content: newMessage
            }, { headers: { Authorization: `Bearer ${token}` } });
            setNewMessage('');
            fetchMessages();
        } catch (err) { console.error("Gönderim hatası:", err); }
    };

    return (
        <div className="dm-page-wrapper">
            <div className="bg-bubble bubble-top"></div>
            <div className="bg-bubble bubble-bottom"></div>
            <div className="dm-glass-layout">
                
            
                
                <div className="dm-sidebar-glass">
                    <div className="inbox-header">Mesajlar</div>
                    
                    <div style={{ overflowY: 'auto', flex: 1 }}>
                        {inbox.map((user) => (
                            <div 
                                key={user.id} 
                                onClick={() => navigate(`/messages?user=${user.id}`)}
                                className={`inbox-user-item ${receiverId === String(user.id) ? 'active' : ''}`}
                            >
                                <img 
                                    src={getProfilePic(user.profile_pic)} 
                                    className="profile-avatar"
                                    style={{ width: '50px', height: '50px', marginRight: '15px' }}
                                    alt="u"
                                />
                                <div style={{ fontWeight: '600', color: '#2d3436' }}>{user.username}</div>
                            </div>
                        ))}
                    </div>
                </div>

                
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    {receiverId ? (
                        <>
                            <div className="messages-display" style={{ flex: 1, padding: '25px', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                                {messages.map((msg) => (
                                    <div 
                                        key={msg.id} 
                                        className={`message-bubble ${msg.sender_id === parseInt(receiverId) ? 'msg-received' : 'msg-sent'}`}
                                    >
                                        {msg.content}
                                    </div>
                                ))}
                            </div>

                            <form onSubmit={handleSend} className="chat-input-wrapper">
                                <div className="modern-chat-input">
                                    <input 
                                        type="text" 
                                        placeholder="Mesaj yaz..." 
                                        value={newMessage} 
                                        onChange={(e) => setNewMessage(e.target.value)}
                                    />
                                    <button type="submit" style={{ background: 'none', border: 'none', color: '#6c63ff', cursor: 'pointer' }}>
                                        <Send size={22} />
                                    </button>
                                </div>
                            </form>
                        </>
                    ) : (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#b2bec3' }}>
                            <Send size={50} style={{ marginBottom: '15px', opacity: 0.5 }} />
                            <h3>Mesajlarınız</h3>
                            <p>Sohbet başlatmak için birini seçin.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Messages;