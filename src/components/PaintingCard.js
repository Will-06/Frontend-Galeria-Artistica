// src/components/PaintingCard.js
import React, { useState } from 'react';
import { paintingService, reactionService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const PaintingCard = ({ painting, onUpdate, onDelete, showActions = false }) => {
  const { isAuthenticated } = useAuth();
  const [currentPainting, setCurrentPainting] = useState(painting);
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleReaction = async (type) => {
    if (!isAuthenticated) {
      toast.error('Debes iniciar sesión para reaccionar');
      return;
    }

    try {
      setIsLoading(true);
      
      // Si ya tiene una reacción del mismo tipo, la eliminamos
      if (currentPainting.userReaction === type) {
        await reactionService.removeReaction(currentPainting.id);
        setCurrentPainting(prev => ({
          ...prev,
          userReaction: null,
          [type + 's']: prev[type + 's'] - 1,
          total_reactions: prev.total_reactions - 1
        }));
        toast.info('Reacción eliminada');
      } else {
        // Si tiene una reacción diferente, la actualizamos
        if (currentPainting.userReaction) {
          const oldType = currentPainting.userReaction;
          setCurrentPainting(prev => ({
            ...prev,
            [oldType + 's']: prev[oldType + 's'] - 1
          }));
        }
        
        await reactionService.react(currentPainting.id, type);
        setCurrentPainting(prev => ({
          ...prev,
          userReaction: type,
          [type + 's']: prev[type + 's'] + (prev.userReaction ? 0 : 1),
          total_reactions: prev.userReaction ? prev.total_reactions : prev.total_reactions + 1
        }));
        toast.success(`¡Reacción ${type} registrada!`);
      }
    } catch (error) {
      toast.error(error.error || 'Error al reaccionar');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setIsLoading(true);
      await paintingService.delete(currentPainting.id);
      toast.success('Pintura eliminada exitosamente');
      if (onDelete) onDelete(currentPainting.id);
    } catch (error) {
      toast.error(error.error || 'Error al eliminar pintura');
    } finally {
      setIsLoading(false);
      setShowDeleteConfirm(false);
    }
  };

  const getReactionColor = (type) => {
    if (currentPainting.userReaction === type) {
      switch (type) {
        case 'like': return 'text-blue-600';
        case 'dislike': return 'text-red-600';
        case 'love': return 'text-pink-600';
        default: return 'text-gray-600';
      }
    }
    return 'text-gray-400 hover:text-gray-600';
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <div className="relative">
        <img
          src={`http://localhost:3000${currentPainting.image}`}
          alt={currentPainting.description || 'Pintura'}
          className="w-full h-64 object-cover"
        />
        
        {showActions && (
          <div className="absolute top-2 right-2 flex space-x-2">
            <button
              onClick={() => onUpdate && onUpdate(currentPainting)}
              className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600"
              title="Editar"
            >
              <i className="fas fa-edit"></i>
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
              title="Eliminar"
            >
              <i className="fas fa-trash"></i>
            </button>
          </div>
        )}
      </div>

      <div className="p-4">
        <p className="text-gray-700 mb-4">
          {currentPainting.description || 'Sin descripción'}
        </p>
        
        <div className="flex justify-between items-center">
          <div className="flex space-x-4">
            <button
              onClick={() => handleReaction('like')}
              disabled={isLoading}
              className={`${getReactionColor('like')} flex items-center space-x-1`}
            >
              <i className="fas fa-thumbs-up"></i>
              <span>{currentPainting.likes || 0}</span>
            </button>
            
            <button
              onClick={() => handleReaction('dislike')}
              disabled={isLoading}
              className={`${getReactionColor('dislike')} flex items-center space-x-1`}
            >
              <i className="fas fa-thumbs-down"></i>
              <span>{currentPainting.dislikes || 0}</span>
            </button>
            
            <button
              onClick={() => handleReaction('love')}
              disabled={isLoading}
              className={`${getReactionColor('love')} flex items-center space-x-1`}
            >
              <i className="fas fa-heart"></i>
              <span>{currentPainting.loves || 0}</span>
            </button>
          </div>
          
          <span className="text-sm text-gray-500">
            {new Date(currentPainting.created_at).toLocaleDateString()}
          </span>
        </div>
      </div>

      {/* Modal de confirmación de eliminación */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md">
            <h3 className="text-lg font-semibold mb-4">¿Eliminar pintura?</h3>
            <p className="text-gray-600 mb-6">
              Esta acción no se puede deshacer. ¿Estás seguro de que quieres eliminar esta pintura?
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                disabled={isLoading}
                className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 disabled:opacity-50"
              >
                {isLoading ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaintingCard;