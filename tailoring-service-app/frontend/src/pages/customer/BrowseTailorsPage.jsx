import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Filter } from 'lucide-react';
import TailorCard from '../../partials/cards/TailorCard';
import SearchBar from '../../partials/ui/SearchBar';
import Button from '../../partials/ui/Button';

const BrowseTailorsPage = ({ tailors, setSelectedTailor }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const handleViewTailorProfile = (tailor) => {
    navigate(`/tailor/${tailor.id}`);
  };

  const handleViewDesigns = (tailor) => {
    // For now, navigate to profile page
    navigate(`/tailor/${tailor.id}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Find a Tailor</h1>
        <div className="flex items-center space-x-4">
          <SearchBar
            placeholder="Search tailors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-64"
          />
          <Button variant="secondary" size="sm">
            <Filter className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {tailors.map((tailor) => (
          <TailorCard
            key={tailor.id}
            tailor={tailor}
            onContact={setSelectedTailor}
            onViewDesigns={handleViewDesigns}
            onClick={() => handleViewTailorProfile(tailor)}
          />
        ))}
      </div>
    </div>
  );
};

export default BrowseTailorsPage;