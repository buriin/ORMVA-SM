import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Search, MapPin, Phone } from 'lucide-react';
import DataTable from '../DataTable';
import CooperativeMembreForm from '../forms/CooperativeMembreForm';
import DeleteConfirmation from '../DeleteConfirmation';
import { cooperativeMembresService } from '../../../services/api';

const CooperativeMembresSection = ({ cooperative }) => {
  const [membres, setMembres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedMembre, setSelectedMembre] = useState(null);
  const [stats, setStats] = useState({
    total: 0
  });

  useEffect(() => {
    if (cooperative?.id) {
      fetchMembres();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cooperative?.id]);

  const fetchMembres = async () => {
    if (!cooperative?.id) return;

    try {
      setLoading(true);
      const result = await cooperativeMembresService.getMembres(cooperative.id);
      
      if (result.success) {
        setMembres(result.data);
        
        // Calculer les statistiques
        const newStats = {
          total: result.data.length
        };
        setStats(newStats);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des membres:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (membre) => {
    setSelectedMembre(membre);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async (membreId) => {
    if (!selectedMembre) return;

    try {
      const result = await cooperativeMembresService.retirerMembre(cooperative.id, selectedMembre.id);
      if (result.success) {
        await fetchMembres();
        setSelectedMembre(null);
      } else {
        alert('Erreur lors de la suppression: ' + result.message);
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      alert('Erreur lors de la suppression du membre');
    }
  };

  const handleCloseDeleteModal = () => {
    setShowDeleteModal(false);
    setSelectedMembre(null);
  };

  const handleFormSuccess = () => {
    fetchMembres();
    setShowAddModal(false);
  };

  // Filtrer les membres
  const filteredMembres = membres.filter(membre => {
    const matchesSearch = !searchTerm || 
      membre.nom_complet.toLowerCase().includes(searchTerm.toLowerCase()) ||
      membre.cin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      membre.telephone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      membre.commune?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      membre.province?.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesSearch;
  });

  const columns = [
    {
      header: 'Membre',
      cell: (item) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
            <Users className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <div className="font-semibold text-gray-900">
              {item.nom_complet}
            </div>
            <div className="text-sm text-gray-500 flex items-center gap-1">
              <span>CIN: {item.cin}</span>
            </div>
          </div>
        </div>
      ),
      minWidth: '250px'
    },
    {
      header: 'Contact',
      cell: (item) => (
        <div className="space-y-1">
          {item.telephone && (
            <div className="text-sm text-gray-900 flex items-center gap-2">
              <Phone className="w-4 h-4 text-gray-400" />
              {item.telephone}
            </div>
          )}
        </div>
      ),
      minWidth: '160px'
    },
    {
      header: 'Localisation',
      cell: (item) => (
        <div className="space-y-1">
          <div className="text-sm text-gray-900 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-gray-400" />
            {item.commune}
          </div>
          <div className="text-xs text-gray-500 ml-6">
            {item.province}
          </div>
        </div>
      ),
      minWidth: '180px'
    }
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des membres...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 rounded-xl shadow-sm border border-blue-200">
          <div className="flex items-center">
            <div className="p-3 bg-blue-600 rounded-xl shadow-lg">
              <Users className="h-7 w-7 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-semibold text-blue-700">Total des membres</p>
              <p className="text-3xl font-bold text-blue-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-50 to-green-100 p-6 rounded-xl shadow-sm border border-green-200">
          <div className="flex items-center">
            <div className="p-3 bg-green-600 rounded-xl shadow-lg">
              <UserPlus className="h-7 w-7 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-semibold text-green-700">Membres actifs</p>
              <p className="text-3xl font-bold text-green-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-6 rounded-xl shadow-sm border border-purple-200">
          <div className="flex items-center">
            <div className="p-3 bg-purple-600 rounded-xl shadow-lg">
              <MapPin className="h-7 w-7 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-semibold text-purple-700">Communes représentées</p>
              <p className="text-3xl font-bold text-purple-900">
                {new Set(membres.map(m => m.commune)).size}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            {/* Recherche */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Rechercher un membre..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50 focus:bg-white"
              />
            </div>
            
            {/* Résultats de recherche */}
            {searchTerm && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span className="font-medium">{filteredMembres.length}</span>
                <span>résultat{filteredMembres.length > 1 ? 's' : ''} trouvé{filteredMembres.length > 1 ? 's' : ''}</span>
              </div>
            )}
          </div>

          {/* Bouton d'ajout */}
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-3 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl font-medium"
          >
            <UserPlus className="w-5 h-5" />
            Ajouter un membre
          </button>
        </div>
      </div>

      {/* Table des membres */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            Liste des membres
            {filteredMembres.length > 0 && (
              <span className="text-sm font-normal text-gray-500">
                ({filteredMembres.length} membre{filteredMembres.length > 1 ? 's' : ''})
              </span>
            )}
          </h3>
        </div>

        <DataTable
          columns={columns}
          data={filteredMembres}
          searchTerm={searchTerm}
          onDelete={handleDelete}
          hideDefaultActions={false}
          itemsPerPage={10}
          showPagination={true}
          customActions={(item) => (
            <button
              onClick={() => handleDelete(item)}
              className="text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition-colors"
              title="Retirer de la coopérative"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
          emptyMessage={
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm ? 'Aucun membre trouvé' : 'Aucun membre dans cette coopérative'}
              </h3>
              <p className="text-gray-500 mb-6">
                {searchTerm 
                  ? 'Essayez de modifier votre recherche' 
                  : 'Commencez par ajouter votre premier membre'
                }
              </p>
              {!searchTerm && (
                <button
                  onClick={() => setShowAddModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  Ajouter un membre
                </button>
              )}
            </div>
          }
        />
      </div>

      {/* Modal d'ajout */}
      {showAddModal && (
        <CooperativeMembreForm
          cooperative={cooperative}
          mode="add"
          onClose={() => setShowAddModal(false)}
          onSuccess={handleFormSuccess}
        />
      )}

      {/* Modal de suppression */}
      {showDeleteModal && selectedMembre && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
            <DeleteConfirmation
              item={{
                id: selectedMembre.id,
                title: selectedMembre.nom_complet,
                description: `Retirer ${selectedMembre.nom_complet} de la coopérative ${cooperative.nom}`
              }}
              onConfirm={handleConfirmDelete}
              onClose={handleCloseDeleteModal}
              confirmText="Retirer le membre"
              variant="warning"
              customMessage={
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Retirer le membre
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Êtes-vous sûr de vouloir retirer <span className="font-semibold">{selectedMembre.nom_complet}</span> de la coopérative ?
                  </p>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-left">
                    <p className="text-sm text-yellow-800">
                      <strong>Information :</strong> Cette action retirera définitivement ce membre de la coopérative. Les données du membre seront conservées mais il ne fera plus partie de cette coopérative.
                    </p>
                  </div>
                </div>
              }
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CooperativeMembresSection;