import "@/App.css";
import "@/index.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Plantation from "./pages/Plantation";
import Processing from "./pages/Processing";
import Market from "./pages/Market";
import QualityGrading from "./pages/QualityGrading";
import Chat from "./pages/Chat";
import Trace from "./pages/Trace";
import Batches from "./pages/Batches";
import Insights from "./pages/Insights";
import Passport from "./pages/Passport";

function AppLayout({ children }) {
  return (
    <div className="min-h-screen bean-bg">
      <Navbar />
      {children}
    </div>
  );
}

function App() {
  return (
    <div className="App">
      <AuthProvider>
        <BrowserRouter>
          <Toaster richColors position="top-right" />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/passport/:batchId" element={<Passport />} />

            <Route path="/dashboard" element={<ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
            <Route path="/plantation" element={<ProtectedRoute><AppLayout><Plantation /></AppLayout></ProtectedRoute>} />
            <Route path="/processing" element={<ProtectedRoute><AppLayout><Processing /></AppLayout></ProtectedRoute>} />
            <Route path="/market" element={<ProtectedRoute><AppLayout><Market /></AppLayout></ProtectedRoute>} />
            <Route path="/grading" element={<ProtectedRoute><AppLayout><QualityGrading /></AppLayout></ProtectedRoute>} />
            <Route path="/chat" element={<ProtectedRoute><AppLayout><Chat /></AppLayout></ProtectedRoute>} />
            <Route path="/trace" element={<ProtectedRoute><AppLayout><Trace /></AppLayout></ProtectedRoute>} />
            <Route path="/batches" element={<ProtectedRoute><AppLayout><Batches /></AppLayout></ProtectedRoute>} />
            <Route path="/farms" element={<ProtectedRoute><AppLayout><Batches /></AppLayout></ProtectedRoute>} />
            <Route path="/insights" element={<ProtectedRoute><AppLayout><Insights /></AppLayout></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
}

export default App;
