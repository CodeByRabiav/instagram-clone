import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Upload } from 'lucide-react'; 
import './CreatePost.css';

const CreatePost = () => {
    const { token } = useContext(AuthContext);
    const navigate = useNavigate();
    const [caption, setCaption] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [preview, setPreview] = useState(null);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!selectedFile) {
            alert("Lütfen bir fotoğraf seçin!");
            return;
        }

        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('caption', caption);

        try {
            await axios.post('http://localhost:8000/posts/create', formData, {
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            alert("Gönderi paylaşıldı!");
            navigate('/'); 
        } catch (err) {
            alert("Paylaşım sırasında bir hata oluştu.");
        }
    };

    return (
        <div className="modern-create-body">
           
            <div className="bg-bubble b1"></div>
            <div className="bg-bubble b2"></div>
            <div className="bg-bubble b3"></div>

            <div className="create-glass-card">
                <h2>Yeni Gönderi Oluştur</h2>
                <form onSubmit={handleUpload}>
                    
                    <div className="preview-box-modern">
                        {preview ? (
                            <img src={preview} alt="Önizleme" className="preview-img" />
                        ) : (
                            <div className="placeholder-text">
                                <Upload size={40} color="#b2bec3" />
                                <p>Henüz fotoğraf seçilmedi</p>
                            </div>
                        )}
                    </div>

                    
                    <div className="file-input-wrapper">
                        <label htmlFor="file-upload" className="custom-file-upload">
                            Fotoğraf Seç
                        </label>
                        <input 
                            id="file-upload" 
                            type="file" 
                            accept="image/*" 
                            onChange={handleFileChange} 
                        />
                        {selectedFile && <div className="selected-name">{selectedFile.name}</div>}
                    </div>
                    
                    <textarea 
                        placeholder="Açıklama yaz..." 
                        value={caption} 
                        onChange={(e) => setCaption(e.target.value)}
                        className="modern-textarea"
                    />

                    <button type="submit" className="btn-share-purple">
                        Hemen Paylaş
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreatePost;