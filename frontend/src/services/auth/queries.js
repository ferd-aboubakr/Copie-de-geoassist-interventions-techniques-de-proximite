import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../context/AuthContext";
import  {meApi} from "./api"


export const useMeQuery = () => {
    const {token} = useAuth()
     return useQuery(
        {
            queryKey:["me"],
            queryFn:meApi,
            enabled: !!token,
        }
     )
}