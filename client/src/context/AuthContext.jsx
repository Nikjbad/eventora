import { useState, useEffect } from 'react';
import api from '../utils/axios';
import { AuthContext } from './AuthContextObject';

const getInitialUser = () => {
    const userInfo = localStorage.getItem('userInfo');
    const token = localStorage.getItem('token');
    if (!userInfo || !token) {
        localStorage.removeItem('userInfo');
        localStorage.removeItem('token');
        return null;
    }
    try {
        return JSON.parse(userInfo);
    } catch {
        localStorage.removeItem('userInfo');
        localStorage.removeItem('token');
        return null;
    }
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(getInitialUser);

    useEffect(() => {
        const handleExpired = () => setUser(null);
        window.addEventListener('auth:expired', handleExpired);
        return () => window.removeEventListener('auth:expired', handleExpired);
    }, []);

    const login = async (email, password) => {
        try {
            const { data } = await api.post('/auth/login', { email, password });
            setUser(data);
            localStorage.setItem('userInfo', JSON.stringify(data));
            localStorage.setItem('token', data.token);
            return data;
        } catch (error) {
            if (error.response?.data?.needsVerification) throw error.response.data;
            throw error.response?.data?.message || 'Unable to reach server. Please check if backend is running.';
        }
    };

    const register = async (name, email, password) => {
        try {
            const { data } = await api.post('/auth/register', { username: name, name, email, password });
            return data;
        } catch (error) {
            throw error.response?.data?.message || 'Registration failed';
        }
    };

    const verifyOTP = async (email, otp) => {
        try {
            const { data } = await api.post('/auth/verify-otp', { email, otp });
            setUser(data);
            localStorage.setItem('userInfo', JSON.stringify(data));
            localStorage.setItem('token', data.token);
            return data;
        } catch (error) {
            throw error.response?.data?.message || 'OTP verification failed';
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('userInfo');
        localStorage.removeItem('token');
    };

    return (
        <AuthContext.Provider value={{ user, login, register, verifyOTP, logout, loading: false }}>
            {children}
        </AuthContext.Provider>
    );
};