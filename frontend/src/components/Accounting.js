import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Calculator, 
  FileText, 
  CreditCard, 
  Banknote,
  TrendingUp,
  Plus,
  Search,
  CheckCircle,
  Clock,
  DollarSign
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Accounting = () => {
  const [activeTab, setActiveTab] = useState("invoices");
  const [invoices, setInvoices] = useState([]);
  const [customerPOs, setCustomerPOs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invoiceForm, setInvoiceForm] = useState({
    invoice_number: "", po_id: "", customer_name: "", 
    amount: 0, tax_amount: 0, total_amount: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [invoicesRes, posRes] = await Promise.all([
        axios.get(`${API}/invoices`),
        axios.get(`${API}/customer-pos`)
      ]);
      
      setInvoices(invoicesRes.data);
      setCustomerPOs(posRes.data.filter(po => po.status === 'delivered'));
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/invoices`, invoiceForm);
      setShowInvoiceModal(false);
      setInvoiceForm({
        invoice_number: "", po_id: "", customer_name: "", 
        amount: 0, tax_amount: 0, total_amount: 0
      });
      fetchData();
    } catch (error) {
      console.error("Error creating invoice:", error);
    }
  };

  const markInvoicePaid = async (invoiceId) => {
    try {
      await axios.put(`${API}/invoices/${invoiceId}/pay`);
      fetchData();
    } catch (error) {
      console.error("Error marking invoice as paid:", error);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { class: "status-pending", icon: Clock },
      paid: { class: "status-completed", icon: CheckCircle },
      overdue: { class: "status-cancelled", icon: Clock }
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

  const generateInvoiceNumber = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `INV-${year}${month}-${random}`;
  };

  // Mock financial data
  const financialSummary = {
    totalRevenue: 15750000000,
    totalAR: 3250000000,
    totalAP: 1850000000,
    netProfit: 2100000000
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen" data-testid="accounting-container">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Accounting & Finance</h1>
          <p className="text-gray-600 mt-1">Financial management and reporting</p>
        </div>
        <div className="flex space-x-3">
          <button className="btn-secondary">Generate Report</button>
          <button className="btn-primary">Export Ledger</button>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(financialSummary.totalRevenue)}</p>
              <p className="text-xs text-green-600 mt-1">+15% vs last month</p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Accounts Receivable</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(financialSummary.totalAR)}</p>
              <p className="text-xs text-orange-600 mt-1">Outstanding</p>
            </div>
            <CreditCard className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Accounts Payable</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(financialSummary.totalAP)}</p>
              <p className="text-xs text-red-600 mt-1">Due this month</p>
            </div>
            <Banknote className="w-8 h-8 text-orange-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Net Profit</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(financialSummary.netProfit)}</p>
              <p className="text-xs text-green-600 mt-1">This month</p>
            </div>
            <DollarSign className="w-8 h-8 text-emerald-500" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("invoices")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "invoices" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="invoices-tab"
          >
            <FileText className="w-4 h-4 inline mr-2" />
            Customer Invoices
          </button>
          <button
            onClick={() => setActiveTab("ar-payment")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "ar-payment" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="ar-payment-tab"
          >
            <CreditCard className="w-4 h-4 inline mr-2" />
            A/R Payment
          </button>
          <button
            onClick={() => setActiveTab("ap-payment")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "ap-payment" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="ap-payment-tab"
          >
            <Banknote className="w-4 h-4 inline mr-2" />
            A/P Payment
          </button>
          <button
            onClick={() => setActiveTab("general-ledger")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "general-ledger" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="general-ledger-tab"
          >
            <Calculator className="w-4 h-4 inline mr-2" />
            General Ledger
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
              {activeTab === "invoices" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search invoices..."
                        className="form-input pl-10 w-64"
                        data-testid="search-invoices-input"
                      />
                    </div>
                    
                    <button 
                      onClick={() => {
                        setInvoiceForm({...invoiceForm, invoice_number: generateInvoiceNumber()});
                        setShowInvoiceModal(true);
                      }}
                      className="btn-primary flex items-center space-x-2"
                      data-testid="create-invoice-btn"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Create Invoice</span>
                    </button>
                  </div>

                  {/* Ready to Invoice Orders */}
                  <div className="mb-6">
                    <h3 className="text-md font-medium text-gray-900 mb-4">Ready to Invoice (Delivered Orders)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {customerPOs.map((po) => (
                        <div key={po.id} className="bg-green-50 border border-green-200 rounded-lg p-4">
                          <h4 className="font-medium text-green-900">{po.po_number}</h4>
                          <p className="text-sm text-green-700">Customer: {po.customer_name}</p>
                          <p className="text-sm text-green-700">Amount: {formatCurrency(po.total_amount)}</p>
                          <button 
                            onClick={() => {
                              const taxAmount = po.total_amount * 0.11; // 11% PPN
                              setInvoiceForm({
                                invoice_number: generateInvoiceNumber(),
                                po_id: po.id,
                                customer_name: po.customer_name,
                                amount: po.total_amount,
                                tax_amount: taxAmount,
                                total_amount: po.total_amount + taxAmount
                              });
                              setShowInvoiceModal(true);
                            }}
                            className="btn-primary text-xs mt-2 w-full"
                            data-testid={`create-invoice-from-po-${po.id}`}
                          >
                            Create Invoice
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="table-container">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Invoice Number</th>
                          <th>Customer</th>
                          <th>PO Reference</th>
                          <th>Amount</th>
                          <th>Tax</th>
                          <th>Total</th>
                          <th>Status</th>
                          <th>Created Date</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoices.map((invoice) => (
                          <tr key={invoice.id}>
                            <td className="font-medium">{invoice.invoice_number}</td>
                            <td>{invoice.customer_name}</td>
                            <td>{invoice.po_id}</td>
                            <td>{formatCurrency(invoice.amount)}</td>
                            <td>{formatCurrency(invoice.tax_amount)}</td>
                            <td className="font-medium">{formatCurrency(invoice.total_amount)}</td>
                            <td>{getStatusBadge(invoice.status)}</td>
                            <td>{new Date(invoice.created_at).toLocaleDateString('id-ID')}</td>
                            <td>
                              <div className="flex space-x-2">
                                {invoice.status === 'pending' && (
                                  <button 
                                    onClick={() => markInvoicePaid(invoice.id)}
                                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                                    title="Mark as Paid"
                                    data-testid={`mark-paid-${invoice.id}`}
                                  >
                                    <CheckCircle className="w-4 h-4" />
                                  </button>
                                )}
                                <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                                  <FileText className="w-4 h-4" />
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

              {activeTab === "ar-payment" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">Customer Payments (A/R)</h2>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Outstanding Invoices */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h3 className="font-medium text-gray-900 mb-4">Outstanding Invoices</h3>
                      <div className="space-y-3">
                        {invoices.filter(inv => inv.status === 'pending').map((invoice) => (
                          <div key={invoice.id} className="flex justify-between items-center p-3 bg-yellow-50 border border-yellow-200 rounded">
                            <div>
                              <p className="font-medium text-gray-900">{invoice.invoice_number}</p>
                              <p className="text-sm text-gray-600">{invoice.customer_name}</p>
                              <p className="text-xs text-gray-500">Due: {new Date(Date.now() + 30*24*60*60*1000).toLocaleDateString('id-ID')}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-gray-900">{formatCurrency(invoice.total_amount)}</p>
                              <button 
                                onClick={() => markInvoicePaid(invoice.id)}
                                className="text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700"
                              >
                                Mark Paid
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recent Payments */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h3 className="font-medium text-gray-900 mb-4">Recent Payments</h3>
                      <div className="space-y-3">
                        {invoices.filter(inv => inv.status === 'paid').slice(0, 5).map((invoice) => (
                          <div key={invoice.id} className="flex justify-between items-center p-3 bg-green-50 border border-green-200 rounded">
                            <div>
                              <p className="font-medium text-gray-900">{invoice.invoice_number}</p>
                              <p className="text-sm text-gray-600">{invoice.customer_name}</p>
                              <p className="text-xs text-gray-500">Paid: {new Date(invoice.created_at).toLocaleDateString('id-ID')}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-gray-900">{formatCurrency(invoice.total_amount)}</p>
                              <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">Paid</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "ap-payment" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">Vendor Payments (A/P)</h2>
                    <button className="btn-primary">Record Payment</button>
                  </div>

                  <div className="table-container">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Vendor</th>
                          <th>Invoice Number</th>
                          <th>Amount</th>
                          <th>Due Date</th>
                          <th>Status</th>
                          <th>Days Overdue</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="font-medium">PT Kulit Nusantara</td>
                          <td>VND-INV-001</td>
                          <td>{formatCurrency(18750000)}</td>
                          <td>{new Date(Date.now() + 5*24*60*60*1000).toLocaleDateString('id-ID')}</td>
                          <td><span className="status-pending">Due Soon</span></td>
                          <td>-</td>
                          <td>
                            <button className="btn-primary text-xs">Pay Now</button>
                          </td>
                        </tr>
                        <tr>
                          <td className="font-medium">CV Karet Jaya</td>
                          <td>VND-INV-002</td>
                          <td>{formatCurrency(7500000)}</td>
                          <td>{new Date(Date.now() - 2*24*60*60*1000).toLocaleDateString('id-ID')}</td>
                          <td><span className="status-cancelled">Overdue</span></td>
                          <td className="text-red-600 font-medium">2 days</td>
                          <td>
                            <button className="btn-danger text-xs">Pay Urgent</button>
                          </td>
                        </tr>
                        <tr>
                          <td className="font-medium">Tekstil Maju</td>
                          <td>VND-INV-003</td>
                          <td>{formatCurrency(3500000)}</td>
                          <td>{new Date(Date.now() - 10*24*60*60*1000).toLocaleDateString('id-ID')}</td>
                          <td><span className="status-completed">Paid</span></td>
                          <td>-</td>
                          <td>
                            <button className="btn-secondary text-xs">View Receipt</button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "general-ledger" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900">General Ledger</h2>
                    <div className="flex space-x-3">
                      <button className="btn-secondary">Trial Balance</button>
                      <button className="btn-primary">Post Entries</button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    {/* P&L Summary */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h3 className="font-medium text-gray-900 mb-4">Profit & Loss (This Month)</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                          <span className="font-medium text-green-600">Revenue</span>
                          <span className="font-bold text-green-600">{formatCurrency(15750000000)}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                          <span className="text-gray-600">Cost of Goods Sold</span>
                          <span className="text-red-600">{formatCurrency(9450000000)}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                          <span className="font-medium text-gray-700">Gross Profit</span>
                          <span className="font-medium text-gray-900">{formatCurrency(6300000000)}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                          <span className="text-gray-600">Operating Expenses</span>
                          <span className="text-red-600">{formatCurrency(4200000000)}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-t border-gray-200">
                          <span className="font-bold text-gray-900">Net Profit</span>
                          <span className="font-bold text-green-600">{formatCurrency(2100000000)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Balance Sheet Summary */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h3 className="font-medium text-gray-900 mb-4">Balance Sheet Summary</h3>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-medium text-gray-700 mb-2">Assets</h4>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Cash & Bank</span>
                              <span>{formatCurrency(5250000000)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Accounts Receivable</span>
                              <span>{formatCurrency(3250000000)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Inventory</span>
                              <span>{formatCurrency(8750000000)}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div>
                          <h4 className="font-medium text-gray-700 mb-2">Liabilities</h4>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Accounts Payable</span>
                              <span>{formatCurrency(1850000000)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Loans Payable</span>
                              <span>{formatCurrency(2500000000)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="table-container">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Account</th>
                          <th>Description</th>
                          <th>Debit</th>
                          <th>Credit</th>
                          <th>Balance</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>{new Date().toLocaleDateString('id-ID')}</td>
                          <td>Sales Revenue</td>
                          <td>Invoice INV-202411-001 - Nike Indonesia</td>
                          <td>-</td>
                          <td className="text-green-600">{formatCurrency(425000000)}</td>
                          <td>{formatCurrency(15750000000)}</td>
                        </tr>
                        <tr>
                          <td>{new Date().toLocaleDateString('id-ID')}</td>
                          <td>Cost of Goods Sold</td>
                          <td>Production cost allocation</td>
                          <td className="text-red-600">{formatCurrency(255000000)}</td>
                          <td>-</td>
                          <td>{formatCurrency(9450000000)}</td>
                        </tr>
                        <tr>
                          <td>{new Date(Date.now() - 24*60*60*1000).toLocaleDateString('id-ID')}</td>
                          <td>Accounts Payable</td>
                          <td>Payment to PT Kulit Nusantara</td>
                          <td>-</td>
                          <td className="text-red-600">{formatCurrency(18750000)}</td>
                          <td>{formatCurrency(1850000000)}</td>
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

      {/* Invoice Modal */}
      {showInvoiceModal && (
        <div className="modal-backdrop" data-testid="invoice-modal">
          <div className="modal-content">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Create Invoice</h2>
            </div>
            <form onSubmit={handleCreateInvoice} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Invoice Number</label>
                  <input
                    type="text"
                    className="form-input"
                    value={invoiceForm.invoice_number}
                    onChange={(e) => setInvoiceForm({...invoiceForm, invoice_number: e.target.value})}
                    required
                    data-testid="invoice-number-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">PO ID</label>
                  <input
                    type="text"
                    className="form-input"
                    value={invoiceForm.po_id}
                    onChange={(e) => setInvoiceForm({...invoiceForm, po_id: e.target.value})}
                    required
                    data-testid="invoice-po-id-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Customer Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={invoiceForm.customer_name}
                    onChange={(e) => setInvoiceForm({...invoiceForm, customer_name: e.target.value})}
                    required
                    data-testid="invoice-customer-name-input"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Amount</label>
                    <input
                      type="number"
                      className="form-input"
                      value={invoiceForm.amount}
                      onChange={(e) => {
                        const amount = parseFloat(e.target.value) || 0;
                        const taxAmount = amount * 0.11; // 11% PPN
                        setInvoiceForm({
                          ...invoiceForm, 
                          amount: amount,
                          tax_amount: taxAmount,
                          total_amount: amount + taxAmount
                        });
                      }}
                      required
                      data-testid="invoice-amount-input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tax Amount (11%)</label>
                    <input
                      type="number"
                      className="form-input bg-gray-50"
                      value={invoiceForm.tax_amount}
                      readOnly
                      data-testid="invoice-tax-amount-input"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Total Amount</label>
                  <input
                    type="number"
                    className="form-input bg-gray-50 font-bold"
                    value={invoiceForm.total_amount}
                    readOnly
                    data-testid="invoice-total-amount-input"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button 
                  type="button"
                  onClick={() => setShowInvoiceModal(false)}
                  className="btn-secondary"
                  data-testid="cancel-invoice-btn"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn-primary"
                  data-testid="save-invoice-btn"
                >
                  Create Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Accounting;