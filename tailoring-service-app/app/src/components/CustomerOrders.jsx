import { Scissors } from 'lucide-react';

const CustomerOrders = () => {
  const customerOrders = [
    {
      id: 1,
      tailor: "John's Custom Tailoring",
      item: "Business Suit",
      status: "In Progress",
      orderDate: "2025-08-10",
      dueDate: "2025-08-30",
      price: 750
    },
    {
      id: 2,
      tailor: "Maria's Fashion Studio",
      item: "Evening Dress",
      status: "Completed",
      orderDate: "2025-07-15",
      dueDate: "2025-08-01",
      price: 450
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
          New Order Request
        </button>
      </div>

      <div className="space-y-4">
        {customerOrders.map((order) => (
          <div key={order.id} className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="h-16 w-16 bg-gray-200 rounded-md flex items-center justify-center">
                  <Scissors className="h-6 w-6 text-gray-400" />
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{order.item}</h3>
                  <p className="text-sm text-gray-600">{order.tailor}</p>
                  <p className="text-sm text-gray-500">Ordered: {order.orderDate}</p>
                </div>
              </div>
              
              <div className="text-right">
                <div className="flex items-center space-x-4">
                  <div>
                    <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                      order.status === 'Completed' ? 'bg-green-100 text-green-800' :
                      order.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {order.status}
                    </span>
                    <p className="text-sm text-gray-600 mt-1">Due: {order.dueDate}</p>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-900">${order.price}</p>
                    <div className="flex space-x-2 mt-2">
                      <button className="text-blue-600 hover:text-blue-800 text-sm">
                        View Details
                      </button>
                      {order.status !== 'Completed' && (
                        <button className="text-gray-600 hover:text-gray-800 text-sm">
                          Message Tailor
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CustomerOrders;