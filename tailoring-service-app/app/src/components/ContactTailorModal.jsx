import { X, Phone, Mail } from 'lucide-react';

const ContactTailorModal = ({ selectedTailor, setSelectedTailor }) => {
  if (!selectedTailor) return null;

  return (
    <div className="fixed inset-0 bg-white/20 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Contact {selectedTailor.name}</h2>
            <button 
              onClick={() => setSelectedTailor(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Service Type</label>
              <select className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option>Select service type</option>
                <option>Custom Suit</option>
                <option>Dress/Gown</option>
                <option>Alterations</option>
                <option>Other</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
              <textarea 
                rows={4}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Describe your requirements..."
              ></textarea>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Contact Method</label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input type="radio" name="contact" className="mr-2" />
                  <Phone className="h-4 w-4 mr-2" />
                  Phone: {selectedTailor.phone}
                </label>
                <label className="flex items-center">
                  <input type="radio" name="contact" className="mr-2" />
                  <Mail className="h-4 w-4 mr-2" />
                  Email
                </label>
              </div>
            </div>
            
            <div className="flex space-x-3 pt-4">
              <button 
                onClick={() => setSelectedTailor(null)}
                className="flex-1 px-4 py-2 border rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  alert('Contact request sent!');
                  setSelectedTailor(null);
                }}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactTailorModal;