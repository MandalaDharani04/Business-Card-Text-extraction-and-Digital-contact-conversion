import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Scan, Upload, Users, LogOut, LogIn } from 'lucide-react';

const Navbar = () => {
    const location = useLocation();
    const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';

    const isActive = (path) => {
        return location.pathname === path ? 'bg-white/10 text-white shadow-lg shadow-purple-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5';
    };

    const handleLogout = () => {
        localStorage.removeItem('isAuthenticated');
        window.location.href = '/login';
    };

    return (
        <nav className="w-full px-6 py-4">
            <div className="glass-panel rounded-2xl px-6 py-3 flex items-center justify-between max-w-7xl mx-auto">
                <Link to="/" className="flex items-center gap-2 group">
                    <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-500 group-hover:shadow-lg group-hover:shadow-purple-500/30 transition-all duration-300">
                        <Scan className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                        CardWiz
                    </span>
                </Link>

                <div className="flex items-center gap-2">
                    <Link
                        to="/"
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${isActive('/')}`}
                    >
                        Home
                    </Link>
                    {isAuthenticated && (
                        <>
                            <Link
                                to="/upload"
                                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${isActive('/upload')}`}
                            >
                                <Upload className="w-4 h-4" />
                                Upload & Extract
                            </Link>
                            <Link
                                to="/contacts"
                                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${isActive('/contacts')}`}
                            >
                                <Users className="w-4 h-4" />
                                Contacts
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 ml-2 border border-red-500/30 hover:border-red-500/50"
                            >
                                <LogOut className="w-4 h-4" />
                                Logout
                            </button>
                        </>
                    )}
                    {!isAuthenticated && location.pathname !== '/login' && (
                        <Link
                            to="/login"
                            className="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white ml-2 shadow-lg shadow-purple-500/25"
                        >
                            <LogIn className="w-4 h-4" />
                            Admin Login
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
