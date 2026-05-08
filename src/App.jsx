import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Upload from './pages/Upload';
import Contacts from './pages/Contacts';
import Login from './pages/Login';

const PrivateRoute = ({ children }) => {
    const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
    const location = useLocation();
    
    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }
    
    return children;
};

function App() {
    return (
        <div className="min-h-screen gradient-bg text-white font-inter">
            <Navbar />
            <main className="container mx-auto px-4 py-8">
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/" element={<Home />} />
                    <Route path="/upload" element={
                        <PrivateRoute>
                            <Upload />
                        </PrivateRoute>
                    } />
                    <Route path="/contacts" element={
                        <PrivateRoute>
                            <Contacts />
                        </PrivateRoute>
                    } />
                </Routes>
            </main>
        </div>
    );
}

export default App;
