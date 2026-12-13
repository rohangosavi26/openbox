import { createContext, useCallback, useContext, useEffect, useState } from "react";
import toast from 'react-hot-toast'
import api from "../config/api";


const AppContext = createContext();

export const AppProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true)

    const getMe = useCallback(async () => {
        try {
            const { data } = await api.get("/api/auth/me")

            setUser(data.user)

            return data.user;

        } catch (error) {
            setUser(null)
            if (error.response?.status !== 401) {
                console.error("Unable to restore the current session:", error)
                toast.error("Unable to verify your session.")
            }
            return null;
        }finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        getMe()
    }, [getMe])

    const actionFn = async(requestFnc, successMsg, errorFallback) => {
        try {
            const { data } = await requestFnc();
            setUser(data.user);
            if(successMsg) toast.success(successMsg);
                return true
        } catch (error) {
            toast.error(error.response?.data?.error || errorFallback )
            return false
        }
    }

    const login = (email, password) => {
        return actionFn(() => api.post("/api/auth/login", {email, password}), "Welcome back !", "Login Failed !")
    }
    
    const register = (name, email, password) => {
        return actionFn(() => api.post("/api/auth/register", {name, email, password}), "Account created successfully !", "Registration Failed !")
    }

    const logout = async() => {
        try {
            await api.post("/api/auth/logout")
            setUser(null)
            toast.success("Logged out !")
        } catch (error) {
            toast.error(error.response?.data?.error || "Logout error !")
        }
    }

    const value = {
        user,
        setUser,
        login,
        register,
        logout,
        isLoading,
        refreshUser: getMe,
        isAuthenticated: !!user,
        
    }

    return <AppContext.Provider value={value}>
        {children}
    </AppContext.Provider>

}

export const useApp = () => useContext(AppContext)