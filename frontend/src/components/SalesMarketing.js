import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Plus, 
  Search, 
  Filter, 
  Edit3, 
  Eye, 
  CheckCircle,
  Clock,
  Users,
  FileText,
  AlertCircle
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SalesMarketing = () => {
  const [activeTab, setActiveTab] = useState("customers");
  const [customers, setCustomers] = useState([]);
  const [customerPOs, setCustomerPOs] = useState([]);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showPOModal, setShowPOModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Form states
  const [customerForm, setCustomerForm] = useState({
    name: "", email: "", phone: "", address: ""
  });
  const [poForm, setPOForm] = useState({
    po_number: "", customer_id: "", customer_name: "", 
    items: [{ product: "", quantity: 0, price: 0 }],
    delivery_date: ""
  });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === "customers") {
        const response = await axios.get(`${API}/customers`);
        setCustomers(response.data);
      } else if (activeTab === "orders") {
        const response = await axios.get(`${API}/customer-pos`);
        setCustomerPOs(response.data);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/customers`, customerForm);
      setShowCustomerModal(false);
      setCustomerForm({ name: "", email: "", phone: "", address: "" });
      fetchData();
    } catch (error) {
      console.error("Error creating customer:", error);
    }
  };

  const handleCreatePO = async (e) => {
    e.preventDefault();
    try {
      const totalAmount = poForm.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
      const poData = {
        ...poForm,
        total_amount: totalAmount,
        delivery_date: poForm.delivery_date ? new Date(poForm.delivery_date) : null
      };
      await axios.post(`${API}/customer-pos`, poData);
      setShowPOModal(false);
      setPOForm({
        po_number: "", customer_id: "", customer_name: "", 
        items: [{ product: "", quantity: 0, price: 0 }],
        delivery_date: ""
      });
      fetchData();
    } catch (error) {
      console.error("Error creating PO:", error);
    }
  };

  const updatePOStatus = async (poId, status) => {
    try {
      await axios.put(`${API}/customer-pos/${poId}/status?status=${status}`);
      fetchData();
    } catch (error) {
      console.error("Error updating PO status:", error);
    }
  };

  const addPOItem = () => {
    setPOForm({
      ...poForm,
      items: [...poForm.items, { product: "", quantity: 0, price: 0 }]
    });
  };

  const removePOItem = (index) => {
    const newItems = poForm.items.filter((_, i) => i !== index);
    setPOForm({ ...poForm, items: newItems });
  };

  const updatePOItem = (index, field, value) => {
    const newItems = [...poForm.items];
    newItems[index][field] = value;
    setPOForm({ ...poForm, items: newItems });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      draft: "status-draft",
      approved: "status-approved", 
      in_production: "status-in-production",
      completed: "status-completed",
      delivered: "status-delivered"
    };
    
    return <span className={statusClasses[status] || "status-draft"}>{status.replace('_', ' ')}</span>;
  };

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPOs = customerPOs.filter(po =>
    po.po_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    po.customer_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 bg-gray-50 min-h-screen" data-testid="sales-marketing-container">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Sales & Marketing</h1>
          <p className="text-gray-600 mt-1">Manage customers and purchase orders</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("customers")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "customers" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="customers-tab"
          >
            <Users className="w-4 h-4 inline mr-2" />
            Customer Master Data
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "orders" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="orders-tab"
          >
            <FileText className="w-4 h-4 inline mr-2" />
            Customer PO & OVR
          </button>
        </div>

        <div className="p-6">
          {/* Search and Actions */}
          <div className="flex items-center justify-between mb-6">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder={activeTab === "customers" ? "Search customers..." : "Search POs..."}
                className="form-input pl-10 w-64"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                data-testid="search-input"
              />
            </div>
            
            <div className="flex space-x-3">
              <button className="btn-secondary flex items-center space-x-2">
                <Filter className="w-4 h-4" />
                <span>Filter</span>
              </button>
              <button 
                onClick={() => activeTab === "customers" ? setShowCustomerModal(true) : setShowPOModal(true)}
                className="btn-primary flex items-center space-x-2"
                data-testid={activeTab === "customers" ? "add-customer-btn" : "add-po-btn"}
              >
                <Plus className="w-4 h-4" />
                <span>{activeTab === "customers" ? "Add Customer" : "Create PO"}</span>
              </button>
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="spinner"></div>
              <span className="ml-2 text-gray-600">Loading...</span>
            </div>
          ) : (
            <>
              {activeTab === "customers" && (
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Customer Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Address</th>
                        <th>Created Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCustomers.map((customer) => (
                        <tr key={customer.id}>
                          <td className="font-medium">{customer.name}</td>
                          <td>{customer.email}</td>
                          <td>{customer.phone}</td>
                          <td>{customer.address}</td>
                          <td>{new Date(customer.created_at).toLocaleDateString('id-ID')}</td>
                          <td>
                            <div className="flex space-x-2">
                              <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                                <Eye className="w-4 h-4" />
                              </button>
                              <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                                <Edit3 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === "orders" && (
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>PO Number</th>
                        <th>Customer</th>
                        <th>Order Date</th>
                        <th>Delivery Date</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPOs.map((po) => (
                        <tr key={po.id}>
                          <td className="font-medium">{po.po_number}</td>
                          <td>{po.customer_name}</td>
                          <td>{new Date(po.order_date).toLocaleDateString('id-ID')}</td>
                          <td>{po.delivery_date ? new Date(po.delivery_date).toLocaleDateString('id-ID') : '-'}</td>
                          <td>{formatCurrency(po.total_amount)}</td>
                          <td>{getStatusBadge(po.status)}</td>
                          <td>
                            <div className="flex space-x-2">
                              {po.status === 'draft' && (
                                <button 
                                  onClick={() => updatePOStatus(po.id, 'approved')}
                                  className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                                  title="Approve PO"
                                  data-testid={`approve-po-${po.id}`}
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                              )}
                              <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                                <Eye className="w-4 h-4" />
                              </button>
                              <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                                <Edit3 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Customer Modal */}
      {showCustomerModal && (
        <div className="modal-backdrop" data-testid="customer-modal">
          <div className="modal-content max-w-lg">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Add New Customer</h2>
            </div>
            <form onSubmit={handleCreateCustomer} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Customer Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={customerForm.name}
                    onChange={(e) => setCustomerForm({...customerForm, name: e.target.value})}
                    required
                    data-testid="customer-name-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    className="form-input"
                    value={customerForm.email}
                    onChange={(e) => setCustomerForm({...customerForm, email: e.target.value})}
                    required
                    data-testid="customer-email-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                  <input
                    type="text"
                    className="form-input"
                    value={customerForm.phone}
                    onChange={(e) => setCustomerForm({...customerForm, phone: e.target.value})}
                    required
                    data-testid="customer-phone-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                  <textarea
                    className="form-input"
                    rows="3"
                    value={customerForm.address}
                    onChange={(e) => setCustomerForm({...customerForm, address: e.target.value})}
                    required
                    data-testid="customer-address-input"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button 
                  type="button"
                  onClick={() => setShowCustomerModal(false)}
                  className="btn-secondary"
                  data-testid="cancel-customer-btn"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn-primary"
                  data-testid="save-customer-btn"
                >
                  Save Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PO Modal */}
      {showPOModal && (
        <div className="modal-backdrop" data-testid="po-modal">
          <div className="modal-content max-w-4xl">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Create Purchase Order</h2>
            </div>
            <form onSubmit={handleCreatePO} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">PO Number</label>
                  <input
                    type="text"
                    className="form-input"
                    value={poForm.po_number}
                    onChange={(e) => setPOForm({...poForm, po_number: e.target.value})}
                    required
                    data-testid="po-number-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Customer Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={poForm.customer_name}
                    onChange={(e) => setPOForm({...poForm, customer_name: e.target.value})}
                    required
                    data-testid="po-customer-name-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Customer ID</label>
                  <input
                    type="text"
                    className="form-input"
                    value={poForm.customer_id}
                    onChange={(e) => setPOForm({...poForm, customer_id: e.target.value})}
                    required
                    data-testid="po-customer-id-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={poForm.delivery_date}
                    onChange={(e) => setPOForm({...poForm, delivery_date: e.target.value})}
                    data-testid="po-delivery-date-input"
                  />
                </div>
              </div>

              {/* Items */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Order Items</h3>
                  <button 
                    type="button" 
                    onClick={addPOItem}
                    className="btn-primary"
                    data-testid="add-po-item-btn"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Item
                  </button>
                </div>
                
                <div className="space-y-4">
                  {poForm.items.map((item, index) => (
                    <div key={index} className="flex space-x-4 items-end p-4 border border-gray-200 rounded-lg">
                      <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Product</label>
                        <input
                          type="text"
                          className="form-input"
                          value={item.product}
                          onChange={(e) => updatePOItem(index, 'product', e.target.value)}
                          required
                          data-testid={`po-item-product-${index}`}
                        />
                      </div>
                      <div className="w-24">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
                        <input
                          type="number"
                          className="form-input"
                          value={item.quantity}
                          onChange={(e) => updatePOItem(index, 'quantity', parseInt(e.target.value) || 0)}
                          required
                          data-testid={`po-item-quantity-${index}`}
                        />
                      </div>
                      <div className="w-32">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Price</label>
                        <input
                          type="number"
                          className="form-input"
                          value={item.price}
                          onChange={(e) => updatePOItem(index, 'price', parseFloat(e.target.value) || 0)}
                          required
                          data-testid={`po-item-price-${index}`}
                        />
                      </div>
                      <div className="w-32">
                        <p className="text-sm text-gray-600 mb-2">Subtotal</p>
                        <p className="font-medium text-gray-900">{formatCurrency(item.quantity * item.price)}</p>
                      </div>
                      {poForm.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removePOItem(index)}
                          className="btn-danger h-10"
                          data-testid={`remove-po-item-${index}`}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-medium text-gray-900">Total Amount:</span>
                    <span className="text-xl font-bold text-gray-900">
                      {formatCurrency(poForm.items.reduce((sum, item) => sum + (item.quantity * item.price), 0))}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button 
                  type="button"
                  onClick={() => setShowPOModal(false)}
                  className="btn-secondary"
                  data-testid="cancel-po-btn"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn-primary"
                  data-testid="save-po-btn"
                >
                  Create PO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesMarketing;