import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import Login from "./pages/Login";
import EspaceClient from "./pages/EspaceClient";
import EspaceTechnicien from "./pages/EspaceTechnicien";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Toaster />
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<Navbar />}>
              <Route
                path="/client"
                element={
                  <ProtectedRoute roles={["client"]}>
                    <EspaceClient />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/technicien"
                element={
                  <ProtectedRoute roles={["technicien"]}>
                    <EspaceTechnicien />
                  </ProtectedRoute>
                }
              />
            </Route>
            <Route path="*" element={<Login />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}