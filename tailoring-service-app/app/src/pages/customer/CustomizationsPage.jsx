import { useState } from 'react';
import { Plus } from 'lucide-react';
import CustomizationCard from '../../partials/cards/CustomizationCard';
import Button from '../../partials/ui/Button';

const CustomizationsPage = ({ customizations, onCreateNew, onEdit, onView, onDelete }) => {
  const [filter, setFilter] = useState('all');

  const filteredCustomizations = customizations.filter(custom => {
    if (filter === 'all') return true;
    return custom.status === filter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Customizations</h1>
          <p className="text-gray-600 mt-1">Design and manage your custom outfits</p>
        </div>
        <Button onClick={onCreateNew} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Create New Design
        </Button>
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
          <Button onClick={onCreateNew}>
            Create Your First Design
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCustomizations.map((customization) => (
            <CustomizationCard
              key={customization.id}
              customization={customization}
              onView={onView}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomizationsPage;