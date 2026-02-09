import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import './Register.css';

const Register = () => {
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      
      await axios.post('http://localhost:8000/auth/register', formData);
      alert("Kayıt başarılı! Giriş yapabilirsiniz.");
      navigate('/login'); 
    } catch (err) {
      const errorMsg = err.response?.data?.detail || "Kayıt sırasında bir hata oluştu.";
      alert("Hata: " + errorMsg);
    }
  };

  return (
    <div className="modern-design-body">
     
      <div className="bg-bubble bubble-top"></div>
      <div className="bg-bubble bubble-bottom"></div>
      <div className="bg-bubble bubble-mid"></div>

      <div className="auth-card">
        <div className="auth-header">
          <h1>Hesap Oluştur</h1>
          <p>Instagram topluluğuna katılmak için formu doldur.</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <input 
            className="modern-input"
            type="text" 
            placeholder="Kullanıcı Adı" 
            onChange={(e) => setFormData({...formData, username: e.target.value})} 
            required 
          />
          <input 
            className="modern-input"
            type="email" 
            placeholder="E-posta" 
            onChange={(e) => setFormData({...formData, email: e.target.value})} 
            required 
          />
          <input 
            className="modern-input"
            type="password" 
            placeholder="Şifre" 
            onChange={(e) => setFormData({...formData, password: e.target.value})} 
            required 
          />
          
          <button type="submit" className="modern-btn-purple">
            Kaydol
          </button>
        </form>

        <div className="auth-footer">
          <p>Hesabın var mı? <Link to="/login" className="login-link">Giriş Yap</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Register;