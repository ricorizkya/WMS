import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Factory, 
  ClipboardCheck, 
  Package2, 
  AlertCircle,
  Play,
  Pause,
  CheckCircle,
  RotateCcw,
  Clock,
  Target,
  Grid,
  ArrowRight
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Production = () => {
  const [activeTab, setActiveTab] = useState("work-orders");
  const [activeCategory, setActiveCategory] = useState("screen");
  const [workOrders, setWorkOrders] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [wipItems, setWipItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedWO, setSelectedWO] = useState(null);
  const [productionData, setProductionData] = useState({
    produced_quantity: 0,
    defect_quantity: 0,
    start_time: "",
    end_time: "",
    operator_notes: ""
  });

  // Production categories
  const productionCategories = [
    { id: "screen", name: "Screen", icon: "🖨️", description: "Screen printing process" },
    { id: "embroidery", name: "Embroidery", icon: "🧵", description: "Embroidery and stitching" },
    { id: "insole", name: "Insole", icon: "👟", description: "Insole insertion and fitting" },
    { id: "stok-fit", name: "Stok Fit", icon: "📏", description: "Stock fitting and adjustment" },
    { id: "spray-painting", name: "Spray Painting", icon: "🎨", description: "Spray painting process" },
    { id: "kneeder", name: "Kneeder", icon: "⚙️", description: "Kneading and molding process" },
    { id: "sky-fitting", name: "Sky Fitting", icon: "☁️", description: "Sky fitting process" },
    { id: "cutting-laminating", name: "Cutting Laminating", icon: "✂️", description: "Cutting and laminating" }
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [workOrdersRes, materialsRes] = await Promise.all([
        axios.get(`${API}/work-orders`),
        axios.get(`${API}/materials`)
      ]);
      
      setWorkOrders(workOrdersRes.data);
      setMaterials(materialsRes.data);
      
      // Filter WIP materials
      const wipMaterials = materialsRes.data.filter(m => m.type === 'work_in_progress');
      setWipItems(wipMaterials);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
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

  const requestMaterial = async (materialId, quantity) => {
    try {
      await axios.put(`${API}/materials/${materialId}/stock`, {
        quantity: quantity,
        operation: "subtract"
      });
      fetchData();
    } catch (error) {
      console.error("Error requesting material:", error);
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

  const getProgressPercentage = (wo) => {
    // Mock calculation based on status
    if (wo.status === 'completed') return 100;
    if (wo.status === 'in_progress') return Math.floor(Math.random() * 60) + 20;
    return 0;
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen" data-testid="production-container">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Production</h1>
          <p className="text-gray-600 mt-1">Manufacturing execution and quality control</p>
        </div>
        <div className="flex space-x-3">
          <button className="btn-secondary">Production Report</button>
          <button className="btn-primary">Quality Check</button>
        </div>
      </div>

      {/* Production Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Active Work Orders</p>
              <p className="text-2xl font-bold text-gray-900">
                {workOrders.filter(wo => wo.status === 'in_progress').length}
              </p>
            </div>
            <Factory className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Pending Orders</p>
              <p className="text-2xl font-bold text-gray-900">
                {workOrders.filter(wo => wo.status === 'pending').length}
              </p>
            </div>
            <Clock className="w-8 h-8 text-orange-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Completed Today</p>
              <p className="text-2xl font-bold text-gray-900">
                {workOrders.filter(wo => wo.status === 'completed').length}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Efficiency Rate</p>
              <p className="text-2xl font-bold text-gray-900">87%</p>
            </div>
            <Target className="w-8 h-8 text-emerald-500" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("work-orders")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "work-orders" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="work-orders-tab"
          >
            <Factory className="w-4 h-4 inline mr-2" />
            Work Orders
          </button>
          <button
            onClick={() => setActiveTab("material-request")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "material-request" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="material-request-tab"
          >
            <Package2 className="w-4 h-4 inline mr-2" />
            Material Request
          </button>
          <button
            onClick={() => setActiveTab("production-execution")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "production-execution" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="production-execution-tab"
          >
            <ClipboardCheck className="w-4 h-4 inline mr-2" />
            Production Execution
          </button>
          <button
            onClick={() => setActiveTab("work-in-progress")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "work-in-progress" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="work-in-progress-tab"
          >
            <RotateCcw className="w-4 h-4 inline mr-2" />
            Work in Progress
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
              {activeTab === "work-orders" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">Active Work Orders</h2>
                  </div>

                  <div className="table-container">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>WO Number</th>
                          <th>Product</th>
                          <th>Quantity</th>
                          <th>Line</th>
                          <th>Progress</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {workOrders.map((wo) => {
                          const progress = getProgressPercentage(wo);
                          return (
                            <tr key={wo.id}>
                              <td className="font-medium">{wo.wo_number}</td>
                              <td>{wo.product_name}</td>
                              <td>{wo.quantity} units</td>
                              <td>{wo.assigned_line}</td>
                              <td>
                                <div className="flex items-center space-x-2">
                                  <div className="w-16 bg-gray-200 rounded-full h-2">
                                    <div 
                                      className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                                      style={{ width: `${progress}%` }}
                                    />
                                  </div>
                                  <span className="text-xs text-gray-600">{progress}%</span>
                                </div>
                              </td>
                              <td>{getStatusBadge(wo.status)}</td>
                              <td>
                                <div className="flex space-x-2">
                                  {wo.status === 'pending' && (
                                    <button 
                                      onClick={() => updateWorkOrderStatus(wo.id, 'in_progress')}
                                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                                      title="Start Production"
                                      data-testid={`start-production-${wo.id}`}
                                    >
                                      <Play className="w-4 h-4" />
                                    </button>
                                  )}
                                  {wo.status === 'in_progress' && (
                                    <>
                                      <button 
                                        onClick={() => updateWorkOrderStatus(wo.id, 'completed')}
                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                                        title="Complete"
                                        data-testid={`complete-production-${wo.id}`}
                                      >
                                        <CheckCircle className="w-4 h-4" />
                                      </button>
                                      <button 
                                        onClick={() => updateWorkOrderStatus(wo.id, 'on_hold')}
                                        className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg"
                                        title="Hold"
                                        data-testid={`hold-production-${wo.id}`}
                                      >
                                        <Pause className="w-4 h-4" />
                                      </button>
                                    </>
                                  )}
                                  <button 
                                    onClick={() => setSelectedWO(wo)}
                                    className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg"
                                    title="View Details"
                                    data-testid={`view-wo-details-${wo.id}`}
                                  >
                                    <ClipboardCheck className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "material-request" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">Material Requests</h2>
                    <button className="btn-primary">New Material Request</button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {materials.filter(m => m.type === 'raw_material').map((material) => (
                      <div key={material.id} className="bg-white border border-gray-200 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-medium text-gray-900">{material.name}</h3>
                          <Package2 className="w-5 h-5 text-gray-400" />
                        </div>
                        
                        <div className="space-y-2 mb-4">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">SKU:</span>
                            <span className="font-medium">{material.sku}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Available:</span>
                            <span className="font-medium">{material.current_stock} {material.unit}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Supplier:</span>
                            <span className="font-medium">{material.supplier}</span>
                          </div>
                        </div>

                        <div className="flex space-x-2">
                          <input
                            type="number"
                            placeholder="Qty"
                            className="form-input text-sm flex-1"
                            data-testid={`material-request-qty-${material.id}`}
                          />
                          <button 
                            onClick={() => requestMaterial(material.id, 10)}
                            className="btn-primary text-sm px-3"
                            data-testid={`request-material-${material.id}`}
                          >
                            Request
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "production-execution" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">Production Execution & Reporting</h2>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Active Production Lines */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h3 className="font-medium text-gray-900 mb-4">Active Production Lines</h3>
                      <div className="space-y-4">
                        {['Line A', 'Line B', 'Line C'].map((line) => {
                          const activeWO = workOrders.find(wo => wo.assigned_line === line && wo.status === 'in_progress');
                          return (
                            <div key={line} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                              <div>
                                <h4 className="font-medium text-gray-900">{line}</h4>
                                {activeWO ? (
                                  <div>
                                    <p className="text-sm text-gray-600">{activeWO.product_name}</p>
                                    <p className="text-xs text-gray-500">WO: {activeWO.wo_number}</p>
                                  </div>
                                ) : (
                                  <p className="text-sm text-gray-500">Available</p>
                                )}
                              </div>
                              <div className="text-right">
                                {activeWO ? (
                                  <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                    <span className="text-sm text-green-600">Running</span>
                                  </div>
                                ) : (
                                  <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                                    <span className="text-sm text-gray-500">Idle</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Production Input Form */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h3 className="font-medium text-gray-900 mb-4">Production Input</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Work Order</label>
                          <select className="form-select" data-testid="production-wo-select">
                            <option value="">Select Work Order</option>
                            {workOrders.filter(wo => wo.status === 'in_progress').map((wo) => (
                              <option key={wo.id} value={wo.id}>
                                {wo.wo_number} - {wo.product_name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Produced Qty</label>
                            <input
                              type="number"
                              className="form-input"
                              value={productionData.produced_quantity}
                              onChange={(e) => setProductionData({...productionData, produced_quantity: parseInt(e.target.value) || 0})}
                              data-testid="produced-quantity-input"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Defect Qty</label>
                            <input
                              type="number"
                              className="form-input"
                              value={productionData.defect_quantity}
                              onChange={(e) => setProductionData({...productionData, defect_quantity: parseInt(e.target.value) || 0})}
                              data-testid="defect-quantity-input"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Start Time</label>
                            <input
                              type="time"
                              className="form-input"
                              value={productionData.start_time}
                              onChange={(e) => setProductionData({...productionData, start_time: e.target.value})}
                              data-testid="start-time-input"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">End Time</label>
                            <input
                              type="time"
                              className="form-input"
                              value={productionData.end_time}
                              onChange={(e) => setProductionData({...productionData, end_time: e.target.value})}
                              data-testid="end-time-input"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Operator Notes</label>
                          <textarea
                            className="form-input"
                            rows="3"
                            value={productionData.operator_notes}
                            onChange={(e) => setProductionData({...productionData, operator_notes: e.target.value})}
                            placeholder="Any issues, quality notes, or comments..."
                            data-testid="operator-notes-input"
                          />
                        </div>

                        <button 
                          className="btn-primary w-full"
                          data-testid="submit-production-data-btn"
                        >
                          Submit Production Data
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Work Order Details Modal */}
      {selectedWO && (
        <div className="modal-backdrop" data-testid="wo-details-modal">
          <div className="modal-content max-w-2xl">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Work Order Details</h2>
                <button 
                  onClick={() => setSelectedWO(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Order Information</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">WO Number:</span>
                      <span className="font-medium">{selectedWO.wo_number}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Product:</span>
                      <span className="font-medium">{selectedWO.product_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Quantity:</span>
                      <span className="font-medium">{selectedWO.quantity} units</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Assigned Line:</span>
                      <span className="font-medium">{selectedWO.assigned_line}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      {getStatusBadge(selectedWO.status)}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Timeline</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Created:</span>
                      <span className="font-medium">{new Date(selectedWO.created_at).toLocaleDateString('id-ID')}</span>
                    </div>
                    {selectedWO.start_date && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Started:</span>
                        <span className="font-medium">{new Date(selectedWO.start_date).toLocaleDateString('id-ID')}</span>
                      </div>
                    )}
                    {selectedWO.end_date && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Completed:</span>
                        <span className="font-medium">{new Date(selectedWO.end_date).toLocaleDateString('id-ID')}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="font-medium text-gray-900 mb-3">Production Progress</h3>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div 
                    className="bg-blue-500 h-4 rounded-full transition-all duration-500 flex items-center justify-center"
                    style={{ width: `${getProgressPercentage(selectedWO)}%` }}
                  >
                    <span className="text-xs text-white font-medium">{getProgressPercentage(selectedWO)}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Production;