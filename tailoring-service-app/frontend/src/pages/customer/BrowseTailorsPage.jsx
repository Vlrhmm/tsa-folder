import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Filter, ChevronLeft, ChevronRight, X } from 'lucide-react';
import TailorCard from '../../partials/cards/TailorCard';
import SearchBar from '../../partials/ui/SearchBar';
import Button from '../../partials/ui/Button';
import Select from '../../partials/ui/Select';
import Input from '../../partials/ui/Input';
import LoadingSpinner from '../../partials/ui/LoadingSpinner';
import { tailorService } from '../../services/api';

const BrowseTailorsPage = ({ setSelectedTailor }) => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // State for tailors data
  const [tailors, setTailors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter and sort state (initialize from URL params)
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [specialty, setSpecialty] = useState(searchParams.get('specialty') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'rating_desc');
  const [showFilters, setShowFilters] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page') || '1', 10));
  const [totalPages, setTotalPages] = useState(1);
  const [totalTailors, setTotalTailors] = useState(0);

  // Debounced search handler
  const [searchDebounceTimer, setSearchDebounceTimer] = useState(null);

  // Fetch tailors from API
  const fetchTailors = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const filters = {
        page: currentPage,
        search: searchTerm || undefined,
        min_rating: minRating || undefined,
        location: location || undefined,
        specialty: specialty || undefined,
        sort_by: sortBy || undefined,
      };

      // Remove undefined values
      Object.keys(filters).forEach(key => {
        if (filters[key] === undefined) delete filters[key];
      });

      const response = await tailorService.getTailors(filters);

      // Handle paginated response
      if (response.data) {
        setTailors(response.data);
        setCurrentPage(response.current_page || 1);
        setTotalPages(response.last_page || 1);
        setTotalTailors(response.total || 0);
      } else {
        // Handle non-paginated response (array)
        setTailors(Array.isArray(response) ? response : []);
        setTotalPages(1);
        setTotalTailors(Array.isArray(response) ? response.length : 0);
      }
    } catch (err) {
      console.error('Error fetching tailors:', err);
      setError(err.message || 'Failed to load tailors. Please try again.');
      setTailors([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, minRating, location, specialty, sortBy]);

  // Update URL params when filters change
  useEffect(() => {
    const params = {};
    if (searchTerm) params.search = searchTerm;
    if (minRating) params.minRating = minRating;
    if (location) params.location = location;
    if (specialty) params.specialty = specialty;
    if (sortBy && sortBy !== 'rating_desc') params.sortBy = sortBy;
    if (currentPage > 1) params.page = currentPage.toString();

    setSearchParams(params, { replace: true });
  }, [searchTerm, minRating, location, specialty, sortBy, currentPage, setSearchParams]);

  // Fetch tailors when filters change
  useEffect(() => {
    fetchTailors();
  }, [fetchTailors]);

  // Handle search input with debouncing
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);

    // Clear existing timer
    if (searchDebounceTimer) {
      clearTimeout(searchDebounceTimer);
    }

    // Set new timer (300ms delay)
    const timer = setTimeout(() => {
      setCurrentPage(1); // Reset to first page on new search
    }, 300);

    setSearchDebounceTimer(timer);
  };

  // Handle filter changes
  const handleMinRatingChange = (e) => {
    setMinRating(e.target.value);
    setCurrentPage(1);
  };

  const handleLocationChange = (e) => {
    setLocation(e.target.value);
    setCurrentPage(1);
  };

  const handleSpecialtyChange = (e) => {
    setSpecialty(e.target.value);
    setCurrentPage(1);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setMinRating('');
    setLocation('');
    setSpecialty('');
    setSortBy('rating_desc');
    setCurrentPage(1);
  };

  const handleViewTailorProfile = (tailor) => {
    navigate(`/tailor/${tailor.id}`);
  };

  const handleViewDesigns = (tailor) => {
    navigate(`/tailor/${tailor.id}`);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Check if any filters are active
  const hasActiveFilters = searchTerm || minRating || location || specialty;

  return (
    <div className="space-y-6">
      {/* Header with Search and Filter Toggle */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Find a Tailor</h1>
          <p className="text-sm text-gray-600 mt-1">
            {totalTailors} {totalTailors === 1 ? 'tailor' : 'tailors'} found
          </p>
        </div>
        <div className="flex items-center space-x-4 w-full sm:w-auto">
          <SearchBar
            placeholder="Search by name or location..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full sm:w-64"
          />
          <Button
            variant={showFilters ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-gray-900">Filters & Sort</h3>
            {hasActiveFilters && (
              <Button
                variant="secondary"
                size="sm"
                onClick={clearFilters}
              >
                <X className="h-4 w-4 mr-1" />
                Clear All
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Minimum Rating Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Minimum Rating
              </label>
              <Select
                value={minRating}
                onChange={handleMinRatingChange}
              >
                <option value="">All Ratings</option>
                <option value="4.5">4.5+ Stars</option>
                <option value="4.0">4.0+ Stars</option>
                <option value="3.5">3.5+ Stars</option>
                <option value="3.0">3.0+ Stars</option>
              </Select>
            </div>

            {/* Location Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location
              </label>
              <Input
                type="text"
                placeholder="Enter city or area"
                value={location}
                onChange={handleLocationChange}
              />
            </div>

            {/* Specialty Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Specialty
              </label>
              <Select
                value={specialty}
                onChange={handleSpecialtyChange}
              >
                <option value="">All Specialties</option>
                <option value="wedding">Wedding Dresses</option>
                <option value="formal">Formal Wear</option>
                <option value="casual">Casual Wear</option>
                <option value="traditional">Traditional Attire</option>
                <option value="alterations">Alterations</option>
                <option value="custom">Custom Design</option>
              </Select>
            </div>

            {/* Sort By */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sort By
              </label>
              <Select
                value={sortBy}
                onChange={handleSortChange}
              >
                <option value="rating_desc">Rating (High to Low)</option>
                <option value="rating_asc">Rating (Low to High)</option>
                <option value="reviews_desc">Most Reviews</option>
                <option value="reviews_asc">Least Reviews</option>
                <option value="name_asc">Name (A-Z)</option>
                <option value="name_desc">Name (Z-A)</option>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </Select>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner />
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
          <p className="text-red-800">{error}</p>
          <Button
            variant="secondary"
            size="sm"
            onClick={fetchTailors}
            className="mt-3"
          >
            Try Again
          </Button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && tailors.length === 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <Filter className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No tailors found</h3>
          <p className="text-gray-600 mb-4">
            {hasActiveFilters
              ? 'Try adjusting your filters or search criteria.'
              : 'No tailors are available at the moment.'}
          </p>
          {hasActiveFilters && (
            <Button variant="secondary" size="sm" onClick={clearFilters}>
              Clear Filters
            </Button>
          )}
        </div>
      )}

      {/* Tailors Grid */}
      {!loading && !error && tailors.length > 0 && (
        <>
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-600">
                Page {currentPage} of {totalPages} ({totalTailors} total {totalTailors === 1 ? 'tailor' : 'tailors'})
              </p>

              <div className="flex items-center space-x-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                {/* Page Numbers */}
                <div className="flex items-center space-x-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNumber;
                    if (totalPages <= 5) {
                      pageNumber = i + 1;
                    } else if (currentPage <= 3) {
                      pageNumber = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNumber = totalPages - 4 + i;
                    } else {
                      pageNumber = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNumber}
                        onClick={() => handlePageChange(pageNumber)}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                          currentPage === pageNumber
                            ? 'bg-blue-600 text-white'
                            : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                        }`}
                      >
                        {pageNumber}
                      </button>
                    );
                  })}
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default BrowseTailorsPage;