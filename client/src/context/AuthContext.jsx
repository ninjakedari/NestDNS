import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios"

const AuthContext = createContext(null)

export const useAuth = () => {
    const context = useContext(AuthContext)
    if(!context) {
        throw new Error("useAutn must be used within AuthProvider");
    }
    return context;
}

export const AuthProvider = ({children}) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true)
    const [isAuthenticated, setIsAuthenticated] = useState(false)

    const API_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";

    useEffect(() => {
        verifyUser();
    }, [])

    const verifyUser = async() => {
        try {
            const response = await axios.get(`${API_URL}/api/auth/google/userverify`, {
                withCredentials: true
            });

            if(response.data.user) {
                setUser(response.data.user);
                setIsAuthenticated(true);
            }
        } catch (error) {
            console.error("User Verification Failed: ", error);
            setUser(null);
            setIsAuthenticated(null)
        } finally {
            setLoading(false);
        }
    };

    const logout = async() => {
        try {
            await axios.post(
                `${API_URL}/api/auth/google/logout`,
                {},
                {
                    withCredentials: true
                }
            );
        } catch (error) {
            console.error("Logout error: ", error);
        } finally {
            setUser(null);
            setIsAuthenticated(false);
        }
    }

    const value = {
        user, loading, isAuthenticated, verifyUser, logout
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>

}