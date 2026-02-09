import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import './Login.css'; 

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const params = new URLSearchParams();
            params.append('username', email); 
            params.append('password', password);

            const res = await axios.post('http://localhost:8000/auth/login', params, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            });

            login(res.data.access_token);
            navigate('/profile'); 
        } catch (err) {
            const errorMsg = err.response?.data?.detail || "Giriş başarısız! Bilgilerinizi kontrol edin.";
            alert(errorMsg);
            console.error("Giriş hatası:", err.response?.data);
        }
    };

    return (
        <div className="modern-design-body">
            
            <div className="bg-bubble bubble-top"></div>
            <div className="bg-bubble bubble-bottom"></div>
            <div className="bg-bubble bubble-mid"></div>

            <div className="auth-card">
                <div className="auth-header">
                    <h1>Tekrar Hoş Geldiniz</h1>
                    <p>Hesabınıza giriş yapın.</p>
                </div>

                <form onSubmit={handleLogin} className="auth-form">
                    <input 
                        className="modern-input"
                        type="text" 
                        placeholder="E-posta" 
                        onChange={(e) => setEmail(e.target.value)} 
                        required 
                    />
                    <input 
                        className="modern-input"
                        type="password" 
                        placeholder="Şifre" 
                        onChange={(e) => setPassword(e.target.value)} 
                        required 
                    />
                    
                    <button type="submit" className="modern-btn-purple">
                        Giriş Yap
                    </button>
                </form>

                <div className="auth-footer">
                    <a href="#forgot" className="forgot-link">Şifremi Unuttum</a>
                    <p>Hesabın yok mu? <Link to="/register" className="register-link">Kaydol</Link></p>
                </div>
            </div>
        </div>
    );
};

export default Login;