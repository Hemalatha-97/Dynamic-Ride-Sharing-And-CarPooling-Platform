import React, { createContext, useState, useEffect, useContext } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            // Validate token or just set auth true for now and fetch user
            setIsAuthenticated(true);
            fetchUser();
        } else {
            setLoading(false);
        }
    }, []);

    const fetchUser = async () => {
        try {
            const response = await authService.getCurrentUser();
            if (response.data.success) {
                setUser(response.data.data);
            }
        } catch (error) {
            console.error("Failed to fetch user", error);
            // If fetching user fails (e.g. invalid token), logout
            logout();
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        try {
            const response = await authService.login(email, password);
            const { token, roles, fullName, phone, address } = response.data;

            if (token) {
                localStorage.setItem('token', token);
                const role = roles && roles.length > 0 ? roles[0] : '';
                localStorage.setItem('role', role);

                const userData = {
                    name: fullName || 'User',
                    email: email,
                    phone: phone || 'N/A',
                    address: address || 'N/A',
                    role: role === 'ROLE_DRIVER' ? 'Driver' : 'Passenger'
                };
                localStorage.setItem('user', JSON.stringify(userData));

                setUser(response.data);
                setIsAuthenticated(true);
                return response.data; // Return data for Login.jsx to use
            }
            return null;
        } catch (error) {
            console.error("Login failed in AuthContext", error);
            throw error; // Rethrow to let Login.jsx handle the error modal
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
        setIsAuthenticated(false);
        window.location.href = '/login';
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated, loading, login, logout }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
