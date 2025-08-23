/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { subventionService, eleveurService, cooperativeService } from '../../../services/api';
import CRUDToolbar from '../CRUDToolbar';
import DataTable from '../DataTable';
import SubventionForm from '../forms/SubventionForm';
import DeleteConfirmation from '../DeleteConfirmation';

const SubventionsSection = ({ data, user, fetchData }) => {
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [currentItem, setCurrentItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [beneficiaires, setBeneficiaires] = useState({
    eleveurs: [],
    cooperatives: []
  });

  useEffect(() => {
    loadBeneficiaires();
  }, [user]);

  const loadBeneficiaires = async () => {
    if (!user) return;

    try {
      // Définir les permissions selon le rôle
      const canAccessEleveurs = ['admin', 'Administrateur', 'agent_elevage', 'agent_cooperative'].includes(user.role);
      const canAccessCooperatives = ['admin', 'Administrateur', 'agent_cooperative'].includes(user.role);

      const newBeneficiaires = {
        eleveurs: [],
        cooperatives: []
      };

      // Charger TOUS les éleveurs disponibles pour l'affichage
      if (canAccessEleveurs) {
        try {
          const eleveursRes = await eleveurService.getAll();
          newBeneficiaires.eleveurs = eleveursRes.data?.data || eleveursRes.data || [];
        } catch (error) {
          console.warn('Erreur chargement éleveurs:', error);
          if (error.response?.status !== 403) {
            console.error('Erreur inattendue lors du chargement des éleveurs:', error);
          }
        }
      }

      // Charger TOUTES les coopératives disponibles pour l'affichage
      if (canAccessCooperatives) {
        try {
          const cooperativesRes = await cooperativeService.getAll();
          newBeneficiaires.cooperatives = cooperativesRes.data?.data || cooperativesRes.data || [];
        } catch (error) {
          console.warn('Erreur chargement coopératives:', error);
          if (error.response?.status !== 403) {
            console.error('Erreur inattendue lors du chargement des coopératives:', error);
          }
        }
      }

      setBeneficiaires(newBeneficiaires);
      
    } catch (error) {
      console.error('Erreur générale chargement bénéficiaires:', error);
      setError('Erreur lors du chargement des bénéficiaires');
    }
  };

  // Fonction pour charger les détails d'un bénéficiaire manquant
  const loadMissingBeneficiaire = async (type, id) => {
    try {
      if (type === 'eleveur') {
        const response = await eleveurService.getById(id);
        const eleveur = response.data?.data || response.data;
        if (eleveur) {
          setBeneficiaires(prev => ({
            ...prev,
            eleveurs: [...prev.eleveurs.filter(e => e.id !== id), eleveur]
          }));
          return eleveur;
        }
      } else if (type === 'cooperative') {
        const response = await cooperativeService.getById(id);
        const cooperative = response.data?.data || response.data;
        if (cooperative) {
          setBeneficiaires(prev => ({
            ...prev,
            cooperatives: [...prev.cooperatives.filter(c => c.id !== id), cooperative]
          }));
          return cooperative;
        }
      }
    } catch (error) {
      console.warn(`Impossible de charger le ${type} ${id}:`, error);
    }
    return null;
  };

  const columns = [
    { 
      header: 'Type d\'aide', 
      accessor: 'type_aide',
      cell: (row) => (
        <span className="font-medium text-gray-900">
          {row.type_aide || 'N/A'}
        </span>
      )
    },
    { 
      header: 'Bénéficiaire', 
      cell: (row) => {
        // PRIORITÉ 1: Utiliser beneficiaire_nom du backend si disponible
        if (row.beneficiaire_nom && row.beneficiaire_nom.trim() !== '') {
          return (
            <div>
              <div className="font-medium text-gray-900">
                {row.beneficiaire_nom}
              </div>
              <div className={`text-sm ${row.beneficiaire_type === 'eleveur' ? 'text-blue-600' : 'text-green-600'}`}>
                {row.beneficiaire_type === 'eleveur' ? 'Éleveur' : 'Coopérative'}
              </div>
            </div>
          );
        }

        // PRIORITÉ 2: Chercher dans les données locales
        if (row.beneficiaire_type === 'eleveur') {
          const eleveur = beneficiaires.eleveurs.find(e => e.id === parseInt(row.beneficiaire_id));
          if (eleveur) {
            const nomComplet = eleveur.nom_complet || `${eleveur.nom || ''} ${eleveur.prenom || ''}`.trim();
            return (
              <div>
                <div className="font-medium text-gray-900">
                  {nomComplet}
                </div>
                <div className="text-sm text-blue-600">Éleveur</div>
              </div>
            );
          }
        } else if (row.beneficiaire_type === 'cooperative') {
          const coop = beneficiaires.cooperatives.find(c => c.id === parseInt(row.beneficiaire_id));
          if (coop) {
            return (
              <div>
                <div className="font-medium text-gray-900">
                  {coop.nom}
                </div>
                <div className="text-sm text-green-600">Coopérative</div>
              </div>
            );
          }
        }

        // PRIORITÉ 3: Affichage par défaut avec bouton de rechargement
        return (
          <div>
            <div className="font-medium text-gray-900 flex items-center gap-2">
              <span>
                {row.beneficiaire_type === 'eleveur' ? 'Éleveur' : 'Coopérative'} #{row.beneficiaire_id}
              </span>
              <button
                onClick={() => loadMissingBeneficiaire(row.beneficiaire_type, row.beneficiaire_id)}
                className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 px-2 py-1 rounded"
                title="Charger les détails"
              >
                ↻
              </button>
            </div>
            <div className={`text-sm ${row.beneficiaire_type === 'eleveur' ? 'text-blue-600' : 'text-green-600'}`}>
              {row.beneficiaire_type === 'eleveur' ? 'Éleveur' : 'Coopérative'}
            </div>
          </div>
        );
      }
    },
    { 
      header: 'Montant', 
      cell: (row) => (
        <span className="font-bold text-green-600">
          {new Intl.NumberFormat('fr-MA', { 
            style: 'currency', 
            currency: 'MAD' 
          }).format(row.montant || 0)}
        </span>
      )
    },
    { 
      header: 'Date d\'attribution', 
      cell: (row) => {
        if (!row.date_attribution) return 'N/A';
        try {
          return new Date(row.date_attribution).toLocaleDateString('fr-FR');
        } catch {
          return 'Date invalide';
        }
      }
    },
    { 
      header: 'Source', 
      accessor: 'source',
      cell: (row) => (
        <span className="text-gray-600">
          {row.source || 'Non spécifiée'}
        </span>
      )
    }
  ];

  const handleCreate = async (formData) => {
    setLoading(true);
    setError('');
    try {
      const response = await subventionService.create(formData);
      if (response.success) {
        await fetchData();
        setShowModal(false);
        setCurrentItem(null);
      } else {
        throw new Error(response.message || 'Erreur lors de la création');
      }
    } catch (error) {
      console.error('Erreur création subvention:', error);
      setError(error.response?.data?.message || error.message || 'Erreur lors de la création');
      throw error;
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
    setError('');
    try {
      const response = await subventionService.update(currentItem.id, formData);
      if (response.success) {
        await fetchData();
        setShowModal(false);
        setCurrentItem(null);
      } else {
        throw new Error(response.message || 'Erreur lors de la modification');
      }
    } catch (error) {
      console.error('Erreur modification subvention:', error);
      setError(error.response?.data?.message || error.message || 'Erreur lors de la modification');
      throw error;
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
    setError('');
    try {
      const response = await subventionService.delete(id);
      if (response.success) {
        await fetchData();
        setShowModal(false);
        setCurrentItem(null);
      } else {
        throw new Error(response.message || 'Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Erreur suppression subvention:', error);
      setError(error.response?.data?.message || error.message || 'Erreur lors de la suppression');
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setCurrentItem(null);
    setError('');
  };

  // Vérifier que les données existent et sont au bon format
  const subventionsData = data?.subventions || [];
  const isDataArray = Array.isArray(subventionsData);

  // Vérifier si l'utilisateur peut créer des subventions pour différents types
  const canCreateForEleveurs = ['admin', 'Administrateur', 'agent_elevage', 'agent_cooperative'].includes(user?.role);
  const canCreateForCooperatives = ['admin', 'Administrateur', 'agent_cooperative'].includes(user?.role);

  return (
    <>
      <CRUDToolbar 
        title="Gestion des Subventions"
        onAdd={() => {
          // Vérifier si l'utilisateur peut créer au moins un type de subvention
          if (!canCreateForEleveurs && !canCreateForCooperatives) {
            setError('Vous n\'avez pas les permissions pour créer des subventions');
            return;
          }
          setModalType('create');
          setCurrentItem(null);
          setError('');
          setShowModal(true);
        }}
        loading={loading}
      />

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {!isDataArray ? (
        <div className="p-8 text-center">
          <p className="text-gray-500">Format de données invalide pour les subventions</p>
        </div>
      ) : subventionsData.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-gray-500">Aucune subvention trouvée</p>
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={subventionsData}
          onEdit={(item) => {
            setModalType('edit');
            setCurrentItem(item);
            setError('');
            setShowModal(true);
          }}
          onDelete={(item) => {
            setModalType('delete');
            setCurrentItem(item);
            setError('');
            setShowModal(true);
          }}
          loading={loading}
        />
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {modalType === 'delete' ? (
              <DeleteConfirmation 
                item={currentItem} 
                onConfirm={() => handleDelete(currentItem?.id)} 
                onClose={closeModal}
                loading={loading}
                title="Supprimer la subvention"
                message={`Êtes-vous sûr de vouloir supprimer cette subvention de type "${currentItem?.type_aide}" ?`}
              />
            ) : (
              <SubventionForm
                item={currentItem}
                beneficiaires={beneficiaires}
                user={user}
                onSubmit={modalType === 'create' ? handleCreate : handleEdit}
                onClose={closeModal}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default SubventionsSection;