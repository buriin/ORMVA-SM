import React, { useState } from 'react';
import { eleveurService } from '../../../services/api';
import CRUDToolbar from '../CRUDToolbar';
import DataTable from '../DataTable';
import EleveurForm from '../forms/EleveurForm';
import DeleteConfirmation from '../DeleteConfirmation';

const EleveursSection = ({ data, fetchData }) => {
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [currentItem, setCurrentItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const columns = [
    { header: 'Nom Complet', accessor: 'nom_complet' },
    { header: 'CIN', accessor: 'cin' },
    { header: 'Téléphone', accessor: 'telephone' },
    { header: 'Commune', accessor: 'commune' },
    { 
      header: 'Types d\'Animaux', 
      cell: (row) => {
        // Option 1: Affichage basé sur types_animaux (priorité)
        if (row.types_animaux && row.types_animaux.length > 0) {
          return (
            <div className="text-sm space-y-1">
              {row.types_animaux.map((type, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="font-medium text-emerald-700">
                    {type.espece}
                  </span>
                  <span className="bg-emerald-100 text-emerald-800 px-2 py-1 rounded-full text-xs font-semibold">
                    {type.total}
                  </span>
                </div>
              ))}
            </div>
          );
        }

        // Option 2: Affichage basé sur les animaux bruts (fallback)
        if (row.animaux && row.animaux.length > 0) {
          const typesAnimaux = row.animaux.reduce((acc, animal) => {
            if (!acc[animal.espece]) {
              acc[animal.espece] = { total: 0 };
            }
            acc[animal.espece].total += animal.nombre || 0;
            return acc;
          }, {});

          return (
            <div className="text-sm space-y-1">
              {Object.entries(typesAnimaux).map(([espece, info], index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="font-medium text-emerald-700">{espece}</span>
                  <span className="bg-emerald-100 text-emerald-800 px-2 py-1 rounded-full text-xs font-semibold">
                    {info.total}
                  </span>
                </div>
              ))}
            </div>
          );
        }

        // Aucun animal
        return (
          <div className="text-gray-400 text-sm italic">
            Aucun animal
          </div>
        );
      }
    }
  ];

  const handleCreate = async (formData) => {
    setLoading(true);
    setError(null);
    try {
      console.log('🔄 Création éleveur...', formData);
      const response = await eleveurService.create(formData);
      console.log('✅ Éleveur créé:', response);
      
      await fetchData();
      setShowModal(false);
      setCurrentItem(null);
    } catch (error) {
      console.error('❌ Erreur création éleveur:', error);
      setError('Erreur lors de la création de l\'éleveur');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (formData) => {
    if (!currentItem?.id) {
      console.error('❌ ID de l\'éleveur manquant pour la modification');
      setError('ID de l\'éleveur manquant');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      console.log('🔄 Modification éleveur...', { id: currentItem.id, formData });
      const response = await eleveurService.update(currentItem.id, formData);
      console.log('✅ Éleveur modifié:', response);
      
      await fetchData();
      setShowModal(false);
      setCurrentItem(null);
    } catch (error) {
      console.error('❌ Erreur modification éleveur:', error);
      setError('Erreur lors de la modification de l\'éleveur');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!currentItem?.id) {
      console.error('❌ ID de l\'éleveur manquant pour la suppression');
      setError('ID de l\'éleveur manquant');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      console.log('🔄 Suppression éleveur...', { id: currentItem.id });
      
      const response = await eleveurService.delete(currentItem.id);
      console.log('✅ Éleveur supprimé:', response);
      
      await fetchData();
      setShowModal(false);
      setCurrentItem(null);
    } catch (error) {
      console.error('❌ Erreur suppression éleveur:', error);
      console.error('❌ Détails erreur:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      // Gérer les différents types d'erreurs
      if (error.response?.status === 400) {
        setError('Impossible de supprimer cet éleveur car il a des données associées (animaux, subventions)');
      } else if (error.response?.status === 404) {
        setError('Éleveur non trouvé');
      } else {
        setError('Erreur lors de la suppression de l\'éleveur');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setCurrentItem(null);
    setError(null);
  };

  // Fonction pour générer un message de confirmation plus détaillé
  const getDeleteMessage = (eleveur) => {
    if (!eleveur) return "Êtes-vous sûr de vouloir supprimer cet éleveur ?";
    
    let message = `Êtes-vous sûr de vouloir supprimer l'éleveur "${eleveur.nom_complet}" ?`;
    
    if (eleveur.animaux_count > 0) {
      message += `\n\n⚠️ Cet éleveur possède ${eleveur.animaux_count} animaux`;
      if (eleveur.animaux_description && eleveur.animaux_description !== 'Aucun animal') {
        message += `:\n${eleveur.animaux_description}`;
      }
    }
    
    if (eleveur.subventions_count > 0) {
      message += `\n⚠️ ${eleveur.subventions_count} subventions associées`;
    }
    
    if (eleveur.cooperatives_count > 0) {
      message += `\n⚠️ ${eleveur.cooperatives_count} relations avec des coopératives`;
    }
    
    if (eleveur.animaux_count > 0 || eleveur.subventions_count > 0 || eleveur.cooperatives_count > 0) {
      message += `\n\n🗑️ Toutes ces données seront supprimées définitivement.`;
    }
    
    return message;
  };

  return (
    <>
      <CRUDToolbar 
        title={`Gestion des Éleveurs `}
        onAdd={() => {
          setModalType('create');
          setCurrentItem(null);
          setError(null);
          setShowModal(true);
        }}
      />
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      <DataTable
        columns={columns}
        data={data.eleveurs || []}
        onEdit={(item) => {
          console.log('🔧 Modification éleveur:', item);
          setModalType('edit');
          setCurrentItem(item);
          setError(null);
          setShowModal(true);
        }}
        onDelete={(item) => {
          console.log('🗑️ Suppression éleveur:', item);
          setModalType('delete');
          setCurrentItem(item);
          setError(null);
          setShowModal(true);
        }}
        loading={loading}
      />

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {modalType === 'delete' ? (
              <DeleteConfirmation 
                item={currentItem}
                title="Supprimer l'éleveur"
                message={getDeleteMessage(currentItem)}
                onConfirm={handleDelete}
                onClose={handleCloseModal}
                loading={loading}
                error={error}
              />
            ) : (
              <EleveurForm
                item={currentItem}
                onSubmit={modalType === 'create' ? handleCreate : handleEdit}
                onClose={handleCloseModal}
                loading={loading}
                error={error}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default EleveursSection;