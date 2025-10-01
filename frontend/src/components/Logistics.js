import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Truck, 
  Package, 
  MapPin, 
  Clock,
  CheckCircle,
  AlertCircle,
  Plus,
  Search,
  Plane,
  Ship
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Logistics = () => {
  const [activeTab, setActiveTab] = useState("delivery-orders");
  const [deliveryOrders, setDeliveryOrders] = useState([]);
  const [customerPOs, setCustomerPOs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDOModal, setShowDOModal] = useState(false);
  const [showShipModal, setShowShipModal] = useState(false);
  const [selectedDO, setSelectedDO] = useState(null);
  const [doForm, setDoForm] = useState({
    do_number: "", po_id: "", customer_name: "", 
    items: [], delivery_address: "", tracking_number: ""
  });
  const [shipForm, setShipForm] = useState({
    tracking_number: "", carrier: "", estimated_delivery: ""
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [deliveryRes, posRes] = await Promise.all([
        axios.get(`${API}/delivery-orders`),
        axios.get(`${API}/customer-pos`)
      ]);
      
      setDeliveryOrders(deliveryRes.data);
      setCustomerPOs(posRes.data.filter(po => po.status === 'completed'));
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDO = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/delivery-orders`, doForm);
      setShowDOModal(false);
      setDoForm({
        do_number: "", po_id: "", customer_name: "", 
        items: [], delivery_address: "", tracking_number: ""
      });
      fetchData();
    } catch (error) {
      console.error("Error creating delivery order:", error);
    }
  };

  const handleShipOrder = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API}/delivery-orders/${selectedDO.id}/ship?tracking_number=${shipForm.tracking_number}`);
      setShowShipModal(false);
      setShipForm({ tracking_number: "", carrier: "", estimated_delivery: "" });
      setSelectedDO(null);
      fetchData();
    } catch (error) {
      console.error("Error shipping order:", error);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { class: "status-pending", icon: Clock },
      shipped: { class: "status-shipped", icon: Truck },
      delivered: { class: "status-delivered", icon: CheckCircle },
      returned: { class: "status-cancelled", icon: AlertCircle }
    };
    
    const config = statusMap[status] || statusMap.pending;
    const Icon = config.icon;
    
    return (
      <div className="flex items-center space-x-1">
        <Icon className="w-4 h-4" />
        <span className={config.class}>{status}</span>
      </div>
    );
  };

  const generateDONumber = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `DO-${year}${month}-${random}`;
  };

  const generateTrackingNumber = () => {
    const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    return `TRK-${random}`;
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen" data-testid="logistics-container">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Logistics & Delivery</h1>
          <p className="text-gray-600 mt-1">Shipping management and delivery tracking</p>
        </div>
        <div className="flex space-x-3">
          <button className="btn-secondary">Print DO</button>
          <button 
            onClick={() => {
              setDoForm({...doForm, do_number: generateDONumber()});
              setShowDOModal(true);
            }}
            className="btn-primary flex items-center space-x-2"
            data-testid="create-do-btn"
          >
            <Plus className="w-4 h-4" />
            <span>Create Delivery Order</span>
          </button>
        </div>
      </div>

      {/* Delivery Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Pending Deliveries</p>
              <p className="text-2xl font-bold text-gray-900">
                {deliveryOrders.filter(d => d.status === 'pending').length}
              </p>
            </div>
            <Clock className="w-8 h-8 text-orange-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">In Transit</p>
              <p className="text-2xl font-bold text-gray-900">
                {deliveryOrders.filter(d => d.status === 'shipped').length}
              </p>
            </div>
            <Truck className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Delivered</p>
              <p className="text-2xl font-bold text-gray-900">
                {deliveryOrders.filter(d => d.status === 'delivered').length}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">On-Time Rate</p>
              <p className="text-2xl font-bold text-gray-900">94%</p>
            </div>
            <MapPin className="w-8 h-8 text-emerald-500" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("delivery-orders")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "delivery-orders" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="delivery-orders-tab"
          >
            <Truck className="w-4 h-4 inline mr-2" />
            Delivery Orders
          </button>
          <button
            onClick={() => setActiveTab("shipping-status")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "shipping-status" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="shipping-status-tab"
          >
            <MapPin className="w-4 h-4 inline mr-2" />
            Shipping Status
          </button>
          <button
            onClick={() => setActiveTab("customs")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "customs" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="customs-tab"
          >
            <Plane className="w-4 h-4 inline mr-2" />
            Customs & BC Docs
          </button>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="spinner"></div>
              <span className="ml-2 text-gray-600">Loading...</span>
            </div>
          ) : (
            <>
              {activeTab === "delivery-orders" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search delivery orders..."
                        className="form-input pl-10 w-64"
                        data-testid="search-delivery-orders-input"
                      />
                    </div>
                  </div>

                  {/* Ready to Ship Orders */}
                  <div className="mb-6">
                    <h3 className="text-md font-medium text-gray-900 mb-4">Ready to Ship (Completed Orders)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {customerPOs.map((po) => (
                        <div key={po.id} className="bg-green-50 border border-green-200 rounded-lg p-4">
                          <h4 className="font-medium text-green-900">{po.po_number}</h4>
                          <p className="text-sm text-green-700">Customer: {po.customer_name}</p>
                          <p className="text-sm text-green-700">
                            Items: {po.items.reduce((sum, item) => sum + item.quantity, 0)} units
                          </p>
                          <button 
                            onClick={() => {
                              setDoForm({
                                do_number: generateDONumber(),
                                po_id: po.id,
                                customer_name: po.customer_name,
                                items: po.items,
                                delivery_address: "Customer Address",
                                tracking_number: ""
                              });
                              setShowDOModal(true);
                            }}
                            className="btn-primary text-xs mt-2 w-full"
                            data-testid={`create-do-from-po-${po.id}`}
                          >
                            Create Delivery Order
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="table-container">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>DO Number</th>
                          <th>Customer</th>
                          <th>PO Reference</th>
                          <th>Items</th>
                          <th>Delivery Address</th>
                          <th>Status</th>
                          <th>Tracking</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {deliveryOrders.map((doOrder) => (
                          <tr key={doOrder.id}>
                            <td className="font-medium">{doOrder.do_number}</td>
                            <td>{doOrder.customer_name}</td>
                            <td>{doOrder.po_id}</td>
                            <td>{doOrder.items.length} items</td>
                            <td className="text-gray-600">{doOrder.delivery_address}</td>
                            <td>{getStatusBadge(doOrder.status)}</td>
                            <td>
                              {doOrder.tracking_number ? (
                                <span className="font-mono text-sm">{doOrder.tracking_number}</span>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                            <td>
                              <div className="flex space-x-2">
                                {doOrder.status === 'pending' && (
                                  <button 
                                    onClick={() => {
                                      setSelectedDO(doOrder);
                                      setShipForm({
                                        tracking_number: generateTrackingNumber(),
                                        carrier: "",
                                        estimated_delivery: ""
                                      });
                                      setShowShipModal(true);
                                    }}
                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                                    title="Ship Order"
                                    data-testid={`ship-order-${doOrder.id}`}
                                  >
                                    <Truck className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "shipping-status" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">Real-time Shipping Status</h2>
                  </div>

                  <div className="space-y-6">
                    {deliveryOrders.filter(d => d.status === 'shipped').map((doOrder) => (
                      <div key={doOrder.id} className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="font-medium text-blue-900">{doOrder.do_number}</h3>
                            <p className="text-sm text-blue-700">To: {doOrder.customer_name}</p>
                          </div>
                          <div className="text-right">
                            <span className="font-mono text-sm text-blue-800">{doOrder.tracking_number}</span>
                            <p className="text-xs text-blue-600">In Transit</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-sm text-gray-600">Picked up</span>
                          </div>
                          <div className="flex-1 h-px bg-gray-300"></div>
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                            <span className="text-sm text-gray-600">In transit</span>
                          </div>
                          <div className="flex-1 h-px bg-gray-300"></div>
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                            <span className="text-sm text-gray-400">Delivered</span>
                          </div>
                        </div>
                        
                        <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Shipped:</span>
                            <p className="font-medium">{doOrder.shipped_at ? new Date(doOrder.shipped_at).toLocaleDateString('id-ID') : '-'}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Est. Delivery:</span>
                            <p className="font-medium">Dec 15, 2024</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Carrier:</span>
                            <p className="font-medium">JNE Express</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "customs" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">Export Documentation & Customs</h2>
                    <button className="btn-primary">Upload BC Documents</button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="border border-gray-200 rounded-lg p-6">
                      <h3 className="font-medium text-gray-900 mb-4">Export Declarations</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                          <span className="text-sm font-medium">BC 2.3 - Export Declaration</span>
                          <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">Approved</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                          <span className="text-sm font-medium">Packing List</span>
                          <span className="text-xs text-yellow-600 bg-yellow-100 px-2 py-1 rounded">Pending</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                          <span className="text-sm font-medium">Invoice Commercial</span>
                          <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">Complete</span>
                        </div>
                      </div>
                    </div>

                    <div className="border border-gray-200 rounded-lg p-6">
                      <h3 className="font-medium text-gray-900 mb-4">Customs Status</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 bg-green-50 rounded">
                          <div>
                            <span className="text-sm font-medium">DO-202411-001</span>
                            <p className="text-xs text-gray-600">Nike Indonesia</p>
                          </div>
                          <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">Cleared</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-yellow-50 rounded">
                          <div>
                            <span className="text-sm font-medium">DO-202411-002</span>
                            <p className="text-xs text-gray-600">Adidas Asia</p>
                          </div>
                          <span className="text-xs text-yellow-600 bg-yellow-100 px-2 py-1 rounded">Processing</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Delivery Order Modal */}
      {showDOModal && (
        <div className="modal-backdrop" data-testid="do-modal">
          <div className="modal-content max-w-lg">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Create Delivery Order</h2>
            </div>
            <form onSubmit={handleCreateDO} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">DO Number</label>
                  <input
                    type="text"
                    className="form-input"
                    value={doForm.do_number}
                    onChange={(e) => setDoForm({...doForm, do_number: e.target.value})}
                    required
                    data-testid="do-number-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">PO ID</label>
                  <input
                    type="text"
                    className="form-input"
                    value={doForm.po_id}
                    onChange={(e) => setDoForm({...doForm, po_id: e.target.value})}
                    required
                    data-testid="do-po-id-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Customer Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={doForm.customer_name}
                    onChange={(e) => setDoForm({...doForm, customer_name: e.target.value})}
                    required
                    data-testid="do-customer-name-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Address</label>
                  <textarea
                    className="form-input"
                    rows="3"
                    value={doForm.delivery_address}
                    onChange={(e) => setDoForm({...doForm, delivery_address: e.target.value})}
                    required
                    data-testid="do-address-input"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button 
                  type="button"
                  onClick={() => setShowDOModal(false)}
                  className="btn-secondary"
                  data-testid="cancel-do-btn"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn-primary"
                  data-testid="save-do-btn"
                >
                  Create DO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Ship Order Modal */}
      {showShipModal && selectedDO && (
        <div className="modal-backdrop" data-testid="ship-modal">
          <div className="modal-content">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Ship Order</h2>
              <p className="text-gray-600 mt-1">{selectedDO.do_number}</p>
            </div>
            <form onSubmit={handleShipOrder} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tracking Number</label>
                  <input
                    type="text"
                    className="form-input"
                    value={shipForm.tracking_number}
                    onChange={(e) => setShipForm({...shipForm, tracking_number: e.target.value})}
                    required
                    data-testid="tracking-number-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Carrier</label>
                  <select
                    className="form-select"
                    value={shipForm.carrier}
                    onChange={(e) => setShipForm({...shipForm, carrier: e.target.value})}
                    required
                    data-testid="carrier-select"
                  >
                    <option value="">Select Carrier</option>
                    <option value="JNE">JNE Express</option>
                    <option value="JT">J&T Express</option>
                    <option value="SiCepat">SiCepat</option>
                    <option value="DHL">DHL</option>
                    <option value="FedEx">FedEx</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Estimated Delivery</label>
                  <input
                    type="date"
                    className="form-input"
                    value={shipForm.estimated_delivery}
                    onChange={(e) => setShipForm({...shipForm, estimated_delivery: e.target.value})}
                    data-testid="estimated-delivery-input"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button 
                  type="button"
                  onClick={() => setShowShipModal(false)}
                  className="btn-secondary"
                  data-testid="cancel-ship-btn"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn-primary"
                  data-testid="ship-order-btn"
                >
                  Ship Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Logistics;