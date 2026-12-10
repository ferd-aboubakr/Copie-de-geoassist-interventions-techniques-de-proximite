import {axios} from "axios"

const api = axios.create({BaseURL: "http://localhost:3000/api"})
api.interceptors.request.use(
     (config) => {
        const token = localStorage.getItem("token")
        if(token) {
            config.headers.authorization = `Bearer ${token}`
        return config
        }
    }
)

api.interceptors.response.use(
    (response) => response, 
    (error) => {
        if(error.response?.status === 401 && localStorage.getItem("token"))
            {localStorage.removeItem("token")}
    
    return Promise.reject(error)
}

)

export default api