import React from 'react';
import { Search, Plus, Filter } from 'lucide-react';

const CRUDToolbar = ({ 
  title, 
  onAdd, 
  searchTerm = '', 
  onSearchChange,
  showSearch = true, 
  showFilter = false, 
  filters,
  onFilterChange 
}) => {
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-green-100 p-6 mb-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        
        <div className="flex flex-wrap items-center gap-3">
          {/* Barre de recherche */}
          {showSearch && onSearchChange && (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-10 pr-4 py-2 w-64 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
              />
              {searchTerm && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              )}
            </div>
          )}

          {/* Filtres */}
          {showFilter && filters && onFilterChange && (
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <select
                value={filters.espece || ''}
                onChange={(e) => onFilterChange({ ...filters, espece: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="">Toutes les espèces</option>
                <option value="Bovin">Bovin</option>
                <option value="Ovin">Ovin</option>
                <option value="Caprin">Caprin</option>
                <option value="Équin">Équin</option>
              </select>
            </div>
          )}
          
          {/* Bouton d'ajout */}
          {onAdd && (
            <button
              onClick={onAdd}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Ajouter</span>
            </button>
          )}
        </div>
      </div>

      {/* Indicateur de recherche active */}
      {searchTerm && (
        <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
          <Search className="h-4 w-4" />
          <span>Recherche active: "<strong>{searchTerm}</strong>"</span>
          <button
            onClick={() => onSearchChange('')}
            className="text-green-600 hover:text-green-700 underline"
          >
            Effacer
          </button>
        </div>
      )}
    </div>
  );
};

export default CRUDToolbar;