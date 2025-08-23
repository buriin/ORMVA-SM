import React, { useState, useMemo } from 'react';
import { 
  Edit, 
  Trash2, 
  Search, 
  ChevronLeft, 
  ChevronRight,
  Eye,
  Download,
  Filter,
  SortAsc,
  SortDesc,
  Database,
  FileText
} from 'lucide-react';

const DataTable = ({ 
  columns, 
  data, 
  onEdit, 
  onDelete, 
  searchTerm, 
  onSearchChange,
  itemsPerPage = 10,
  showPagination = true,
  customActions = null,
  hideDefaultActions = false,
  title = "Données",
  subtitle = null,
  onExport = null,
  onView = null,
  showExport = false,
  theme = "green" // nouveau: thème de couleur
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');
  const [showFilters, setShowFilters] = useState(false);

  // Définir les couleurs du thème
  const getThemeColors = (theme) => {
    const themes = {
      green: {
        primary: 'bg-gradient-to-r from-green-600 to-emerald-600',
        primaryHover: 'hover:from-green-700 hover:to-emerald-700',
        light: 'bg-green-50',
        border: 'border-green-200',
        text: 'text-green-700',
        button: 'bg-green-600 hover:bg-green-700',
        accent: 'bg-green-100 text-green-800'
      },
      blue: {
        primary: 'bg-gradient-to-r from-blue-600 to-blue-700',
        primaryHover: 'hover:from-blue-700 hover:to-blue-800',
        light: 'bg-blue-50',
        border: 'border-blue-200',
        text: 'text-blue-700',
        button: 'bg-blue-600 hover:bg-blue-700',
        accent: 'bg-blue-100 text-blue-800'
      }
    };
    return themes[theme] || themes.green;
  };

  const themeColors = getThemeColors(theme);

  // Vérifier que data est un tableau
  const safeData = useMemo(() => {
    if (Array.isArray(data)) return data;
    if (data?.data && Array.isArray(data.data)) return data.data;
    return [];
  }, [data]);

  // Fonction de tri
  const sortData = (data, column, direction) => {
    if (!column) return data;
    
    return [...data].sort((a, b) => {
      let aValue = a[column];
      let bValue = b[column];
      
      // Gestion des différents types de données
      if (typeof aValue === 'string') aValue = aValue.toLowerCase();
      if (typeof bValue === 'string') bValue = bValue.toLowerCase();
      
      if (aValue < bValue) return direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return direction === 'asc' ? 1 : -1;
      return 0;
    });
  };

  // Filtrer et trier les données
  const processedData = useMemo(() => {
    let result = safeData;
    
    // Filtrage par recherche
    if (searchTerm) {
      result = result.filter(item =>
        columns.some(column => {
          let value = '';
          
          if (column.cell && typeof column.cell === 'function') {
            try {
              const cellContent = column.cell(item);
              if (React.isValidElement(cellContent)) {
                value = extractTextFromElement(cellContent);
              } else {
                value = typeof cellContent === 'string' ? cellContent : String(cellContent || '');
              }
            } catch (e) {
              value = '';
            }
          } else if (column.accessor) {
            value = String(item[column.accessor] || '');
          }
          
          return value.toLowerCase().includes(searchTerm.toLowerCase());
        })
      );
    }
    
    // Tri
    if (sortColumn) {
      result = sortData(result, sortColumn, sortDirection);
    }
    
    return result;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeData, searchTerm, columns, sortColumn, sortDirection]);

  // Fonction utilitaire pour extraire le texte des éléments React
  const extractTextFromElement = (element) => {
    if (typeof element === 'string') return element;
    if (typeof element === 'number') return String(element);
    if (!element) return '';
    
    if (React.isValidElement(element)) {
      if (typeof element.props.children === 'string') {
        return element.props.children;
      }
      if (Array.isArray(element.props.children)) {
        return element.props.children
          .map(child => extractTextFromElement(child))
          .join(' ');
      }
      if (React.isValidElement(element.props.children)) {
        return extractTextFromElement(element.props.children);
      }
    }
    
    return '';
  };

  // Gestion du tri
  const handleSort = (columnAccessor) => {
    if (sortColumn === columnAccessor) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnAccessor);
      setSortDirection('asc');
    }
  };

  // Pagination
  const totalPages = Math.ceil(processedData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = showPagination ? processedData.slice(startIndex, endIndex) : processedData;

  // Reset de la page quand on change de recherche
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handlePageChange = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  // Générer les numéros de pages à afficher
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage < maxVisiblePages - 1) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  };

  // Vérifier s'il faut afficher la colonne d'actions
  const hasActions = () => {
    return (onEdit || onDelete || onView || customActions) && !hideDefaultActions;
  };

  // Filtrer les colonnes pour éviter la duplication d'actions
  const processedColumns = useMemo(() => {
    return columns.filter(col => 
      !(col.header === 'Actions' && typeof col.cell === 'function')
    );
  }, [columns]);

  if (safeData.length === 0) {
    return (
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
        {/* En-tête avec titre */}
        <div className={`${themeColors.primary} px-6 py-4`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Database className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">{title}</h2>
                {subtitle && <p className="text-white/80 text-sm">{subtitle}</p>}
              </div>
            </div>
          </div>
        </div>

        <div className="p-12 text-center">
          <div className="text-gray-300 mb-6">
            <Database className="h-16 w-16 mx-auto" />
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-3">Aucune donnée disponible</h3>
          <p className="text-gray-500 mb-6">Aucun élément n'a été trouvé dans cette section.</p>
          <div className="flex justify-center">
            <button className={`${themeColors.button} text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl`}>
              Ajouter des données
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
      {/* En-tête professionnel avec titre et actions */}
      <div className={`${themeColors.primary} px-6 py-4`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <FileText className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{title}</h2>
              {subtitle && <p className="text-white/80 text-sm">{subtitle}</p>}
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2 text-white">
              <span className="text-sm font-medium">
                {processedData.length} élément{processedData.length > 1 ? 's' : ''}
              </span>
            </div>
            
            {showExport && onExport && (
              <button
                onClick={onExport}
                className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg font-medium transition-all duration-300 flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Export
              </button>
            )}
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg font-medium transition-all duration-300 flex items-center gap-2 ${
                showFilters ? 'bg-white/30' : ''
              }`}
            >
              <Filter className="h-4 w-4" />
              Filtres
            </button>
          </div>
        </div>
      </div>

      {/* Barre de filtres (optionnelle) */}
      {showFilters && (
        <div className="bg-gray-50 border-b border-gray-200 px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="text-sm font-medium text-gray-700">Filtres actifs:</div>
            {searchTerm && (
              <div className={`${themeColors.accent} px-3 py-1 rounded-full text-xs font-medium flex items-center gap-2`}>
                Recherche: "{searchTerm}"
                <button 
                  onClick={() => onSearchChange && onSearchChange('')}
                  className="hover:bg-black/10 rounded-full p-0.5"
                >
                  ×
                </button>
              </div>
            )}
            {sortColumn && (
              <div className={`${themeColors.accent} px-3 py-1 rounded-full text-xs font-medium flex items-center gap-2`}>
                Tri: {sortColumn} ({sortDirection === 'asc' ? 'croissant' : 'décroissant'})
                <button 
                  onClick={() => {setSortColumn(null); setSortDirection('asc');}}
                  className="hover:bg-black/10 rounded-full p-0.5"
                >
                  ×
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Table avec design moderne */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
            <tr>
              {processedColumns.map((column, index) => (
                <th
                  key={index}
                  className={`px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors ${
                    column.width ? column.width : ''
                  }`}
                  style={column.minWidth ? { minWidth: column.minWidth } : {}}
                  onClick={() => column.accessor && handleSort(column.accessor)}
                >
                  <div className="flex items-center gap-2">
                    {column.header}
                    {column.accessor && (
                      <div className="flex flex-col">
                        <SortAsc className={`h-3 w-3 ${
                          sortColumn === column.accessor && sortDirection === 'asc' 
                            ? themeColors.text 
                            : 'text-gray-300'
                        }`} />
                        <SortDesc className={`h-3 w-3 -mt-1 ${
                          sortColumn === column.accessor && sortDirection === 'desc' 
                            ? themeColors.text 
                            : 'text-gray-300'
                        }`} />
                      </div>
                    )}
                  </div>
                </th>
              ))}
              {hasActions() && (
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-600 uppercase tracking-wider w-40">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {currentData.length === 0 ? (
              <tr>
                <td
                  colSpan={processedColumns.length + (hasActions() ? 1 : 0)}
                  className="px-6 py-12 text-center text-gray-500"
                >
                  {searchTerm ? (
                    <div className="space-y-3">
                      <Search className="h-10 w-10 mx-auto text-gray-300" />
                      <div>
                        <p className="font-medium text-gray-700">Aucun résultat trouvé</p>
                        <p className="text-sm">pour "<strong className="text-gray-900">{searchTerm}</strong>"</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <Database className="h-10 w-10 mx-auto text-gray-300" />
                      <p className="font-medium text-gray-700">Aucune donnée disponible</p>
                    </div>
                  )}
                </td>
              </tr>
            ) : (
              currentData.map((item, rowIndex) => (
                <tr 
                  key={item.id || rowIndex} 
                  className="hover:bg-gradient-to-r hover:from-green-50 hover:to-emerald-50 transition-all duration-200 group"
                >
                  {processedColumns.map((column, colIndex) => (
                    <td 
                      key={colIndex} 
                      className={`px-6 py-4 text-sm ${
                        column.cellClass || 'text-gray-900'
                      } ${
                        column.nowrap !== false ? 'whitespace-nowrap' : ''
                      }`}
                    >
                      {column.cell 
                        ? column.cell(item, rowIndex)
                        : column.accessor 
                        ? (item[column.accessor] !== null && item[column.accessor] !== undefined 
                           ? item[column.accessor] 
                           : <span className="text-gray-400">-</span>)
                        : <span className="text-gray-400">-</span>
                      }
                    </td>
                  ))}
                  {hasActions() && (
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        {customActions && typeof customActions === 'function' ? (
                          customActions(item, rowIndex)
                        ) : (
                          <>
                            {onView && (
                              <button
                                onClick={() => onView(item)}
                                className="text-gray-600 hover:text-blue-600 p-2 rounded-xl hover:bg-blue-50 transition-all duration-200 shadow-sm hover:shadow-md"
                                title="Voir"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                            )}
                            {onEdit && (
                              <button
                                onClick={() => onEdit(item)}
                                className="text-gray-600 hover:text-green-600 p-2 rounded-xl hover:bg-green-50 transition-all duration-200 shadow-sm hover:shadow-md"
                                title="Modifier"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                            )}
                            {onDelete && (
                              <button
                                onClick={() => onDelete(item)}
                                className="text-gray-600 hover:text-red-600 p-2 rounded-xl hover:bg-red-50 transition-all duration-200 shadow-sm hover:shadow-md"
                                title="Supprimer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer moderne avec informations et pagination */}
      {processedData.length > 0 && (
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-t border-gray-200">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Informations sur les données */}
            <div className="text-sm text-gray-600 font-medium">
              {showPagination ? (
                <>
                  Affichage de <span className={`font-bold ${themeColors.text}`}>{startIndex + 1}</span> à{' '}
                  <span className={`font-bold ${themeColors.text}`}>{Math.min(endIndex, processedData.length)}</span> sur{' '}
                  <span className={`font-bold ${themeColors.text}`}>{processedData.length}</span> élément{processedData.length > 1 ? 's' : ''}
                  {searchTerm && safeData.length !== processedData.length && (
                    <span className="text-gray-500"> (filtré{processedData.length > 1 ? 's' : ''} sur {safeData.length} total)</span>
                  )}
                </>
              ) : (
                <>
                  <span className={`font-bold ${themeColors.text}`}>{processedData.length}</span> élément{processedData.length > 1 ? 's' : ''}
                  {searchTerm && safeData.length !== processedData.length && (
                    <span className="text-gray-500"> sur <span className={`font-bold ${themeColors.text}`}>{safeData.length}</span> total</span>
                  )}
                </>
              )}
            </div>

            {/* Pagination moderne */}
            {showPagination && totalPages > 1 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded-xl border border-gray-300 hover:bg-white hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  title="Page précédente"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                {/* Première page si pas visible */}
                {getPageNumbers()[0] > 1 && (
                  <>
                    <button
                      onClick={() => handlePageChange(1)}
                      className="px-4 py-2 rounded-xl border border-gray-300 hover:bg-white hover:shadow-md text-sm font-medium transition-all duration-200"
                    >
                      1
                    </button>
                    {getPageNumbers()[0] > 2 && (
                      <span className="px-2 text-gray-400 font-bold">...</span>
                    )}
                  </>
                )}

                {/* Pages visibles */}
                {getPageNumbers().map(page => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`px-4 py-2 rounded-xl border text-sm font-bold transition-all duration-200 ${
                      currentPage === page
                        ? `${themeColors.primary} text-white border-transparent shadow-lg`
                        : 'border-gray-300 hover:bg-white hover:shadow-md'
                    }`}
                  >
                    {page}
                  </button>
                ))}

                {/* Dernière page si pas visible */}
                {getPageNumbers()[getPageNumbers().length - 1] < totalPages && (
                  <>
                    {getPageNumbers()[getPageNumbers().length - 1] < totalPages - 1 && (
                      <span className="px-2 text-gray-400 font-bold">...</span>
                    )}
                    <button
                      onClick={() => handlePageChange(totalPages)}
                      className="px-4 py-2 rounded-xl border border-gray-300 hover:bg-white hover:shadow-md text-sm font-medium transition-all duration-200"
                    >
                      {totalPages}
                    </button>
                  </>
                )}

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-xl border border-gray-300 hover:bg-white hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  title="Page suivante"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;