// src/pages/AdminPanel.js
import React, { useState, useEffect } from 'react';
import { paintingService } from '../services/api';
import { toast } from 'react-toastify';

const AdminPanel = () => {
  const [paintings, setPaintings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingPainting, setEditingPainting] = useState(null);
  const [editDescription, setEditDescription] = useState('');

  useEffect(() => {
    fetchPaintings();
  }, []);

  const fetchPaintings = async () => {
    try {
      setLoading(true);
      const data = await paintingService.getAll(1, 50); // Más pinturas para admin
      setPaintings(data.paintings);
    } catch (error) {
      toast.error('Error al cargar las pinturas');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (painting) => {
    try {
      await paintingService.update(painting.id, editDescription);
      toast.success('Pintura actualizada exitosamente');
      setEditingPainting(null);
      fetchPaintings();
    } catch (error) {
      toast.error(error.error || 'Error al actualizar pintura');
    }
  };

  const handleDelete = async (paintingId) => {
    if (!window.confirm('¿Estás seguro de eliminar esta pintura?')) {
      return;
    }

    try {
      await paintingService.delete(paintingId);
      toast.success('Pintura eliminada exitosamente');
      fetchPaintings();
    } catch (error) {
      toast.error(error.error || 'Error al eliminar pintura');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Panel de Administración</h1>
        <div className="text-sm text-gray-600">
          Total de pinturas: <span className="font-bold">{paintings.length}</span>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Imagen
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Descripción
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reacciones
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fecha
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paintings.map((painting) => (
                <tr key={painting.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <img
                      src={`http://localhost:3000${painting.image}`}
                      alt={painting.description}
                      className="h-16 w-16 object-cover rounded"
                    />
                  </td>
                  <td className="px-6 py-4">
                    {editingPainting?.id === painting.id ? (
                      <div className="space-y-2">
                        <textarea
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md"
                          rows="2"
                        />
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleUpdate(painting)}
                            className="text-sm bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
                          >
                            Guardar
                          </button>
                          <button
                            onClick={() => {
                              setEditingPainting(null);
                              setEditDescription('');
                            }}
                            className="text-sm bg-gray-500 text-white px-3 py-1 rounded hover:bg-gray-600"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-900">
                        {painting.description || <span className="text-gray-400">Sin descripción</span>}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-4">
                      <span className="flex items-center text-blue-600">
                        <i className="fas fa-thumbs-up mr-1"></i>
                        {painting.likes || 0}
                      </span>
                      <span className="flex items-center text-red-600">
                        <i className="fas fa-thumbs-down mr-1"></i>
                        {painting.dislikes || 0}
                      </span>
                      <span className="flex items-center text-pink-600">
                        <i className="fas fa-heart mr-1"></i>
                        {painting.loves || 0}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(painting.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          setEditingPainting(painting);
                          setEditDescription(painting.description || '');
                        }}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <i className="fas fa-edit"></i> Editar
                      </button>
                      <button
                        onClick={() => handleDelete(painting.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <i className="fas fa-trash"></i> Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {paintings.length === 0 && (
        <div className="text-center py-12">
          <i className="fas fa-images text-6xl text-gray-300 mb-4"></i>
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No hay pinturas</h3>
          <p className="text-gray-500">Comienza subiendo algunas pinturas desde la galería.</p>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;