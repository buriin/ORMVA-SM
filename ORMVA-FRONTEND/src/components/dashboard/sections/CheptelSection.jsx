import React, { useState, useEffect } from 'react';
import { animalService, eleveurService } from '../../../services/api';
import CRUDToolbar from '../CRUDToolbar';
import DataTable from '../DataTable';
import AnimalForm from '../forms/AnimalForm';
import DeleteConfirmation from '../DeleteConfirmation';

const CheptelSection = ({ data, user, fetchData }) => {
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [currentItem, setCurrentItem] = useState(null);
  const [eleveurs, setEleveurs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [animaux, setAnimaux] = useState([]); // Nouvel état pour stocker tous les animaux

  useEffect(() => {
    const loadEleveurs = async () => {
      try {
        setLoading(true);
        const response = await eleveurService.getAll();
        setEleveurs(Array.isArray(response?.data) ? response.data : []);
      } catch (error) {
        console.error('Erreur chargement éleveurs:', error);
      } finally {
        setLoading(false);
      }
    };
    loadEleveurs();
  }, [fetchData]);

  // Nouvel useEffect pour charger tous les animaux
  useEffect(() => {
    const loadAllAnimaux = async () => {
      try {
        setLoading(true);
        // OPTION 1: Utiliser le paramètre show_all
        const response = await animalService.getAll({ show_all: true });
        
        // OPTION 2: Utiliser un per_page très élevé
        // const response = await animalService.getAll({ per_page: 1000 });
        
        setAnimaux(Array.isArray(response?.data) ? response.data : []);
      } catch (error) {
        console.error('Erreur chargement animaux:', error);
        // Fallback sur les données passées en props
        setAnimaux(Array.isArray(data?.animaux) ? data.animaux : []);
      } finally {
        setLoading(false);
      }
    };
    loadAllAnimaux();
  }, [data, fetchData]);

  const columns = [
    { header: 'Espèce', accessor: 'espece' },
    { header: 'Race', accessor: 'race' },
    { header: 'Nombre', accessor: 'nombre' },
    { 
      header: 'Éleveur', 
      cell: (row) => eleveurs.find(e => e.id === row.eleveur_id)?.nom_complet || 'N/A'
    },
    { 
      header: 'Date Enreg.', 
      cell: (row) => row.date_enregistrement ? new Date(row.date_enregistrement).toLocaleDateString('fr-FR') : 'N/A'
    }
  ];

  const handleCreate = async (formData) => {
    try {
      await animalService.create(formData);
      await fetchData();
      // Recharger aussi notre liste locale
      const response = await animalService.getAll({ show_all: true });
      setAnimaux(Array.isArray(response?.data) ? response.data : []);
      setShowModal(false);
    } catch (error) {
      console.error('Erreur création animal:', error);
    }
  };

  const handleEdit = async (formData) => {
    try {
      await animalService.update(currentItem.id, formData);
      await fetchData();
      // Recharger aussi notre liste locale
      const response = await animalService.getAll({ show_all: true });
      setAnimaux(Array.isArray(response?.data) ? response.data : []);
      setShowModal(false);
    } catch (error) {
      console.error('Erreur modification animal:', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await animalService.delete(id);
      await fetchData();
      // Recharger aussi notre liste locale
      const response = await animalService.getAll({ show_all: true });
      setAnimaux(Array.isArray(response?.data) ? response.data : []);
      setShowModal(false);
    } catch (error) {
      console.error('Erreur suppression animal:', error);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Chargement en cours...</div>;
  }

  return (
    <>
      <CRUDToolbar 
        title={`Gestion du Cheptel`}
        onAdd={() => {
          setModalType('create');
          setCurrentItem(null);
          setShowModal(true);
        }}
      />
      
      <DataTable
        columns={columns}
        data={animaux} // Utiliser notre état local au lieu de data.animaux
        onEdit={(item) => {
          setModalType('edit');
          setCurrentItem(item);
          setShowModal(true);
        }}
        onDelete={(item) => {
          setModalType('delete');
          setCurrentItem(item);
          setShowModal(true);
        }}
      />

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {modalType === 'delete' ? (
              <DeleteConfirmation 
                item={currentItem} 
                onConfirm={handleDelete} 
                onClose={() => setShowModal(false)}
              />
            ) : (
              <AnimalForm
                item={currentItem}
                eleveurs={eleveurs}
                onSubmit={modalType === 'create' ? handleCreate : handleEdit}
                onClose={() => setShowModal(false)}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default CheptelSection;