import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  FileText, 
  BarChart3, 
  TrendingUp, 
  Download,
  Calendar,
  Filter,
  Eye,
  PieChart,
  LineChart
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Reports = () => {
  const [activeTab, setActiveTab] = useState("sales");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [loading, setLoading] = useState(false);

  // Mock report data
  const reportData = {
    sales: {
      totalOrders: 45,
      totalRevenue: 15750000000,
      averageOrderValue: 350000000,
      topCustomer: "Nike Indonesia",
      ordersByMonth: [8, 12, 15, 18, 22, 25, 28, 32, 35, 38, 42, 45]
    },
    production: {
      totalProduced: 2850,
      efficiency: 87,
      defectRate: 2.3,
      onTimeDelivery: 94,
      productionByLine: {
        "Line A": 950,
        "Line B": 890,
        "Line C": 1010
      }
    },
    warehouse: {
      totalSKUs: 156,
      stockValue: 8750000000,
      lowStockItems: 8,
      stockTurnover: 6.2,
      topMovingItems: ["Running Shoes Pro", "Casual Sneakers", "Basketball Elite"]
    },
    financial: {
      revenue: 15750000000,
      cogs: 9450000000,
      grossProfit: 6300000000,
      netProfit: 2100000000,
      grossMargin: 40,
      netMargin: 13.3
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatPercentage = (value) => {
    return `${value.toFixed(1)}%`;
  };

  const exportReport = (reportType) => {
    console.log(`Exporting ${reportType} report...`);
    // Mock export functionality
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen" data-testid="reports-container">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-600 mt-1">Business intelligence and performance monitoring</p>
        </div>
        <div className="flex space-x-3">
          <button className="btn-secondary flex items-center space-x-2">
            <Calendar className="w-4 h-4" />
            <span>Date Range</span>
          </button>
          <button className="btn-primary flex items-center space-x-2">
            <Download className="w-4 h-4" />
            <span>Export All</span>
          </button>
        </div>
      </div>

      {/* Date Filter */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Report Period:</span>
          </div>
          <div className="flex space-x-2">
            <input
              type="date"
              className="form-input text-sm"
              value={dateRange.start}
              onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
              data-testid="start-date-input"
            />
            <span className="text-gray-500 self-center">to</span>
            <input
              type="date"
              className="form-input text-sm"
              value={dateRange.end}
              onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
              data-testid="end-date-input"
            />
          </div>
          <button className="btn-primary text-sm">Apply Filter</button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("sales")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "sales" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="sales-reports-tab"
          >
            <BarChart3 className="w-4 h-4 inline mr-2" />
            Sales Reports
          </button>
          <button
            onClick={() => setActiveTab("production")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "production" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="production-reports-tab"
          >
            <TrendingUp className="w-4 h-4 inline mr-2" />
            Production Reports
          </button>
          <button
            onClick={() => setActiveTab("warehouse")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "warehouse" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="warehouse-reports-tab"
          >
            <PieChart className="w-4 h-4 inline mr-2" />
            Warehouse Reports
          </button>
          <button
            onClick={() => setActiveTab("financial")}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === "financial" 
                ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50" 
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
            data-testid="financial-reports-tab"
          >
            <LineChart className="w-4 h-4 inline mr-2" />
            Financial Reports
          </button>
        </div>

        <div className="p-6">
          {activeTab === "sales" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Sales Performance</h2>
                <button 
                  onClick={() => exportReport('sales')}
                  className="btn-primary flex items-center space-x-2"
                  data-testid="export-sales-btn"
                >
                  <Download className="w-4 h-4" />
                  <span>Export Sales Report</span>
                </button>
              </div>

              {/* Sales Metrics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-600 mb-1">Total Orders</p>
                      <p className="text-2xl font-bold text-blue-900">{reportData.sales.totalOrders}</p>
                      <p className="text-xs text-blue-600 mt-1">+12% vs last month</p>
                    </div>
                    <BarChart3 className="w-8 h-8 text-blue-500" />
                  </div>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-600 mb-1">Total Revenue</p>
                      <p className="text-2xl font-bold text-green-900">{formatCurrency(reportData.sales.totalRevenue)}</p>
                      <p className="text-xs text-green-600 mt-1">+18% vs last month</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-500" />
                  </div>
                </div>

                <div className="bg-orange-50 border border-orange-200 rounded-xl p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-orange-600 mb-1">Avg Order Value</p>
                      <p className="text-2xl font-bold text-orange-900">{formatCurrency(reportData.sales.averageOrderValue)}</p>
                      <p className="text-xs text-orange-600 mt-1">+5% vs last month</p>
                    </div>
                    <PieChart className="w-8 h-8 text-orange-500" />
                  </div>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-purple-600 mb-1">Top Customer</p>
                      <p className="text-lg font-bold text-purple-900">{reportData.sales.topCustomer}</p>
                      <p className="text-xs text-purple-600 mt-1">42% of total sales</p>
                    </div>
                    <Eye className="w-8 h-8 text-purple-500" />
                  </div>
                </div>
              </div>

              {/* Sales Chart Placeholder */}
              <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
                <h3 className="font-medium text-gray-900 mb-4">Monthly Sales Trend</h3>
                <div className="h-64 flex items-end justify-between space-x-2">
                  {reportData.sales.ordersByMonth.map((orders, index) => (
                    <div key={index} className="flex-1 bg-blue-100 rounded-t flex items-end justify-center" style={{height: `${(orders/50)*100}%`}}>
                      <span className="text-xs text-blue-800 mb-2">{orders}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-2 text-xs text-gray-600">
                  {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month) => (
                    <span key={month}>{month}</span>
                  ))}
                </div>
              </div>

              {/* Top Customers Table */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="font-medium text-gray-900 mb-4">Top Customers by Revenue</h3>
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Orders</th>
                        <th>Revenue</th>
                        <th>Avg Order</th>
                        <th>Growth</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="font-medium">Nike Indonesia</td>
                        <td>18</td>
                        <td>{formatCurrency(6825000000)}</td>
                        <td>{formatCurrency(379166667)}</td>
                        <td className="text-green-600">+24%</td>
                      </tr>
                      <tr>
                        <td className="font-medium">Adidas Asia Pacific</td>
                        <td>12</td>
                        <td>{formatCurrency(4320000000)}</td>
                        <td>{formatCurrency(360000000)}</td>
                        <td className="text-green-600">+15%</td>
                      </tr>
                      <tr>
                        <td className="font-medium">Local Distributor A</td>
                        <td>15</td>
                        <td>{formatCurrency(4605000000)}</td>
                        <td>{formatCurrency(307000000)}</td>
                        <td className="text-green-600">+8%</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === "production" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Production Analytics</h2>
                <button 
                  onClick={() => exportReport('production')}
                  className="btn-primary flex items-center space-x-2"
                  data-testid="export-production-btn"
                >
                  <Download className="w-4 h-4" />
                  <span>Export Production Report</span>
                </button>
              </div>

              {/* Production Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white border border-gray-200 rounded-xl p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Total Produced</p>
                      <p className="text-2xl font-bold text-gray-900">{reportData.production.totalProduced.toLocaleString()}</p>
                      <p className="text-xs text-green-600 mt-1">+8% vs last month</p>
                    </div>
                    <BarChart3 className="w-8 h-8 text-blue-500" />
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Efficiency Rate</p>
                      <p className="text-2xl font-bold text-gray-900">{formatPercentage(reportData.production.efficiency)}</p>
                      <p className="text-xs text-green-600 mt-1">+2% vs last month</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-500" />
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Defect Rate</p>
                      <p className="text-2xl font-bold text-gray-900">{formatPercentage(reportData.production.defectRate)}</p>
                      <p className="text-xs text-red-600 mt-1">-0.5% vs last month</p>
                    </div>
                    <PieChart className="w-8 h-8 text-red-500" />
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">On-Time Delivery</p>
                      <p className="text-2xl font-bold text-gray-900">{formatPercentage(reportData.production.onTimeDelivery)}</p>
                      <p className="text-xs text-green-600 mt-1">+3% vs last month</p>
                    </div>
                    <LineChart className="w-8 h-8 text-emerald-500" />
                  </div>
                </div>
              </div>

              {/* Production by Line */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="font-medium text-gray-900 mb-4">Production by Line</h3>
                <div className="space-y-4">
                  {Object.entries(reportData.production.productionByLine).map(([line, production]) => (
                    <div key={line} className="flex items-center justify-between">
                      <span className="font-medium text-gray-900">{line}</span>
                      <div className="flex items-center space-x-3">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-500 h-2 rounded-full"
                            style={{width: `${(production/1010)*100}%`}}
                          />
                        </div>
                        <span className="font-medium text-gray-900 w-20 text-right">{production.toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "warehouse" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Inventory Analytics</h2>
                <button 
                  onClick={() => exportReport('warehouse')}
                  className="btn-primary flex items-center space-x-2"
                  data-testid="export-warehouse-btn"
                >
                  <Download className="w-4 h-4" />
                  <span>Export Warehouse Report</span>
                </button>
              </div>

              {/* Warehouse Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white border border-gray-200 rounded-xl p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Total SKUs</p>
                      <p className="text-2xl font-bold text-gray-900">{reportData.warehouse.totalSKUs}</p>
                    </div>
                    <BarChart3 className="w-8 h-8 text-blue-500" />
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Stock Value</p>
                      <p className="text-2xl font-bold text-gray-900">{formatCurrency(reportData.warehouse.stockValue)}</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-500" />
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Low Stock Items</p>
                      <p className="text-2xl font-bold text-red-600">{reportData.warehouse.lowStockItems}</p>
                    </div>
                    <PieChart className="w-8 h-8 text-red-500" />
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Stock Turnover</p>
                      <p className="text-2xl font-bold text-gray-900">{reportData.warehouse.stockTurnover}x</p>
                    </div>
                    <LineChart className="w-8 h-8 text-emerald-500" />
                  </div>
                </div>
              </div>

              {/* Top Moving Items */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="font-medium text-gray-900 mb-4">Top Moving Items</h3>
                <div className="space-y-3">
                  {reportData.warehouse.topMovingItems.map((item, index) => (
                    <div key={item} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <div className="flex items-center space-x-3">
                        <span className="bg-blue-100 text-blue-800 w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </span>
                        <span className="font-medium text-gray-900">{item}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-gray-900">{890 - (index * 50)} units</p>
                        <p className="text-sm text-gray-600">This month</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "financial" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Financial Performance</h2>
                <button 
                  onClick={() => exportReport('financial')}
                  className="btn-primary flex items-center space-x-2"
                  data-testid="export-financial-btn"
                >
                  <Download className="w-4 h-4" />
                  <span>Export Financial Report</span>
                </button>
              </div>

              {/* Financial Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-600 mb-1">Revenue</p>
                      <p className="text-2xl font-bold text-green-900">{formatCurrency(reportData.financial.revenue)}</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-500" />
                  </div>
                </div>

                <div className="bg-red-50 border border-red-200 rounded-xl p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-red-600 mb-1">COGS</p>
                      <p className="text-2xl font-bold text-red-900">{formatCurrency(reportData.financial.cogs)}</p>
                    </div>
                    <BarChart3 className="w-8 h-8 text-red-500" />
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-600 mb-1">Gross Profit</p>
                      <p className="text-2xl font-bold text-blue-900">{formatCurrency(reportData.financial.grossProfit)}</p>
                    </div>
                    <PieChart className="w-8 h-8 text-blue-500" />
                  </div>
                </div>

                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-emerald-600 mb-1">Net Profit</p>
                      <p className="text-2xl font-bold text-emerald-900">{formatCurrency(reportData.financial.netProfit)}</p>
                    </div>
                    <LineChart className="w-8 h-8 text-emerald-500" />
                  </div>
                </div>
              </div>

              {/* Profitability Analysis */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="font-medium text-gray-900 mb-4">Profitability Ratios</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Gross Margin:</span>
                      <span className="font-bold text-gray-900">{formatPercentage(reportData.financial.grossMargin)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Net Margin:</span>
                      <span className="font-bold text-gray-900">{formatPercentage(reportData.financial.netMargin)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">ROI:</span>
                      <span className="font-bold text-green-600">22.5%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">ROE:</span>
                      <span className="font-bold text-green-600">18.3%</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="font-medium text-gray-900 mb-4">Cash Flow Summary</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Operating Cash Flow:</span>
                      <span className="font-bold text-green-600">{formatCurrency(2850000000)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Investing Cash Flow:</span>
                      <span className="font-bold text-red-600">{formatCurrency(-750000000)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Financing Cash Flow:</span>
                      <span className="font-bold text-red-600">{formatCurrency(-450000000)}</span>
                    </div>
                    <div className="flex justify-between items-center border-t pt-2">
                      <span className="font-medium text-gray-900">Net Cash Flow:</span>
                      <span className="font-bold text-green-600">{formatCurrency(1650000000)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;