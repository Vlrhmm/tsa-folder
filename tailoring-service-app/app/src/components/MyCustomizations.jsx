import { useState } from 'react';
import { Plus, Clock, CheckCircle, Edit3, Eye, Trash2 } from 'lucide-react';

const MyCustomizations = ({ customizations, onCreateNew, onEdit, onView, onDelete }) => {
  const [filter, setFilter] = useState('all');

  const filteredCustomizations = customizations.filter(custom => {
    if (filter === 'all') return true;
    return custom.status === filter;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'in_progress':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'draft':
        return <Edit3 className="h-4 w-4 text-gray-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'in_progress':
        return 'In Progress';
      case 'draft':
        return 'Draft';
      default:
        return 'Unknown';
    }
  };

  const getOutfitTypeIcon = (outfitType) => {
    const iconStyle = "w-8 h-8 p-1.5 rounded-lg bg-blue-50 text-blue-600";
    
    switch (outfitType) {
      case 'dress':
        return (
          <div className={iconStyle}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L8 6v16h8V6l-4-4z"/>
            </svg>
          </div>
        );
      case 'blouse':
        return (
          <div className={iconStyle}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 4h8v6l2 2v10H6V12l2-2V4z"/>
            </svg>
          </div>
        );
      case 'skirt':
        return (
          <div className={iconStyle}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 10h8v12H8z"/>
            </svg>
          </div>
        );
      case 'trousers':
        return (
          <div className={iconStyle}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 4h8v8l-2 8h-4l-2-8V4z"/>
            </svg>
          </div>
        );
      default:
        return (
          <div className={iconStyle}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L8 6v16h8V6l-4-4z"/>
            </svg>
          </div>
        );
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Customizations</h1>
          <p className="text-gray-600 mt-1">Design and manage your custom outfits</p>
        </div>
        <button
          onClick={onCreateNew}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Create New Design
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
        {[
          { key: 'all', label: 'All' },
          { key: 'draft', label: 'Drafts' },
          { key: 'in_progress', label: 'In Progress' },
          { key: 'completed', label: 'Completed' }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
              filter === tab.key
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Customizations Grid */}
      {filteredCustomizations.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-24 h-24 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <Plus className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No customizations found</h3>
          <p className="text-gray-600 mb-4">
            {filter === 'all' 
              ? "You haven't created any customizations yet." 
              : `No ${filter.replace('_', ' ')} customizations found.`
            }
          </p>
          <button
            onClick={onCreateNew}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200"
          >
            Create Your First Design
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCustomizations.map((customization) => (
            <div
              key={customization.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200"
            >
              {/* Card Header */}
              <div className="p-6 pb-4">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {getOutfitTypeIcon(customization.outfitType)}
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg">
                        {customization.name}
                      </h3>
                      <p className="text-sm text-gray-500 capitalize">
                        {customization.outfitType}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(customization.status)}
                    <span className="text-sm font-medium text-gray-700">
                      {getStatusLabel(customization.status)}
                    </span>
                  </div>
                </div>

                {/* Color Preview */}
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-sm text-gray-600">Color:</span>
                  <div 
                    className="w-6 h-6 rounded-full border-2 border-gray-200"
                    style={{ backgroundColor: customization.configuration.color }}
                  ></div>
                </div>

                {/* Dates */}
                <div className="text-sm text-gray-500 space-y-1">
                  <div>Created: {formatDate(customization.createdDate)}</div>
                  <div>Modified: {formatDate(customization.lastModified)}</div>
                </div>
              </div>

              {/* Card Actions */}
              <div className="border-t border-gray-100 px-6 py-4">
                <div className="flex gap-2">
                  <button
                    onClick={() => onView && onView(customization)}
                    className="flex-1 bg-gray-100 text-gray-700 px-3 py-2 rounded-md hover:bg-gray-200 transition-colors duration-200 flex items-center justify-center gap-2 text-sm"
                  >
                    <Eye className="h-4 w-4" />
                    View
                  </button>
                  <button
                    onClick={() => onEdit && onEdit(customization)}
                    className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center gap-2 text-sm"
                  >
                    <Edit3 className="h-4 w-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete && onDelete(customization.id)}
                    className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-md transition-colors duration-200 flex items-center justify-center"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCustomizations;