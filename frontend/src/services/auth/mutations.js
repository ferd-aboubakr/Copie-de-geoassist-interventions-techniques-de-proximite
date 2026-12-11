import { useMutation } from "@tanstack/react-query"
import { loginApi } from "./api"
import { useAuth } from "../../context/AuthContext"

export const useLoginMutate = ()=>{
    const {login}=useAuth()
    return useMutation({
        mutationFn:loginApi,
        onSuccess:({user,token})=>{
            login(user,token)
        }
    })
}