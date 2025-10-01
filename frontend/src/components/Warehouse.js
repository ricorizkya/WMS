import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Package, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle,
  Plus,
  Search,
  ArrowUpCircle,
  ArrowDownCircle,
  RotateCw
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Warehouse = () => {
  const [activeTab, setActiveTab] = useState("raw-materials");
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showStockModal, setShowStockModal] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [stockOperation, setStockOperation] = useState({
    operation: "add", // add or subtract
    quantity: 0,
    notes: ""
  });

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API}/materials`);
      setMaterials(response.data);
    } catch (error) {
      console.error("Error fetching materials:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateStock = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API}/materials/${selectedMaterial.id}/stock`, {
        quantity: stockOperation.quantity,
        operation: stockOperation.operation
      });
      setShowStockModal(false);
      setStockOperation({ operation: "add", quantity: 0, notes: "" });
      setSelectedMaterial(null);
      fetchMaterials();
    } catch (error) {
      console.error("Error updating stock:", error);
    }
  };

  const getStockStatus = (material) => {
    if (material.current_stock <= material.minimum_stock) {
      return { status: "critical", color: "text-red-600", bgColor: "bg-red-50", label: "Critical", icon: AlertTriangle };
    } else if (material.current_stock <= material.minimum_stock * 1.5) {
      return { status: "low", color: "text-orange-600", bgColor: "bg-orange-50", label: "Low", icon: TrendingDown };
    } else {
      return { status: "good", color: "text-green-600", bgColor: "bg-green-50", label: "Good", icon: TrendingUp };
    }
  };

  const rawMaterials = materials.filter(m => m.type === 'raw_material');
  const finishedGoods = materials.filter(m => m.type === 'finished_good');
  const wipMaterials = materials.filter(m => m.type === 'work_in_progress');

  const getTabData = () => {
    switch(activeTab) {
      case "raw-materials": return rawMaterials;
      case "finished-goods": return finishedGoods;
      case "wip": return wipMaterials;
      default: return materials;
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen" data-testid="warehouse-container">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Warehouse & Inventory</h1>
          <p className="text-gray-600 mt-1">Real-time stock control and material management</p>
        </div>
        <div className="flex space-x-3">
          <button className="btn-secondary flex items-center space-x-2">
            <RotateCw className="w-4 h-4" />
            <span>Stock Count</span>
          </button>
          <button className="btn-primary">Generate GRN</button>
        </div>
      </div>

      {/* Inventory Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Raw Materials</p>
              <p className="text-2xl font-bold text-gray-900">{rawMaterials.length}</p>
              <p className="text-xs text-blue-600 mt-1">Active SKUs</p>
            </div>
            <Package className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Finished Goods</p>
              <p className="text-2xl font-bold text-gray-900">{finishedGoods.length}</p>
              <p className="text-xs text-green-600 mt-1">Ready to Ship</p>
            </div>
            <Package className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Low Stock Items</p>
              <p className="text-2xl font-bold text-gray-900">
                {materials.filter(m => m.current_stock <= m.minimum_stock).length}
              </p>
              <p className="text-xs text-red-600 mt-1">Need Attention</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Value</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(materials.reduce((sum, m) => sum + (m.current_stock * m.unit_cost), 0))}
              </p>
              <p className="text-xs text-gray-600 mt-1">Inventory Worth</p>
            </div>
            <TrendingUp className="w-8 h-8 text-emerald-500" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("raw-materials")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "raw-materials" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="raw-materials-tab"
          >
            <Package className="w-4 h-4 inline mr-2" />
            Raw Materials ({rawMaterials.length})
          </button>
          <button
            onClick={() => setActiveTab("finished-goods")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "finished-goods" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="finished-goods-tab"
          >
            <Package className="w-4 h-4 inline mr-2" />
            Finished Goods ({finishedGoods.length})
          </button>
          <button
            onClick={() => setActiveTab("wip")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "wip" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="wip-tab"
          >
            <RotateCw className="w-4 h-4 inline mr-2" />
            Work in Progress ({wipMaterials.length})
          </button>
        </div>

        <div className="p-6">
          {/* Search and Actions */}
          <div className="flex items-center justify-between mb-6">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search materials..."
                className="form-input pl-10 w-64"
                data-testid="search-materials-input"
              />
            </div>
            
            <div className="flex space-x-3">
              <button className="btn-secondary">Export Stock Report</button>
              <button className="btn-primary flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>Add Material</span>
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="spinner"></div>
              <span className="ml-2 text-gray-600">Loading materials...</span>
            </div>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Material</th>
                    <th>SKU</th>
                    <th>Current Stock</th>
                    <th>Min. Stock</th>
                    <th>Unit Cost</th>
                    <th>Total Value</th>
                    <th>Status</th>
                    <th>Supplier</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {getTabData().map((material) => {
                    const stockStatus = getStockStatus(material);
                    const StatusIcon = stockStatus.icon;
                    
                    return (
                      <tr key={material.id}>
                        <td className="font-medium">{material.name}</td>
                        <td className="text-gray-600">{material.sku}</td>
                        <td className={`font-medium ${stockStatus.color}`}>
                          {material.current_stock} {material.unit}
                        </td>
                        <td className="text-gray-600">{material.minimum_stock} {material.unit}</td>
                        <td>{formatCurrency(material.unit_cost)}</td>
                        <td className="font-medium">
                          {formatCurrency(material.current_stock * material.unit_cost)}
                        </td>
                        <td>
                          <div className="flex items-center space-x-2">
                            <StatusIcon className={`w-4 h-4 ${stockStatus.color}`} />
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${stockStatus.bgColor} ${stockStatus.color}`}>
                              {stockStatus.label}
                            </span>
                          </div>
                        </td>
                        <td className="text-gray-600">{material.supplier}</td>
                        <td>
                          <div className="flex space-x-2">
                            <button 
                              onClick={() => {
                                setSelectedMaterial(material);
                                setStockOperation({ ...stockOperation, operation: "add" });
                                setShowStockModal(true);
                              }}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                              title="Add Stock"
                              data-testid={`add-stock-${material.id}`}
                            >
                              <ArrowUpCircle className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => {
                                setSelectedMaterial(material);
                                setStockOperation({ ...stockOperation, operation: "subtract" });
                                setShowStockModal(true);
                              }}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                              title="Issue Stock"
                              data-testid={`issue-stock-${material.id}`}
                            >
                              <ArrowDownCircle className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Stock Movement Modal */}
      {showStockModal && selectedMaterial && (
        <div className="modal-backdrop" data-testid="stock-modal">
          <div className="modal-content">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {stockOperation.operation === 'add' ? 'Add Stock' : 'Issue Stock'}
              </h2>
              <p className="text-gray-600 mt-1">{selectedMaterial.name} ({selectedMaterial.sku})</p>
            </div>
            <form onSubmit={updateStock} className="p-6">
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Current Stock:</span>
                    <span className="font-medium text-gray-900">
                      {selectedMaterial.current_stock} {selectedMaterial.unit}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {stockOperation.operation === 'add' ? 'Quantity to Add' : 'Quantity to Issue'}
                  </label>
                  <input
                    type="number"
                    className="form-input"
                    value={stockOperation.quantity}
                    onChange={(e) => setStockOperation({...stockOperation, quantity: parseInt(e.target.value) || 0})}
                    required
                    min="1"
                    data-testid="stock-quantity-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                  <textarea
                    className="form-input"
                    rows="3"
                    value={stockOperation.notes}
                    onChange={(e) => setStockOperation({...stockOperation, notes: e.target.value})}
                    placeholder="Reason for stock movement..."
                    data-testid="stock-notes-input"
                  />
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-blue-600">New Stock Level:</span>
                    <span className="font-medium text-blue-900">
                      {stockOperation.operation === 'add' 
                        ? selectedMaterial.current_stock + stockOperation.quantity
                        : selectedMaterial.current_stock - stockOperation.quantity
                      } {selectedMaterial.unit}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button 
                  type="button"
                  onClick={() => setShowStockModal(false)}
                  className="btn-secondary"
                  data-testid="cancel-stock-btn"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className={stockOperation.operation === 'add' ? "btn-success" : "btn-danger"}
                  data-testid="confirm-stock-btn"
                >
                  {stockOperation.operation === 'add' ? 'Add Stock' : 'Issue Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Warehouse;