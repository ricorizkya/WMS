import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  ShoppingCart, 
  Users, 
  FileText, 
  Star,
  Plus,
  Search,
  CheckCircle,
  Clock,
  AlertCircle
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Purchasing = () => {
  const [activeTab, setActiveTab] = useState("vendors");
  const [vendors, setVendors] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [vendorForm, setVendorForm] = useState({
    name: "", email: "", phone: "", address: ""
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [vendorsRes, materialsRes] = await Promise.all([
        axios.get(`${API}/vendors`),
        axios.get(`${API}/materials`)
      ]);
      
      setVendors(vendorsRes.data);
      setMaterials(materialsRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateVendor = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/vendors`, vendorForm);
      setShowVendorModal(false);
      setVendorForm({ name: "", email: "", phone: "", address: "" });
      fetchData();
    } catch (error) {
      console.error("Error creating vendor:", error);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const renderStarRating = (rating) => {
    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={14}
            className={star <= rating ? "text-yellow-400 fill-current" : "text-gray-300"}
          />
        ))}
        <span className="text-sm text-gray-600 ml-1">({rating})</span>
      </div>
    );
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen" data-testid="purchasing-container">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Purchasing</h1>
          <p className="text-gray-600 mt-1">Vendor management and procurement</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Active Vendors</p>
              <p className="text-2xl font-bold text-gray-900">{vendors.length}</p>
            </div>
            <Users className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Pending PRs</p>
              <p className="text-2xl font-bold text-gray-900">
                {materials.filter(m => m.current_stock <= m.minimum_stock).length}
              </p>
            </div>
            <FileText className="w-8 h-8 text-orange-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Active POs</p>
              <p className="text-2xl font-bold text-gray-900">8</p>
            </div>
            <ShoppingCart className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Monthly Spend</p>
              <p className="text-2xl font-bold text-gray-900">2.5B</p>
            </div>
            <ShoppingCart className="w-8 h-8 text-emerald-500" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("vendors")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "vendors" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="vendors-tab"
          >
            <Users className="w-4 h-4 inline mr-2" />
            Vendor Master Data
          </button>
          <button
            onClick={() => setActiveTab("requisitions")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "requisitions" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="requisitions-tab"
          >
            <FileText className="w-4 h-4 inline mr-2" />
            Purchase Requisitions
          </button>
          <button
            onClick={() => setActiveTab("purchase-orders")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "purchase-orders" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="purchase-orders-tab"
          >
            <ShoppingCart className="w-4 h-4 inline mr-2" />
            Purchase Orders
          </button>
          <button
            onClick={() => setActiveTab("performance")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "performance" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="performance-tab"
          >
            <Star className="w-4 h-4 inline mr-2" />
            Vendor Performance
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
              {activeTab === "vendors" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search vendors..."
                        className="form-input pl-10 w-64"
                        data-testid="search-vendors-input"
                      />
                    </div>
                    
                    <button 
                      onClick={() => setShowVendorModal(true)}
                      className="btn-primary flex items-center space-x-2"
                      data-testid="add-vendor-btn"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Vendor</span>
                    </button>
                  </div>

                  <div className="table-container">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Vendor Name</th>
                          <th>Email</th>
                          <th>Phone</th>
                          <th>Address</th>
                          <th>Rating</th>
                          <th>Created Date</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {vendors.map((vendor) => (
                          <tr key={vendor.id}>
                            <td className="font-medium">{vendor.name}</td>
                            <td>{vendor.email}</td>
                            <td>{vendor.phone}</td>
                            <td>{vendor.address}</td>
                            <td>{renderStarRating(vendor.rating)}</td>
                            <td>{new Date(vendor.created_at).toLocaleDateString('id-ID')}</td>
                            <td>
                              <div className="flex space-x-2">
                                <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                                  <FileText className="w-4 h-4" />
                                </button>
                                <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                                  <ShoppingCart className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "requisitions" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">Purchase Requisitions</h2>
                    <button className="btn-primary">Create PR</button>
                  </div>

                  {/* Materials needing replenishment */}
                  <div className="mb-6">
                    <h3 className="text-md font-medium text-gray-900 mb-4">Materials Requiring Purchase</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {materials.filter(m => m.current_stock <= m.minimum_stock).map((material) => (
                        <div key={material.id} className="bg-red-50 border border-red-200 rounded-lg p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h4 className="font-medium text-red-900">{material.name}</h4>
                              <p className="text-sm text-red-700">SKU: {material.sku}</p>
                            </div>
                            <AlertCircle className="w-5 h-5 text-red-500" />
                          </div>
                          
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-red-600">Current:</span>
                              <span className="font-medium text-red-800">{material.current_stock} {material.unit}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-red-600">Minimum:</span>
                              <span className="font-medium text-red-800">{material.minimum_stock} {material.unit}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-red-600">Supplier:</span>
                              <span className="font-medium text-red-800">{material.supplier}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-red-600">Unit Cost:</span>
                              <span className="font-medium text-red-800">{formatCurrency(material.unit_cost)}</span>
                            </div>
                          </div>
                          
                          <button 
                            className="btn-danger text-xs mt-3 w-full"
                            data-testid={`create-pr-${material.id}`}
                          >
                            Create PR ({material.minimum_stock * 2 - material.current_stock} {material.unit})
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* PR Table */}
                  <div className="table-container">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>PR Number</th>
                          <th>Material</th>
                          <th>Quantity</th>
                          <th>Requested By</th>
                          <th>Priority</th>
                          <th>Status</th>
                          <th>Date</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="font-medium">PR-202411-001</td>
                          <td>Leather Upper</td>
                          <td>150 sqm</td>
                          <td>Production Team</td>
                          <td><span className="text-red-600 font-medium">High</span></td>
                          <td><span className="status-pending">Pending</span></td>
                          <td>{new Date().toLocaleDateString('id-ID')}</td>
                          <td>
                            <button className="btn-primary text-xs">Convert to PO</button>
                          </td>
                        </tr>
                        <tr>
                          <td className="font-medium">PR-202411-002</td>
                          <td>Rubber Sole</td>
                          <td>100 pairs</td>
                          <td>Production Team</td>
                          <td><span className="text-orange-600 font-medium">Medium</span></td>
                          <td><span className="status-approved">Approved</span></td>
                          <td>{new Date().toLocaleDateString('id-ID')}</td>
                          <td>
                            <button className="btn-primary text-xs">Create PO</button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "purchase-orders" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">Purchase Orders to Vendors</h2>
                    <button className="btn-primary">Create PO</button>
                  </div>

                  <div className="table-container">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>PO Number</th>
                          <th>Vendor</th>
                          <th>Items</th>
                          <th>Amount</th>
                          <th>Order Date</th>
                          <th>Expected Date</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="font-medium">PO-VND-001</td>
                          <td>PT Kulit Nusantara</td>
                          <td>Leather Upper (150 sqm)</td>
                          <td>{formatCurrency(18750000)}</td>
                          <td>{new Date().toLocaleDateString('id-ID')}</td>
                          <td>{new Date(Date.now() + 7*24*60*60*1000).toLocaleDateString('id-ID')}</td>
                          <td><span className="status-pending">Sent</span></td>
                          <td>
                            <div className="flex space-x-2">
                              <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                                <FileText className="w-4 h-4" />
                              </button>
                              <button className="p-2 text-green-600 hover:bg-green-50 rounded-lg">
                                <CheckCircle className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td className="font-medium">PO-VND-002</td>
                          <td>CV Karet Jaya</td>
                          <td>Rubber Sole (100 pairs)</td>
                          <td>{formatCurrency(7500000)}</td>
                          <td>{new Date(Date.now() - 2*24*60*60*1000).toLocaleDateString('id-ID')}</td>
                          <td>{new Date(Date.now() + 5*24*60*60*1000).toLocaleDateString('id-ID')}</td>
                          <td><span className="status-approved">Confirmed</span></td>
                          <td>
                            <div className="flex space-x-2">
                              <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                                <FileText className="w-4 h-4" />
                              </button>
                              <button className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg">
                                <Clock className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "performance" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">Vendor Performance Analytics</h2>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {vendors.map((vendor) => (
                      <div key={vendor.id} className="bg-white border border-gray-200 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-medium text-gray-900">{vendor.name}</h3>
                          {renderStarRating(vendor.rating)}
                        </div>
                        
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">On-Time Delivery:</span>
                            <div className="flex items-center space-x-2">
                              <div className="w-16 bg-gray-200 rounded-full h-2">
                                <div className="bg-green-500 h-2 rounded-full" style={{width: '85%'}}></div>
                              </div>
                              <span className="text-sm font-medium">85%</span>
                            </div>
                          </div>
                          
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Quality Score:</span>
                            <div className="flex items-center space-x-2">
                              <div className="w-16 bg-gray-200 rounded-full h-2">
                                <div className="bg-blue-500 h-2 rounded-full" style={{width: '92%'}}></div>
                              </div>
                              <span className="text-sm font-medium">92%</span>
                            </div>
                          </div>
                          
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Response Time:</span>
                            <span className="text-sm font-medium">2.3 hours avg</span>
                          </div>
                          
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Total Orders:</span>
                            <span className="text-sm font-medium">24 orders</span>
                          </div>
                          
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Total Value:</span>
                            <span className="text-sm font-medium">{formatCurrency(245000000)}</span>
                          </div>
                        </div>
                        
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <div className="flex space-x-2">
                            <button className="btn-primary text-xs flex-1">Create PO</button>
                            <button className="btn-secondary text-xs flex-1">View History</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Vendor Modal */}
      {showVendorModal && (
        <div className="modal-backdrop" data-testid="vendor-modal">
          <div className="modal-content">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Add New Vendor</h2>
            </div>
            <form onSubmit={handleCreateVendor} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Vendor Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={vendorForm.name}
                    onChange={(e) => setVendorForm({...vendorForm, name: e.target.value})}
                    required
                    data-testid="vendor-name-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    className="form-input"
                    value={vendorForm.email}
                    onChange={(e) => setVendorForm({...vendorForm, email: e.target.value})}
                    required
                    data-testid="vendor-email-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                  <input
                    type="text"
                    className="form-input"
                    value={vendorForm.phone}
                    onChange={(e) => setVendorForm({...vendorForm, phone: e.target.value})}
                    required
                    data-testid="vendor-phone-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                  <textarea
                    className="form-input"
                    rows="3"
                    value={vendorForm.address}
                    onChange={(e) => setVendorForm({...vendorForm, address: e.target.value})}
                    required
                    data-testid="vendor-address-input"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button 
                  type="button"
                  onClick={() => setShowVendorModal(false)}
                  className="btn-secondary"
                  data-testid="cancel-vendor-btn"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn-primary"
                  data-testid="save-vendor-btn"
                >
                  Save Vendor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Purchasing;