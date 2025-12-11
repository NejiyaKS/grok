import React, { createContext, useState, useEffect, useContext } from 'react';

// 1. Create the Context object
const AuthContext = createContext();

// 2. Auth Provider Component
export const AuthProvider = ({ children }) => {
    // Check localStorage for token and user data on initial load
    const [user, setUser] = useState(
        JSON.parse(localStorage.getItem('user')) || null
    );
    const [token, setToken] = useState(
        localStorage.getItem('token') || null
    );
    const [isLoading, setIsLoading] = useState(false);

    // Placeholder function for API calls
    const apiCall = (endpoint, method = 'GET', body = null) => {
        const headers = {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
        };
        // In a real app, use axios or fetch to call http://localhost:5000/api/...
        // For simplicity, we return a promise that mimics the API response structure.
        return new Promise(resolve => setTimeout(() => {
            // Mock response logic (replace with actual API calls)
            if (endpoint.includes('login') && body.email === 'test@christ.in') {
                const mockToken = 'mock-jwt-token-12345';
                const mockUser = { id: 1, username: 'GrokUser' };
                resolve({ success: true, token: mockToken, ...mockUser });
            } else if (endpoint.includes('update-location')) {
                 resolve({ success: true, message: 'Location updated' });
            } else {
                 resolve({ success: false, message: 'Mock failed' });
            }
        }, 500));
    };

    // --- Authentication Actions ---

    const login = async (email, password) => {
        setIsLoading(true);
        try {
            const data = await apiCall('/api/auth/login', 'POST', { email, password });
            if (data.success) {
                // Store token and user data in state and localStorage
                setToken(data.token);
                const userData = { id: data.id, username: data.username };
                setUser(userData);
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(userData));
                // Optional: Trigger location update after successful login
                updateLocationOnLogin(data.id); 
            }
            return data;
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    };

    // --- Location Update Logic ---

    const updateLocationOnLogin = (userId) => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const { latitude, longitude } = position.coords;
                    // Call a new backend endpoint (e.g., PUT /api/auth/location)
                    // The backend must be updated to handle this PUT request and update the users table.
                    await apiCall(`/api/auth/update-location`, 'PUT', { 
                        location_lat: latitude, 
                        location_long: longitude 
                    });
                    console.log('Location updated in DB.');
                },
                (error) => {
                    console.warn('Location access denied or failed:', error.message);
                }
            );
        }
    };

    // 3. Context Value to be passed down
    const value = {
        user,
        token,
        isLoading,
        isAuthenticated: !!token,
        login,
        logout,
        apiCall,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

// 4. Custom Hook for easy access
export const useAuth = () => {
    return useContext(AuthContext);
};