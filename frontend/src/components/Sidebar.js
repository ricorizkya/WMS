import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  Users, 
  ClipboardList, 
  Factory, 
  Package, 
  Truck, 
  ShoppingCart, 
  Calculator, 
  Database, 
  FileText,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Menu
} from "lucide-react";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { icon: Users, label: "Sales & Marketing", path: "/sales" },
  { icon: ClipboardList, label: "Production Planning", path: "/planning" },
  { icon: Factory, label: "Production", path: "/production" },
  { icon: MapPin, label: "Route Card", path: "/route-card" },
  { icon: Package, label: "Warehouse", path: "/warehouse" },
  { icon: Truck, label: "Logistics", path: "/logistics" },
  { icon: ShoppingCart, label: "Purchasing", path: "/purchasing" },
  { icon: Calculator, label: "Accounting", path: "/accounting" },
  { icon: Database, label: "Master Data", path: "/master-data" },
  { icon: FileText, label: "Reports", path: "/reports" }
];

const Sidebar = ({ collapsed, onToggle }) => {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile menu button */}
      <button
        className="fixed top-4 left-4 z-50 md:hidden bg-white p-2 rounded-lg shadow-lg border"
        onClick={() => setMobileOpen(!mobileOpen)}
        data-testid="mobile-menu-button"
      >
        <Menu size={20} />
      </button>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed left-0 top-0 h-full bg-white border-r border-gray-200 shadow-sm z-40 sidebar-transition
        ${collapsed ? 'w-16' : 'w-64'}
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          {!collapsed && (
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Factory className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Shoe ERP</h1>
                <p className="text-xs text-gray-500">Manufacturing System</p>
              </div>
            </div>
          )}
          
          <button
            onClick={onToggle}
            className="hidden md:flex p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            data-testid="sidebar-toggle"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-2 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`
                  flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 group
                  ${isActive 
                    ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-600' 
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }
                `}
                data-testid={`nav-${item.path.replace('/', '')}`}
              >
                <Icon 
                  size={20} 
                  className={`
                    ${collapsed ? 'mx-auto' : 'mr-3'}
                    ${isActive ? 'text-blue-600' : 'text-gray-500 group-hover:text-gray-700'}
                  `} 
                />
                {!collapsed && (
                  <span className="font-medium text-sm">{item.label}</span>
                )}
                
                {/* Active indicator */}
                {isActive && !collapsed && (
                  <div className="ml-auto w-1.5 h-1.5 bg-blue-600 rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-gray-50">
            <div className="text-xs text-gray-500 text-center">
              <p className="font-medium">Shoe Manufacturing ERP</p>
              <p>Version 1.0.0</p>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Sidebar;