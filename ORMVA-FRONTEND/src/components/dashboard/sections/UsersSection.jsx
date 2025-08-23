import React, { useState, useEffect } from 'react';
import { userService } from '../../../services/api';
import CRUDToolbar from '../CRUDToolbar';
import DataTable from '../DataTable';
import UserForm from '../forms/UserForm';
import DeleteConfirmation from '../DeleteConfirmation';

const UsersSection = ({ data, user, fetchData: parentFetchData }) => {
  const [localData, setLocalData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [currentItem, setCurrentItem] = useState(null);
  const [error, setError] = useState('');

  // Utiliser les données passées par le parent ou récupérer localement
  const fetchData = async () => {
    if (parentFetchData) {
      // Si on a une fonction fetchData du parent, l'utiliser
      await parentFetchData();
      return;
    }

    // Sinon, récupérer les données localement
    try {
      setLoading(true);
      setError('');
      const response = await userService.getAll();
      if (response && response.success && Array.isArray(response.data)) {
        setLocalData(response.data);
      } else {
        console.error('Format de réponse invalide:', response);
        setLocalData([]);
        setError('Format de données invalide reçu du serveur');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Erreur lors du chargement des utilisateurs');
      setLocalData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Si on a des données du parent, les utiliser
    if (data && Array.isArray(data.utilisateurs)) {
      setLocalData(data.utilisateurs);
    } else if (!parentFetchData) {
      // Sinon, récupérer les données localement
      fetchData();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, parentFetchData]);

  // Les données à utiliser : soit celles du parent, soit celles locales
  const currentData = (data && Array.isArray(data.utilisateurs)) ? data.utilisateurs : localData;

  const columns = [
    { header: 'Nom', accessor: 'nom_utilisateur' },
    { header: 'Email', accessor: 'email' },
    { 
      header: 'Rôle', 
      accessor: 'role',
      cell: (row) => {
        switch(row.role) {
          case 'admin': return 'Administrateur';
          case 'agent_elevage': return 'Agent Élevage';
          case 'agent_cooperative': return 'Agent Coopérative';
          default: return row.role;
        }
      }
    },
    { header: 'Nom complet', accessor: 'agent_nom' },
    { header: 'Téléphone', accessor: 'telephone' },
    { 
      header: 'Statut', 
      cell: (row) => (
        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
          Actif
        </span>
      )
    }
  ];

  const handleCreate = async (formData) => {
    try {
      setError('');
      const response = await userService.create(formData);
      if (response && response.success) {
        await fetchData();
        setShowModal(false);
        setCurrentItem(null);
      } else {
        setError('Erreur lors de la création de l\'utilisateur');
      }
    } catch (error) {
      console.error('Erreur création utilisateur:', error);
      setError('Erreur lors de la création de l\'utilisateur');
    }
  };

  const handleEdit = async (formData) => {
    try {
      setError('');
      if (!currentItem || !currentItem.id) {
        setError('Utilisateur non sélectionné');
        return;
      }
      
      const response = await userService.update(currentItem.id, formData);
      if (response && response.success) {
        await fetchData();
        setShowModal(false);
        setCurrentItem(null);
      } else {
        setError('Erreur lors de la modification de l\'utilisateur');
      }
    } catch (error) {
      console.error('Erreur modification utilisateur:', error);
      setError('Erreur lors de la modification de l\'utilisateur');
    }
  };

  const handleDelete = async (id) => {
    try {
      setError('');
      const response = await userService.delete(id);
      if (response && response.success) {
        await fetchData();
        setShowModal(false);
        setCurrentItem(null);
      } else {
        setError('Erreur lors de la suppression de l\'utilisateur');
      }
    } catch (error) {
      console.error('Erreur suppression utilisateur:', error);
      setError('Erreur lors de la suppression de l\'utilisateur');
    }
  };

  // Vérifier que l'utilisateur a les permissions pour gérer les utilisateurs
  if (user && user.role !== 'admin') {
    return (
      <div className="p-8 text-center">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-yellow-800 mb-2">
            Accès restreint
          </h3>
          <p className="text-yellow-700">
            Vous n'avez pas les permissions nécessaires pour gérer les utilisateurs.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des utilisateurs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      <CRUDToolbar 
        title="Gestion des Utilisateurs"
        onAdd={() => {
          setModalType('create');
          setCurrentItem(null);
          setShowModal(true);
          setError('');
        }}
      />
      
      <DataTable
        columns={columns}
        data={currentData} // Utiliser les données correctes
        onEdit={(item) => {
          setModalType('edit');
          setCurrentItem(item);
          setShowModal(true);
          setError('');
        }}
        onDelete={(item) => {
          setModalType('delete');
          setCurrentItem(item);
          setShowModal(true);
          setError('');
        }}
      />

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {modalType === 'delete' ? (
              <DeleteConfirmation 
                item={currentItem} 
                onConfirm={() => handleDelete(currentItem.id)} 
                onClose={() => {
                  setShowModal(false);
                  setCurrentItem(null);
                  setError('');
                }}
                title="Supprimer l'utilisateur"
                message={`Êtes-vous sûr de vouloir supprimer l'utilisateur "${currentItem?.nom_utilisateur}" ? Cette action est irréversible.`}
              />
            ) : (
              <UserForm
                item={currentItem}
                onSubmit={modalType === 'create' ? handleCreate : handleEdit}
                onClose={() => {
                  setShowModal(false);
                  setCurrentItem(null);
                  setError('');
                }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersSection;