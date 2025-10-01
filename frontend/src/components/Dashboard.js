import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  ShoppingCart, 
  Factory, 
  Package, 
  Truck, 
  AlertTriangle, 
  TrendingUp,
  Users,
  DollarSign,
  RefreshCw
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = ({ data, onRefresh }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API}/dashboard/summary`);
      setDashboardData(response.data);
      if (onRefresh) onRefresh();
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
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
    const statusClasses = {
      draft: "status-draft",
      approved: "status-approved", 
      in_production: "status-in-production",
      completed: "status-completed",
      delivered: "status-delivered"
    };
    
    return <span className={statusClasses[status] || "status-draft"}>{status.replace('_', ' ')}</span>;
  };

  const StatCard = ({ title, value, icon: Icon, color, trend }) => (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 card-hover`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {trend && (
            <div className="flex items-center mt-2 text-sm">
              <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-green-600 font-medium">{trend}</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="spinner"></div>
          <span className="ml-2 text-gray-600">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen" data-testid="dashboard-container">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Shoe Manufacturing ERP Overview</p>
        </div>
        <button
          onClick={fetchDashboardData}
          className="btn-primary flex items-center space-x-2"
          data-testid="refresh-dashboard-btn"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Orders"
          value={dashboardData?.total_orders || 0}
          icon={ShoppingCart}
          color="bg-gradient-to-br from-blue-500 to-blue-600"
          trend="+12% vs last month"
        />
        <StatCard
          title="In Production"
          value={dashboardData?.orders_in_production || 0}
          icon={Factory}
          color="bg-gradient-to-br from-orange-500 to-orange-600"
          trend="+8% vs last week"
        />
        <StatCard
          title="Low Stock Items"
          value={dashboardData?.low_stock_materials || 0}
          icon={AlertTriangle}
          color="bg-gradient-to-br from-red-500 to-red-600"
        />
        <StatCard
          title="Pending Deliveries"
          value={dashboardData?.pending_deliveries || 0}
          icon={Truck}
          color="bg-gradient-to-br from-emerald-500 to-emerald-600"
          trend="+5% efficiency"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 card-hover">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <ShoppingCart className="w-5 h-5 mr-2 text-blue-600" />
              Recent Orders
            </h2>
          </div>
          <div className="p-6">
            {dashboardData?.recent_orders?.length > 0 ? (
              <div className="space-y-4">
                {dashboardData.recent_orders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{order.po_number}</p>
                      <p className="text-sm text-gray-600">{order.customer_name}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(order.order_date).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {formatCurrency(order.total_amount)}
                      </p>
                      {getStatusBadge(order.status)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <ShoppingCart className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No recent orders</p>
              </div>
            )}
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 card-hover">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
              Stock Alerts
            </h2>
          </div>
          <div className="p-6">
            {dashboardData?.low_stock_items?.length > 0 ? (
              <div className="space-y-4">
                {dashboardData.low_stock_items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-4 bg-red-50 border border-red-200 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-600">SKU: {item.sku}</p>
                      <p className="text-xs text-gray-500">Supplier: {item.supplier}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm">
                        <span className="stock-critical">{item.current_stock}</span>
                        <span className="text-gray-500"> / {item.minimum_stock} {item.unit}</span>
                      </p>
                      <span className="text-xs text-red-600 font-medium">Low Stock</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Package className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>All items are well stocked</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 card-hover">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button 
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors group"
              data-testid="quick-action-new-order"
            >
              <ShoppingCart className="w-8 h-8 mx-auto mb-2 text-gray-400 group-hover:text-blue-500" />
              <p className="text-sm font-medium text-gray-600 group-hover:text-blue-600">New Order</p>
            </button>
            
            <button 
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-orange-400 hover:bg-orange-50 transition-colors group"
              data-testid="quick-action-work-order"
            >
              <Factory className="w-8 h-8 mx-auto mb-2 text-gray-400 group-hover:text-orange-500" />
              <p className="text-sm font-medium text-gray-600 group-hover:text-orange-600">Work Order</p>
            </button>
            
            <button 
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-400 hover:bg-green-50 transition-colors group"
              data-testid="quick-action-stock-check"
            >
              <Package className="w-8 h-8 mx-auto mb-2 text-gray-400 group-hover:text-green-500" />
              <p className="text-sm font-medium text-gray-600 group-hover:text-green-600">Stock Check</p>
            </button>
            
            <button 
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-400 hover:bg-purple-50 transition-colors group"
              data-testid="quick-action-delivery"
            >
              <Truck className="w-8 h-8 mx-auto mb-2 text-gray-400 group-hover:text-purple-500" />
              <p className="text-sm font-medium text-gray-600 group-hover:text-purple-600">Schedule Delivery</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;