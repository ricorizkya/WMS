import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  ClipboardList, 
  Calendar, 
  Wrench, 
  AlertTriangle,
  Plus,
  Search,
  CheckCircle,
  Clock,
  Play
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ProductionPlanning = () => {
  const [activeTab, setActiveTab] = useState("mrp");
  const [materials, setMaterials] = useState([]);
  const [workOrders, setWorkOrders] = useState([]);
  const [customerPOs, setCustomerPOs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showWorkOrderModal, setShowWorkOrderModal] = useState(false);
  const [workOrderForm, setWorkOrderForm] = useState({
    wo_number: "", po_id: "", product_id: "", product_name: "", 
    quantity: 0, assigned_line: "", start_date: ""
  });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [materialsRes, workOrdersRes, posRes] = await Promise.all([
        axios.get(`${API}/materials`),
        axios.get(`${API}/work-orders`),
        axios.get(`${API}/customer-pos`)
      ]);
      
      setMaterials(materialsRes.data);
      setWorkOrders(workOrdersRes.data);
      setCustomerPOs(posRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWorkOrder = async (e) => {
    e.preventDefault();
    try {
      const woData = {
        ...workOrderForm,
        start_date: workOrderForm.start_date ? new Date(workOrderForm.start_date) : null
      };
      await axios.post(`${API}/work-orders`, woData);
      setShowWorkOrderModal(false);
      setWorkOrderForm({
        wo_number: "", po_id: "", product_id: "", product_name: "", 
        quantity: 0, assigned_line: "", start_date: ""
      });
      fetchData();
    } catch (error) {
      console.error("Error creating work order:", error);
    }
  };

  const updateWorkOrderStatus = async (woId, status) => {
    try {
      await axios.put(`${API}/work-orders/${woId}/status?status=${status}`);
      fetchData();
    } catch (error) {
      console.error("Error updating work order status:", error);
    }
  };

  const getStockStatus = (material) => {
    if (material.current_stock <= material.minimum_stock) {
      return { status: "critical", color: "text-red-600", bgColor: "bg-red-50", label: "Critical" };
    } else if (material.current_stock <= material.minimum_stock * 1.5) {
      return { status: "low", color: "text-orange-600", bgColor: "bg-orange-50", label: "Low" };
    } else {
      return { status: "good", color: "text-green-600", bgColor: "bg-green-50", label: "Good" };
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      pending: "status-pending",
      in_progress: "status-in-production",
      completed: "status-completed",
      on_hold: "bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs font-medium"
    };
    
    return <span className={statusClasses[status] || "status-pending"}>{status.replace('_', ' ')}</span>;
  };

  const generateWONumber = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `WO-${year}${month}-${random}`;
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen" data-testid="production-planning-container">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Production Planning (PPIC)</h1>
          <p className="text-gray-600 mt-1">Material planning, scheduling, and production control</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("mrp")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "mrp" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="mrp-tab"
          >
            <AlertTriangle className="w-4 h-4 inline mr-2" />
            Material Planning (MRP)
          </button>
          <button
            onClick={() => setActiveTab("job-pick")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "job-pick" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="job-pick-tab"
          >
            <ClipboardList className="w-4 h-4 inline mr-2" />
            Job Pick List
          </button>
          <button
            onClick={() => setActiveTab("scheduling")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "scheduling" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="scheduling-tab"
          >
            <Calendar className="w-4 h-4 inline mr-2" />
            Production Scheduling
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
              {activeTab === "mrp" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">Material Requirements Planning</h2>
                    <div className="flex space-x-3">
                      <button className="btn-secondary">Generate PR</button>
                      <button className="btn-primary">Refresh Stock</button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="bg-red-50 border border-red-200 rounded-xl p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-red-600 mb-1">Critical Stock</p>
                          <p className="text-2xl font-bold text-red-700">
                            {materials.filter(m => m.current_stock <= m.minimum_stock).length}
                          </p>
                        </div>
                        <AlertTriangle className="w-8 h-8 text-red-500" />
                      </div>
                    </div>
                    
                    <div className="bg-orange-50 border border-orange-200 rounded-xl p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-orange-600 mb-1">Low Stock</p>
                          <p className="text-2xl font-bold text-orange-700">
                            {materials.filter(m => m.current_stock > m.minimum_stock && m.current_stock <= m.minimum_stock * 1.5).length}
                          </p>
                        </div>
                        <Clock className="w-8 h-8 text-orange-500" />
                      </div>
                    </div>
                    
                    <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-green-600 mb-1">Good Stock</p>
                          <p className="text-2xl font-bold text-green-700">
                            {materials.filter(m => m.current_stock > m.minimum_stock * 1.5).length}
                          </p>
                        </div>
                        <CheckCircle className="w-8 h-8 text-green-500" />
                      </div>
                    </div>
                  </div>

                  <div className="table-container">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Material</th>
                          <th>SKU</th>
                          <th>Current Stock</th>
                          <th>Minimum Stock</th>
                          <th>Status</th>
                          <th>Supplier</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {materials.map((material) => {
                          const stockStatus = getStockStatus(material);
                          return (
                            <tr key={material.id}>
                              <td className="font-medium">{material.name}</td>
                              <td>{material.sku}</td>
                              <td className={stockStatus.color}>{material.current_stock} {material.unit}</td>
                              <td>{material.minimum_stock} {material.unit}</td>
                              <td>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${stockStatus.bgColor} ${stockStatus.color}`}>
                                  {stockStatus.label}
                                </span>
                              </td>
                              <td>{material.supplier}</td>
                              <td>
                                {stockStatus.status === "critical" && (
                                  <button className="btn-danger text-xs px-2 py-1">
                                    Create PR
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "job-pick" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">Job Pick List & Work Orders</h2>
                    <button 
                      onClick={() => {
                        setWorkOrderForm({...workOrderForm, wo_number: generateWONumber()});
                        setShowWorkOrderModal(true);
                      }}
                      className="btn-primary flex items-center space-x-2"
                      data-testid="create-work-order-btn"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Create Work Order</span>
                    </button>
                  </div>

                  {/* Approved POs ready for production */}
                  <div className="mb-6">
                    <h3 className="text-md font-medium text-gray-900 mb-4">Approved Orders Ready for Production</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {customerPOs.filter(po => po.status === 'approved').map((po) => (
                        <div key={po.id} className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                          <h4 className="font-medium text-blue-900">{po.po_number}</h4>
                          <p className="text-sm text-blue-700">Customer: {po.customer_name}</p>
                          <p className="text-sm text-blue-700">
                            Items: {po.items.reduce((sum, item) => sum + item.quantity, 0)} units
                          </p>
                          <button 
                            onClick={() => {
                              setWorkOrderForm({
                                wo_number: generateWONumber(),
                                po_id: po.id,
                                product_id: "PRD-001",
                                product_name: po.items[0]?.product || "",
                                quantity: po.items.reduce((sum, item) => sum + item.quantity, 0),
                                assigned_line: "",
                                start_date: ""
                              });
                              setShowWorkOrderModal(true);
                            }}
                            className="btn-primary text-xs mt-2 w-full"
                            data-testid={`create-wo-from-po-${po.id}`}
                          >
                            Create Work Order
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="table-container">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>WO Number</th>
                          <th>PO Reference</th>
                          <th>Product</th>
                          <th>Quantity</th>
                          <th>Assigned Line</th>
                          <th>Start Date</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {workOrders.map((wo) => (
                          <tr key={wo.id}>
                            <td className="font-medium">{wo.wo_number}</td>
                            <td>{wo.po_id}</td>
                            <td>{wo.product_name}</td>
                            <td>{wo.quantity} units</td>
                            <td>{wo.assigned_line}</td>
                            <td>{wo.start_date ? new Date(wo.start_date).toLocaleDateString('id-ID') : '-'}</td>
                            <td>{getStatusBadge(wo.status)}</td>
                            <td>
                              <div className="flex space-x-2">
                                {wo.status === 'pending' && (
                                  <button 
                                    onClick={() => updateWorkOrderStatus(wo.id, 'in_progress')}
                                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                                    title="Start Production"
                                    data-testid={`start-wo-${wo.id}`}
                                  >
                                    <Play className="w-4 h-4" />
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

              {activeTab === "scheduling" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">Production Scheduling</h2>
                    <div className="flex space-x-3">
                      <button className="btn-secondary">View Calendar</button>
                      <button className="btn-primary">Optimize Schedule</button>
                    </div>
                  </div>

                  {/* Production Lines Status */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    {['Line A', 'Line B', 'Line C'].map((line) => {
                      const lineOrders = workOrders.filter(wo => wo.assigned_line === line);
                      const activeOrder = lineOrders.find(wo => wo.status === 'in_progress');
                      
                      return (
                        <div key={line} className="bg-white border border-gray-200 rounded-lg p-6">
                          <h3 className="font-medium text-gray-900 mb-4">{line}</h3>
                          {activeOrder ? (
                            <div className="space-y-2">
                              <p className="text-sm text-gray-600">Currently producing:</p>
                              <p className="font-medium text-gray-900">{activeOrder.product_name}</p>
                              <p className="text-sm text-gray-600">WO: {activeOrder.wo_number}</p>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div className="bg-green-500 h-2 rounded-full" style={{width: '60%'}}></div>
                              </div>
                              <p className="text-xs text-gray-500">60% complete</p>
                            </div>
                          ) : (
                            <div className="text-center py-4">
                              <Clock className="w-8 h-8 mx-auto text-gray-300 mb-2" />
                              <p className="text-sm text-gray-500">Available</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Schedule Table */}
                  <div className="table-container">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Time Slot</th>
                          <th>Line A</th>
                          <th>Line B</th>
                          <th>Line C</th>
                        </tr>
                      </thead>
                      <tbody>
                        {['08:00-12:00', '13:00-17:00', '18:00-22:00'].map((timeSlot) => (
                          <tr key={timeSlot}>
                            <td className="font-medium">{timeSlot}</td>
                            <td>
                              {workOrders.find(wo => wo.assigned_line === 'Line A')?.product_name || 
                                <span className="text-gray-400">Available</span>}
                            </td>
                            <td>
                              {workOrders.find(wo => wo.assigned_line === 'Line B')?.product_name || 
                                <span className="text-gray-400">Available</span>}
                            </td>
                            <td>
                              {workOrders.find(wo => wo.assigned_line === 'Line C')?.product_name || 
                                <span className="text-gray-400">Available</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Work Order Modal */}
      {showWorkOrderModal && (
        <div className="modal-backdrop" data-testid="work-order-modal">
          <div className="modal-content max-w-lg">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Create Work Order</h2>
            </div>
            <form onSubmit={handleCreateWorkOrder} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">WO Number</label>
                  <input
                    type="text"
                    className="form-input"
                    value={workOrderForm.wo_number}
                    onChange={(e) => setWorkOrderForm({...workOrderForm, wo_number: e.target.value})}
                    required
                    data-testid="wo-number-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">PO ID</label>
                  <input
                    type="text"
                    className="form-input"
                    value={workOrderForm.po_id}
                    onChange={(e) => setWorkOrderForm({...workOrderForm, po_id: e.target.value})}
                    required
                    data-testid="wo-po-id-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Product Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={workOrderForm.product_name}
                    onChange={(e) => setWorkOrderForm({...workOrderForm, product_name: e.target.value})}
                    required
                    data-testid="wo-product-name-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
                  <input
                    type="number"
                    className="form-input"
                    value={workOrderForm.quantity}
                    onChange={(e) => setWorkOrderForm({...workOrderForm, quantity: parseInt(e.target.value) || 0})}
                    required
                    data-testid="wo-quantity-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Assigned Line</label>
                  <select
                    className="form-select"
                    value={workOrderForm.assigned_line}
                    onChange={(e) => setWorkOrderForm({...workOrderForm, assigned_line: e.target.value})}
                    required
                    data-testid="wo-assigned-line-select"
                  >
                    <option value="">Select Line</option>
                    <option value="Line A">Line A</option>
                    <option value="Line B">Line B</option>
                    <option value="Line C">Line C</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Planned Start Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={workOrderForm.start_date}
                    onChange={(e) => setWorkOrderForm({...workOrderForm, start_date: e.target.value})}
                    data-testid="wo-start-date-input"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button 
                  type="button"
                  onClick={() => setShowWorkOrderModal(false)}
                  className="btn-secondary"
                  data-testid="cancel-wo-btn"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn-primary"
                  data-testid="save-wo-btn"
                >
                  Create Work Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductionPlanning;