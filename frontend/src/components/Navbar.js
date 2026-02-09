import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Home, Search, PlusSquare, MessageCircle, LogOut } from 'lucide-react';
import './Navbar.css'; 

const BACKEND_URL = "http://localhost:8000";

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);

    const getNavbarProfilePic = () => {
        if (!user?.profile_pic || user?.profile_pic === "default.jpg") {
            return `${BACKEND_URL}/static/uploads/default.jpg`;
        }
        return user.profile_pic.startsWith('http') 
            ? user.profile_pic 
            : `${BACKEND_URL}/${user.profile_pic}`;
    };

    return (
        <div className="modern-navbar-container">
            
            <Link to="/" className="nav-link"><Home size={24} /></Link>

            
            <Link to="/explore" className="nav-link"><Search size={24} /></Link>

            
            <Link to="/create" className="nav-link"><PlusSquare size={24} /></Link>

           
            <Link to="/messages" className="nav-link"><MessageCircle size={24} /></Link>

            
            <Link to="/profile" className="nav-link">
    <img 
        src={getNavbarProfilePic()} 
        className="nav-profile-img" 
        alt="profil" 
        onError={(e) => { e.target.src = "https://via.placeholder.com/150" }}
    />
</Link>

           
            <button onClick={logout} className="nav-logout-btn" title="Çıkış Yap">
                <LogOut size={24} />
            </button>
        </div>
    );
};

export default Navbar;