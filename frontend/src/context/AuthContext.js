import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';


export const AuthContext = createContext();


const BACKEND_URL = "http://localhost:8000";

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [loading, setLoading] = useState(true);

    const fetchUser = async (userToken) => {
        try {
            const res = await axios.get(`${BACKEND_URL}/users/me`, {
                headers: { Authorization: `Bearer ${userToken}` }
            });
            setUser(res.data);
        } catch (err) {
            console.error("Oturum doğrulanamadı:", err);
            
            logout(); 
        } finally {
            
            setLoading(false);
        }
    };

    
    useEffect(() => {
        if (token) {
            fetchUser(token);
        } else {
            setUser(null);
            setLoading(false);
        }
    }, [token]);

   
    const login = (userToken) => {
        localStorage.setItem('token', userToken);
        setToken(userToken);
        
    };

   
    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
        setLoading(false);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, loading }}>
            
            {!loading && children}
        </AuthContext.Provider>
    );
};