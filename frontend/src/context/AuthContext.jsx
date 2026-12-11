import { createContext, useContext, useEffect, useState } from "react";


const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [token, setToken] = useState(null)

    const login = (user, token) => {
        setUser(user)
        localStorage.setItem("user", JSON.stringify(user))
        setToken(token)
        localStorage.setItem("token", token)

    }
    useEffect(() => {
        const storageToken = localStorage.getItem("token")
        const storageUser = localStorage.getItem("user")
        setToken(storageToken)
        try {
            setUser(storageUser ? JSON.parse(storageUser) : null);
        } catch {
            setUser(null);

        }  }, [])

    function logout() {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        setUser(null)
        setToken(null)
    }

    return (
        <AuthContext.Provider value={{ user, token, login, logout }} >
            {children}
        </AuthContext.Provider>
    )
}



export function useAuth() {
    return useContext(AuthContext)
}

