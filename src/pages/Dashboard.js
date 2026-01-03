// src/pages/Dashboard.js
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { paintingService } from '../services/api';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState({
    totalPaintings: 0,
    myReactions: 0,
    recentPaintings: []
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const paintingsData = await paintingService.getAll(1, 5);
      
      // En una app real, tendrías endpoints específicos para estadísticas
      setStats({
        totalPaintings: paintingsData.pagination?.total || 0,
        myReactions: 0, // Esto requeriría un endpoint específico
        recentPaintings: paintingsData.paintings || []
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <div className="text-sm text-gray-600">
          Rol: <span className={`font-semibold ${isAdmin ? 'text-red-600' : 'text-blue-600'}`}>
            {isAdmin ? 'Administrador' : 'Usuario'}
          </span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <i className="fas fa-images text-2xl"></i>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-700">Total Pinturas</h3>
              <p className="text-3xl font-bold text-gray-900">{stats.totalPaintings}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100 text-green-600">
              <i className="fas fa-heart text-2xl"></i>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-700">Mis Reacciones</h3>
              <p className="text-3xl font-bold text-gray-900">{stats.myReactions}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
              <i className="fas fa-user text-2xl"></i>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-700">Mi Cuenta</h3>
              <p className="text-lg font-semibold text-gray-900 truncate">{user?.email}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Paintings */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Pinturas Recientes</h2>
        {stats.recentPaintings.length > 0 ? (
          <div className="space-y-4">
            {stats.recentPaintings.map((painting) => (
              <div key={painting.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                <img
                  src={`http://localhost:3000${painting.image}`}
                  alt={painting.description}
                  className="w-16 h-16 object-cover rounded"
                />
                <div className="flex-1">
                  <p className="text-gray-700 truncate">
                    {painting.description || 'Sin descripción'}
                  </p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span className="flex items-center">
                      <i className="fas fa-thumbs-up mr-1"></i>
                      {painting.likes || 0}
                    </span>
                    <span className="flex items-center">
                      <i className="fas fa-heart mr-1"></i>
                      {painting.loves || 0}
                    </span>
                    <span>{new Date(painting.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No hay pinturas recientes</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;