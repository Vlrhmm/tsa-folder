import { Search, Filter, Scissors, Star, MapPin } from 'lucide-react';

const BrowseTailors = ({ tailors, setSelectedTailor }) => (
  <div className="space-y-6">
    <div className="flex justify-between items-center">
      <h1 className="text-2xl font-bold text-gray-900">Find a Tailor</h1>
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Search className="h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search tailors..."
            className="px-3 py-2 border border-gray-300 bg-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button className="p-2 border border-gray-300 rounded-md hover:bg-gray-50">
          <Filter className="h-5 w-5" />
        </button>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {tailors.map((tailor) => (
        <div key={tailor.id} className="bg-white rounded-lg shadow-sm  overflow-hidden hover:shadow-md transition-shadow">
          <div className="h-48 bg-gray-200 relative flex items-center justify-center">
            <Scissors className="h-12 w-12 text-gray-400" />
          </div>
          
          <div className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-gray-900">{tailor.name}</h3>
              <span className="text-sm text-gray-600">{tailor.price}</span>
            </div>
            
            <div className="flex items-center mb-2">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`h-4 w-4 ${i < Math.floor(tailor.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                  />
                ))}
              </div>
              <span className="ml-2 text-sm text-gray-600">
                {tailor.rating} ({tailor.reviews} reviews)
              </span>
            </div>
            
            <div className="flex items-center text-sm text-gray-600 mb-3">
              <MapPin className="h-4 w-4 mr-1" />
              {tailor.location}
            </div>
            
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Specialties:</p>
              <div className="flex flex-wrap gap-1">
                {tailor.specialties.map((specialty, index) => (
                  <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                    {specialty}
                  </span>
                ))}
              </div>
            </div>
            
            <div className="flex space-x-2">
              <button 
                onClick={() => setSelectedTailor(tailor)}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700"
              >
                Contact
              </button>
              <button className="px-4 py-2 border rounded-md text-sm hover:bg-gray-50">
                View Profile
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default BrowseTailors;