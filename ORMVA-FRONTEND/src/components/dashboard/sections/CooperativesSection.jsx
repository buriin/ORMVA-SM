import React, { useState } from 'react';
import { Users } from 'lucide-react';
import { cooperativeService } from '../../../services/api';
import CRUDToolbar from '../CRUDToolbar';
import DataTable from '../DataTable';
import CooperativeForm from '../forms/CooperativeForm';
import DeleteConfirmation from '../DeleteConfirmation';
import CooperativeMembresSection from './CooperativeMembresSection';

const CooperativesSection = ({ data, fetchData }) => {
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [currentItem, setCurrentItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showMembresView, setShowMembresView] = useState(false);
  const [selectedCooperative, setSelectedCooperative] = useState(null);

  const columns = [
    { 
      header: 'Nom', 
      accessor: 'nom',
      cell: (row) => (
        <div className="font-medium text-gray-900">
          {row.nom}
        </div>
      )
    },
    { 
      header: 'Responsable', 
      accessor: 'responsable',
      cell: (row) => (
        <div className="text-gray-700">
          {row.responsable}
        </div>
      )
    },
    { 
      header: 'Téléphone', 
      accessor: 'telephone',
      cell: (row) => (
        <div className="text-gray-600 font-mono text-sm">
          {row.telephone}
        </div>
      )
    },
    { 
      header: 'Commune',
      accessor: 'commune',
      cell: (row) => (
        <div className="text-gray-600 text-sm">
          {row.commune || '-'}
        </div>
      )
    },
    { 
      header: 'Province',
      accessor: 'province',
      cell: (row) => (
        <div className="text-gray-600 text-sm">
          {row.province || '-'}
        </div>
      )
    },
    { 
      header: 'Date Création', 
      accessor: 'date_creation',
      cell: (row) => (
        <div className="text-gray-600 text-sm">
          {row.date_creation ? new Date(row.date_creation).toLocaleDateString('fr-FR') : '-'}
        </div>
      )
    }
  ];

  const handleCreate = async (formData) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await cooperativeService.create(formData);
      
      if (response.success) {
        await fetchData();
        setShowModal(false);
        setCurrentItem(null);
        
        // Optionnel: Afficher un message de succès
        console.log('Coopérative créée avec succès:', response.message);
      } else {
        throw new Error(response.message || 'Erreur lors de la création');
      }
    } catch (error) {
      console.error('Erreur création coopérative:', error);
      setError(error.message || 'Erreur lors de la création de la coopérative');
      
      // Si c'est une erreur de validation, on la laisse remonter au formulaire
      if (error.response?.status === 422) {
        throw error;
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (formData) => {
    if (!currentItem?.id) {
      setError('Aucun élément sélectionné pour la modification');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const response = await cooperativeService.update(currentItem.id, formData);
      
      if (response.success) {
        await fetchData();
        setShowModal(false);
        setCurrentItem(null);
        
        console.log('Coopérative modifiée avec succès:', response.message);
      } else {
        throw new Error(response.message || 'Erreur lors de la modification');
      }
    } catch (error) {
      console.error('Erreur modification coopérative:', error);
      setError(error.message || 'Erreur lors de la modification de la coopérative');
      
      // Si c'est une erreur de validation, on la laisse remonter au formulaire
      if (error.response?.status === 422) {
        throw error;
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!id) {
      setError('Aucun élément sélectionné pour la suppression');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const response = await cooperativeService.delete(id);
      
      if (response.success) {
        await fetchData();
        setShowModal(false);
        setCurrentItem(null);
        
        console.log('Coopérative supprimée avec succès:', response.message);
      } else {
        throw new Error(response.message || 'Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Erreur suppression coopérative:', error);
      setError(error.message || 'Erreur lors de la suppression de la coopérative');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setModalType('create');
    setCurrentItem(null);
    setError(null);
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setModalType('edit');
    setCurrentItem(item);
    setError(null);
    setShowModal(true);
  };

  const openDeleteModal = (item) => {
    setModalType('delete');
    setCurrentItem(item);
    setError(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setModalType('');
    setCurrentItem(null);
    setError(null);
  };

  // Nouvelle fonction pour gérer les membres
  const handleViewMembres = (cooperative) => {
    setSelectedCooperative(cooperative);
    setShowMembresView(true);
  };

  const handleBackToCooperatives = () => {
    setShowMembresView(false);
    setSelectedCooperative(null);
  };

  // Actions personnalisées pour la table
  const customActions = (item) => (
    <div className="flex items-center gap-1">
      <button
        onClick={() => handleViewMembres(item)}
        className="text-green-600 hover:text-green-900 p-1.5 rounded-lg hover:bg-green-50 transition-colors"
        title="Gérer les membres"
      >
        <Users className="h-4 w-4" />
      </button>
      <button
        onClick={() => openEditModal(item)}
        className="text-blue-600 hover:text-blue-900 p-1.5 rounded-lg hover:bg-blue-50 transition-colors"
        title="Modifier"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      </button>
      <button
        onClick={() => openDeleteModal(item)}
        className="text-red-600 hover:text-red-900 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
        title="Supprimer"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  );

  // Vérifier que les données existent et sont dans le bon format
  const cooperativesData = data?.cooperatives || data?.data || [];
  const totalCount = data?.pagination?.total || cooperativesData.length;

  // Si on est en mode visualisation des membres
  if (showMembresView && selectedCooperative) {
    return (
      <div className="space-y-6">
        {/* Header avec bouton retour */}
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={handleBackToCooperatives}
                className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-gray-800 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
                Retour aux coopératives
              </button>
              <div className="h-6 border-l border-gray-300"></div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Membres de {selectedCooperative.nom}
                </h2>
                <p className="text-gray-600 text-sm">
                  Responsable: {selectedCooperative.responsable}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Section des membres */}
        <CooperativeMembresSection cooperative={selectedCooperative} />
      </div>
    );
  }

  // Vue normale des coopératives
  return (
    <>
      <CRUDToolbar 
        title="Gestion des Coopératives"
        subtitle={`${totalCount} coopérative${totalCount > 1 ? 's' : ''} au total`}
        onAdd={openCreateModal}
        loading={loading}
      />

      {/* Affichage des erreurs globales */}
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium">{error}</p>
            </div>
            <div className="ml-auto pl-3">
              <button
                onClick={() => setError(null)}
                className="inline-flex text-red-400 hover:text-red-600"
              >
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
      
      <DataTable
        columns={columns}
        data={cooperativesData}
        customActions={customActions}
        loading={loading}
        emptyMessage="Aucune coopérative trouvée"
      />

      {/* Modal pour les actions */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {modalType === 'delete' ? (
              <DeleteConfirmation 
                item={currentItem}
                title="Supprimer la coopérative"
                message={`Êtes-vous sûr de vouloir supprimer la coopérative "${currentItem?.nom}" ? Cette action est irréversible.`}
                confirmText="Oui, supprimer"
                cancelText="Annuler"
                onConfirm={() => handleDelete(currentItem.id)}
                onClose={closeModal}
                loading={loading}
              />
            ) : (
              <CooperativeForm
                item={currentItem}
                onSubmit={modalType === 'create' ? handleCreate : handleEdit}
                onClose={closeModal}
                loading={loading}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default CooperativesSection;