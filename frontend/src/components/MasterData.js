import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Database, 
  Package, 
  Settings, 
  Users,
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MasterData = () => {
  const [activeTab, setActiveTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showProductModal, setShowProductModal] = useState(false);
  const [showMaterialModal, setShowMaterialModal] = useState(false);
  const [productForm, setProductForm] = useState({
    name: "", sku: "", category: "", size: "", color: "", description: "", unit_price: 0
  });
  const [materialForm, setMaterialForm] = useState({
    name: "", sku: "", type: "raw_material", unit: "", current_stock: 0, 
    minimum_stock: 0, unit_cost: 0, supplier: ""
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [productsRes, materialsRes] = await Promise.all([
        axios.get(`${API}/products`),
        axios.get(`${API}/materials`)
      ]);
      
      setProducts(productsRes.data);
      setMaterials(materialsRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/products`, productForm);
      setShowProductModal(false);
      setProductForm({
        name: "", sku: "", category: "", size: "", color: "", description: "", unit_price: 0
      });
      fetchData();
    } catch (error) {
      console.error("Error creating product:", error);
    }
  };

  const handleCreateMaterial = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/materials`, materialForm);
      setShowMaterialModal(false);
      setMaterialForm({
        name: "", sku: "", type: "raw_material", unit: "", current_stock: 0, 
        minimum_stock: 0, unit_cost: 0, supplier: ""
      });
      fetchData();
    } catch (error) {
      console.error("Error creating material:", error);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const generateSKU = (type) => {
    const prefix = type === 'product' ? 'PRD' : 'MAT';
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}-${random}`;
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen" data-testid="master-data-container">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Master Data</h1>
          <p className="text-gray-600 mt-1">System configuration and master data management</p>
        </div>
        <div className="flex space-x-3">
          <button className="btn-secondary">Import Data</button>
          <button className="btn-primary">Export Data</button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">{products.length}</p>
            </div>
            <Package className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Materials</p>
              <p className="text-2xl font-bold text-gray-900">{materials.length}</p>
            </div>
            <Database className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Active Users</p>
              <p className="text-2xl font-bold text-gray-900">12</p>
            </div>
            <Users className="w-8 h-8 text-orange-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">System Health</p>
              <p className="text-2xl font-bold text-green-600">98%</p>
            </div>
            <Settings className="w-8 h-8 text-emerald-500" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("products")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "products" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="products-tab"
          >
            <Package className="w-4 h-4 inline mr-2" />
            Product Master
          </button>
          <button
            onClick={() => setActiveTab("materials")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "materials" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="materials-tab"
          >
            <Database className="w-4 h-4 inline mr-2" />
            Material Master
          </button>
          <button
            onClick={() => setActiveTab("bom")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "bom" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="bom-tab"
          >
            <Settings className="w-4 h-4 inline mr-2" />
            Bill of Materials
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "users" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="users-tab"
          >
            <Users className="w-4 h-4 inline mr-2" />
            User Management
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
              {activeTab === "products" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search products..."
                        className="form-input pl-10 w-64"
                        data-testid="search-products-input"
                      />
                    </div>
                    
                    <button 
                      onClick={() => {
                        setProductForm({...productForm, sku: generateSKU('product')});
                        setShowProductModal(true);
                      }}
                      className="btn-primary flex items-center space-x-2"
                      data-testid="add-product-btn"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Product</span>
                    </button>
                  </div>

                  <div className="table-container">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Product Name</th>
                          <th>SKU</th>
                          <th>Category</th>
                          <th>Size</th>
                          <th>Color</th>
                          <th>Unit Price</th>
                          <th>Created Date</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.map((product) => (
                          <tr key={product.id}>
                            <td className="font-medium">{product.name}</td>
                            <td>{product.sku}</td>
                            <td>{product.category}</td>
                            <td>{product.size}</td>
                            <td>
                              <div className="flex items-center space-x-2">
                                <div 
                                  className="w-4 h-4 rounded-full border border-gray-300"
                                  style={{backgroundColor: product.color.toLowerCase()}}
                                ></div>
                                <span>{product.color}</span>
                              </div>
                            </td>
                            <td>{formatCurrency(product.unit_price)}</td>
                            <td>{new Date(product.created_at).toLocaleDateString('id-ID')}</td>
                            <td>
                              <div className="flex space-x-2">
                                <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                                  <Trash2 className="w-4 h-4" />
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

              {activeTab === "materials" && (
                <div>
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
                    
                    <button 
                      onClick={() => {
                        setMaterialForm({...materialForm, sku: generateSKU('material')});
                        setShowMaterialModal(true);
                      }}
                      className="btn-primary flex items-center space-x-2"
                      data-testid="add-material-btn"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Material</span>
                    </button>
                  </div>

                  <div className="table-container">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Material Name</th>
                          <th>SKU</th>
                          <th>Type</th>
                          <th>Unit</th>
                          <th>Current Stock</th>
                          <th>Min Stock</th>
                          <th>Unit Cost</th>
                          <th>Supplier</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {materials.map((material) => (
                          <tr key={material.id}>
                            <td className="font-medium">{material.name}</td>
                            <td>{material.sku}</td>
                            <td>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                material.type === 'raw_material' ? 'bg-blue-100 text-blue-800' :
                                material.type === 'finished_good' ? 'bg-green-100 text-green-800' :
                                'bg-orange-100 text-orange-800'
                              }`}>
                                {material.type.replace('_', ' ')}
                              </span>
                            </td>
                            <td>{material.unit}</td>
                            <td>{material.current_stock}</td>
                            <td>{material.minimum_stock}</td>
                            <td>{formatCurrency(material.unit_cost)}</td>
                            <td>{material.supplier}</td>
                            <td>
                              <div className="flex space-x-2">
                                <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                                  <Trash2 className="w-4 h-4" />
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

              {activeTab === "bom" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">Bill of Materials</h2>
                    <button className="btn-primary">Create BOM</button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Sample BOM for Running Shoes */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-medium text-gray-900">Running Shoes Pro</h3>
                        <span className="text-sm text-gray-600">SKU: RS-PRO-001</span>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                          <div>
                            <p className="font-medium text-gray-900">Leather Upper</p>
                            <p className="text-sm text-gray-600">MAT-LTH-001</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">0.5 sqm</p>
                            <p className="text-sm text-gray-600">{formatCurrency(62500)}</p>
                          </div>
                        </div>
                        
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                          <div>
                            <p className="font-medium text-gray-900">Rubber Sole</p>
                            <p className="text-sm text-gray-600">MAT-RUB-002</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">1 pair</p>
                            <p className="text-sm text-gray-600">{formatCurrency(75000)}</p>
                          </div>
                        </div>
                        
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                          <div>
                            <p className="font-medium text-gray-900">Textile Lining</p>
                            <p className="text-sm text-gray-600">MAT-TXT-003</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">0.3 m</p>
                            <p className="text-sm text-gray-600">{formatCurrency(10500)}</p>
                          </div>
                        </div>
                        
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                          <div>
                            <p className="font-medium text-gray-900">Metal Eyelets</p>
                            <p className="text-sm text-gray-600">MAT-MET-004</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">12 pcs</p>
                            <p className="text-sm text-gray-600">{formatCurrency(30000)}</p>
                          </div>
                        </div>
                        
                        <div className="border-t pt-3">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-gray-900">Total Material Cost:</span>
                            <span className="font-bold text-gray-900">{formatCurrency(178000)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Sample BOM for Casual Sneakers */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-medium text-gray-900">Casual Sneakers</h3>
                        <span className="text-sm text-gray-600">SKU: CS-CAS-002</span>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                          <div>
                            <p className="font-medium text-gray-900">Canvas Upper</p>
                            <p className="text-sm text-gray-600">MAT-CNV-005</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">0.4 sqm</p>
                            <p className="text-sm text-gray-600">{formatCurrency(40000)}</p>
                          </div>
                        </div>
                        
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                          <div>
                            <p className="font-medium text-gray-900">Rubber Sole</p>
                            <p className="text-sm text-gray-600">MAT-RUB-002</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">1 pair</p>
                            <p className="text-sm text-gray-600">{formatCurrency(75000)}</p>
                          </div>
                        </div>
                        
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                          <div>
                            <p className="font-medium text-gray-900">Cotton Lining</p>
                            <p className="text-sm text-gray-600">MAT-CTN-006</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">0.25 m</p>
                            <p className="text-sm text-gray-600">{formatCurrency(8750)}</p>
                          </div>
                        </div>
                        
                        <div className="border-t pt-3">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-gray-900">Total Material Cost:</span>
                            <span className="font-bold text-gray-900">{formatCurrency(123750)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "users" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">User Management</h2>
                    <button className="btn-primary">Add User</button>
                  </div>

                  <div className="table-container">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Role</th>
                          <th>Department</th>
                          <th>Status</th>
                          <th>Last Login</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="font-medium">John Doe</td>
                          <td>john.doe@shoecompany.com</td>
                          <td><span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">Admin</span></td>
                          <td>IT</td>
                          <td><span className="status-completed">Active</span></td>
                          <td>{new Date().toLocaleDateString('id-ID')}</td>
                          <td>
                            <div className="flex space-x-2">
                              <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td className="font-medium">Sarah Wilson</td>
                          <td>sarah.wilson@shoecompany.com</td>
                          <td><span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">Sales Manager</span></td>
                          <td>Sales</td>
                          <td><span className="status-completed">Active</span></td>
                          <td>{new Date(Date.now() - 24*60*60*1000).toLocaleDateString('id-ID')}</td>
                          <td>
                            <div className="flex space-x-2">
                              <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td className="font-medium">Michael Chen</td>
                          <td>michael.chen@shoecompany.com</td>
                          <td><span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-xs font-medium">Production Manager</span></td>
                          <td>Production</td>
                          <td><span className="status-completed">Active</span></td>
                          <td>{new Date(Date.now() - 2*24*60*60*1000).toLocaleDateString('id-ID')}</td>
                          <td>
                            <div className="flex space-x-2">
                              <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Product Modal */}
      {showProductModal && (
        <div className="modal-backdrop" data-testid="product-modal">
          <div className="modal-content">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Add New Product</h2>
            </div>
            <form onSubmit={handleCreateProduct} className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Product Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={productForm.name}
                    onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                    required
                    data-testid="product-name-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">SKU</label>
                  <input
                    type="text"
                    className="form-input"
                    value={productForm.sku}
                    onChange={(e) => setProductForm({...productForm, sku: e.target.value})}
                    required
                    data-testid="product-sku-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    className="form-select"
                    value={productForm.category}
                    onChange={(e) => setProductForm({...productForm, category: e.target.value})}
                    required
                    data-testid="product-category-select"
                  >
                    <option value="">Select Category</option>
                    <option value="Running">Running</option>
                    <option value="Casual">Casual</option>
                    <option value="Basketball">Basketball</option>
                    <option value="Football">Football</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Size</label>
                  <select
                    className="form-select"
                    value={productForm.size}
                    onChange={(e) => setProductForm({...productForm, size: e.target.value})}
                    required
                    data-testid="product-size-select"
                  >
                    <option value="">Select Size</option>
                    {[38, 39, 40, 41, 42, 43, 44, 45].map(size => (
                      <option key={size} value={size}>{size}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
                  <select
                    className="form-select"
                    value={productForm.color}
                    onChange={(e) => setProductForm({...productForm, color: e.target.value})}
                    required
                    data-testid="product-color-select"
                  >
                    <option value="">Select Color</option>
                    <option value="Black">Black</option>
                    <option value="White">White</option>
                    <option value="Red">Red</option>
                    <option value="Blue">Blue</option>
                    <option value="Green">Green</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Unit Price</label>
                  <input
                    type="number"
                    className="form-input"
                    value={productForm.unit_price}
                    onChange={(e) => setProductForm({...productForm, unit_price: parseFloat(e.target.value) || 0})}
                    required
                    data-testid="product-price-input"
                  />
                </div>
              </div>
              
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  className="form-input"
                  rows="3"
                  value={productForm.description}
                  onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                  data-testid="product-description-input"
                />
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button 
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="btn-secondary"
                  data-testid="cancel-product-btn"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn-primary"
                  data-testid="save-product-btn"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Material Modal */}
      {showMaterialModal && (
        <div className="modal-backdrop" data-testid="material-modal">
          <div className="modal-content">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Add New Material</h2>
            </div>
            <form onSubmit={handleCreateMaterial} className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Material Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={materialForm.name}
                    onChange={(e) => setMaterialForm({...materialForm, name: e.target.value})}
                    required
                    data-testid="material-name-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">SKU</label>
                  <input
                    type="text"
                    className="form-input"
                    value={materialForm.sku}
                    onChange={(e) => setMaterialForm({...materialForm, sku: e.target.value})}
                    required
                    data-testid="material-sku-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                  <select
                    className="form-select"
                    value={materialForm.type}
                    onChange={(e) => setMaterialForm({...materialForm, type: e.target.value})}
                    required
                    data-testid="material-type-select"
                  >
                    <option value="raw_material">Raw Material</option>
                    <option value="finished_good">Finished Good</option>
                    <option value="work_in_progress">Work in Progress</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Unit</label>
                  <select
                    className="form-select"
                    value={materialForm.unit}
                    onChange={(e) => setMaterialForm({...materialForm, unit: e.target.value})}
                    required
                    data-testid="material-unit-select"
                  >
                    <option value="">Select Unit</option>
                    <option value="sqm">Square Meter</option>
                    <option value="meters">Meters</option>
                    <option value="pairs">Pairs</option>
                    <option value="pcs">Pieces</option>
                    <option value="kg">Kilograms</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Current Stock</label>
                  <input
                    type="number"
                    className="form-input"
                    value={materialForm.current_stock}
                    onChange={(e) => setMaterialForm({...materialForm, current_stock: parseInt(e.target.value) || 0})}
                    required
                    data-testid="material-current-stock-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Stock</label>
                  <input
                    type="number"
                    className="form-input"
                    value={materialForm.minimum_stock}
                    onChange={(e) => setMaterialForm({...materialForm, minimum_stock: parseInt(e.target.value) || 0})}
                    required
                    data-testid="material-minimum-stock-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Unit Cost</label>
                  <input
                    type="number"
                    className="form-input"
                    value={materialForm.unit_cost}
                    onChange={(e) => setMaterialForm({...materialForm, unit_cost: parseFloat(e.target.value) || 0})}
                    required
                    data-testid="material-unit-cost-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Supplier</label>
                  <input
                    type="text"
                    className="form-input"
                    value={materialForm.supplier}
                    onChange={(e) => setMaterialForm({...materialForm, supplier: e.target.value})}
                    required
                    data-testid="material-supplier-input"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button 
                  type="button"
                  onClick={() => setShowMaterialModal(false)}
                  className="btn-secondary"
                  data-testid="cancel-material-btn"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn-primary"
                  data-testid="save-material-btn"
                >
                  Save Material
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MasterData;