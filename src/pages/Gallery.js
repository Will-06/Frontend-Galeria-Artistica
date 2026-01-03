// src/pages/Gallery.js
import React, { useState, useEffect } from 'react';
import PaintingCard from '../components/PaintingCard';
import { paintingService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Gallery = () => {
  const { isAdmin } = useAuth();
  const [paintings, setPaintings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadData, setUploadData] = useState({
    image: null,
    description: ''
  });
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    fetchPaintings();
  }, [page]);

  const fetchPaintings = async () => {
    try {
      setLoading(true);
      const data = await paintingService.getAll(page, 12);
      setPaintings(data.paintings);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (error) {
      toast.error('Error al cargar las pinturas');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadData({ ...uploadData, image: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadData.image) {
      toast.error('Por favor selecciona una imagen');
      return;
    }

    try {
      setUploading(true);
      await paintingService.create(uploadData.image, uploadData.description);
      toast.success('Pintura subida exitosamente');
      setShowUploadModal(false);
      setUploadData({ image: null, description: '' });
      setImagePreview(null);
      fetchPaintings();
    } catch (error) {
      toast.error(error.error || 'Error al subir pintura');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (paintingId) => {
    setPaintings(paintings.filter(p => p.id !== paintingId));
  };

  if (loading && paintings.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Galería de Arte</h1>
        {isAdmin && (
          <button
            onClick={() => setShowUploadModal(true)}
            className="bg-primary text-white px-6 py-2 rounded-md hover:bg-blue-700 flex items-center"
          >
            <i className="fas fa-plus mr-2"></i>
            Subir Nueva Pintura
          </button>
        )}
      </div>

      {paintings.length === 0 ? (
        <div className="text-center py-12">
          <i className="fas fa-images text-6xl text-gray-300 mb-4"></i>
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No hay pinturas todavía</h3>
          <p className="text-gray-500">
            {isAdmin 
              ? '¡Sube la primera pintura usando el botón de arriba!' 
              : 'El administrador aún no ha subido pinturas.'}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {paintings.map((painting) => (
              <PaintingCard
                key={painting.id}
                painting={painting}
                onDelete={handleDelete}
                showActions={isAdmin}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center space-x-2 mt-8">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <i className="fas fa-chevron-left"></i>
              </button>
              
              <span className="px-4 py-2">
                Página {page} de {totalPages}
              </span>
              
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <i className="fas fa-chevron-right"></i>
              </button>
            </div>
          )}
        </>
      )}

      {/* Modal para subir pintura */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Subir Nueva Pintura</h3>
            
            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Imagen
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  {imagePreview ? (
                    <div className="space-y-2">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="max-h-48 mx-auto rounded"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setUploadData({ ...uploadData, image: null });
                          setImagePreview(null);
                        }}
                        className="text-sm text-red-600 hover:text-red-800"
                      >
                        <i className="fas fa-trash mr-1"></i>
                        Cambiar imagen
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer">
                      <i className="fas fa-cloud-upload-alt text-4xl text-gray-400 mb-2"></i>
                      <p className="text-sm text-gray-600">
                        Haz clic o arrastra una imagen aquí
                      </p>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleImageChange}
                        required
                      />
                    </label>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descripción (opcional)
                </label>
                <textarea
                  value={uploadData.description}
                  onChange={(e) => setUploadData({ ...uploadData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  rows="3"
                  placeholder="Describe tu pintura..."
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowUploadModal(false);
                    setUploadData({ image: null, description: '' });
                    setImagePreview(null);
                  }}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={uploading || !uploadData.image}
                  className="bg-primary text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {uploading ? (
                    <>
                      <i className="fas fa-spinner fa-spin mr-2"></i>
                      Subiendo...
                    </>
                  ) : (
                    'Subir Pintura'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Gallery;