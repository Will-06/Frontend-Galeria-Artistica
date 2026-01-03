// src/components/Navbar.js
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <i className="fas fa-palette text-2xl text-primary"></i>
              <span className="font-bold text-xl text-gray-800">Galería de Arte</span>
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            <Link to="/gallery" className="text-gray-600 hover:text-primary px-3 py-2 rounded-md">
              <i className="fas fa-images mr-2"></i>Galería
            </Link>

            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="text-gray-600 hover:text-primary px-3 py-2 rounded-md">
                  <i className="fas fa-tachometer-alt mr-2"></i>Dashboard
                </Link>

                <Link to="/profile" className="text-gray-600 hover:text-primary px-3 py-2 rounded-md">
                  <i className="fas fa-user mr-2"></i>Perfil
                </Link>

                {isAdmin && (
                  <Link to="/admin" className="text-gray-600 hover:text-primary px-3 py-2 rounded-md">
                    <i className="fas fa-cog mr-2"></i>Admin
                  </Link>
                )}

                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Hola, {user?.email}</span>
                  <button
                    onClick={handleLogout}
                    className="bg-danger text-white px-4 py-2 rounded-md hover:bg-red-700"
                  >
                    <i className="fas fa-sign-out-alt mr-2"></i>Cerrar Sesión
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="bg-primary text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                  <i className="fas fa-sign-in-alt mr-2"></i>Iniciar Sesión
                </Link>
                <Link
                  to="/register"
                  className="bg-secondary text-white px-4 py-2 rounded-md hover:bg-emerald-700"
                >
                  <i className="fas fa-user-plus mr-2"></i>Registrarse
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;