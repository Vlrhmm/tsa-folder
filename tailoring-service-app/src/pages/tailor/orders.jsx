import React, { useState } from "react";
import { CheckCircle, Clock, Package, Send } from "lucide-react";
import StatCard from '../../partials/cards/StatCard';
import StatusBadge from '../../partials/ui/StatusBadge';

const Orders = () => {
  const [orders, setOrders] = useState([
    {
      id: 1,
      customer: "Ama Serwaa",
      item: "Kente Dress",
      status: "Pending",
      date: "2025-08-28",
    },
    {
      id: 2,
      customer: "Fuad Muhammed",
      item: "3-Piece Suit",
      status: "In Progress",
      date: "2025-08-25",
    },
    {
      id: 3,
      customer: "Efua Owusu",
      item: "Ankara Skirt",
      status: "Completed",
      date: "2025-08-20",
    },
  ]);

  const updateStatus = (id, newStatus) => {
    setOrders(
      orders.map((order) =>
        order.id === id ? { ...order, status: newStatus } : order
      )
    );
  };

  return (
    <div className="p-6">
      {/* <h1 className="text-2xl font-bold mb-6">Tailor Orders</h1> */}

      <div className="grid md:grid-cols-2 gap-6">
        {orders.map((order) => (
          <div
            key={order.id}
            className="bg-white shadow-lg rounded-2xl p-4 border border-gray-200"
          >
            <h2 className="text-lg font-semibold mb-2">{order.customer}</h2>
            <p className="text-gray-600 mb-1">Item: {order.item}</p>
            <p className="text-gray-600 mb-1">Date: {order.date}</p>

            <div className="flex items-center gap-2 mt-2">
              {order.status === "Pending" && <Clock className="text-yellow-500" />}
              {order.status === "In Progress" && <Send className="text-blue-500" />}
              {order.status === "Completed" && (
                <CheckCircle className="text-green-500" />
              )}
              {order.status === "Delivered" && (
                <Package className="text-purple-500" />
              )}
              <span className="font-medium">{order.status}</span>
            </div>

            <div className="mt-4 flex gap-2">
              {order.status !== "In Progress" && (
                <button
                  onClick={() => updateStatus(order.id, "In Progress")}
                  className="bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600"
                >
                  Start
                </button>
              )}
              {order.status !== "Completed" && (
                <button
                  onClick={() => updateStatus(order.id, "Completed")}
                  className="bg-green-500 text-white px-3 py-1 rounded-lg hover:bg-green-600"
                >
                  Complete
                </button>
              )}
              {order.status !== "Delivered" && (
                <button
                  onClick={() => updateStatus(order.id, "Delivered")}
                  className="bg-purple-500 text-white px-3 py-1 rounded-lg hover:bg-purple-600"
                >
                  Deliver
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders;
