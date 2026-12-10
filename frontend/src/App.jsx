import {BrowserRouter, Routes, Route} from 'react-router-dom'
import {Navbar} from "../components/Navbar"
import {ProtectedRoute} from "../components/ProtectedRoute"
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from "../pages/Login"



export default function App () {

  return (
    <AuthProvider >
    <BrowserRouter>
    <Navbar/>
    <Routes>
    <Route path="/login" element={<Login/>} />
    <Route path="/client" />
    <Route path="/technicien"  />
    </Routes>
    </BrowserRouter>
    </AuthProvider>
  )
}