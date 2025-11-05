import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  MapPin, 
  Package, 
  Factory, 
  Truck,
  CheckCircle,
  Clock,
  ArrowRight,
  Eye,
  FileText,
  Printer,
  Zap,
  Archive
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const RouteCard = () => {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [routeCards, setRouteCards] = useState([]);
  const [loading, setLoading] = useState(false);

  // Sample route card data for WMNS Benassi JDI-343881
  const sampleRouteCard = {
    id: "RC-2024-001",
    product: {
      name: "WMNS Benassi JDI-343881",
      sku: "343881-001",
      category: "Sandal",
      color: "Silver Metalic",
      size: "37",
      orderQty: 500
    },
    materials: [
      {
        name: "Strap Component", 
        code: "STRAP-SM-001",
        type: "Main Component",
        qty: "500 pcs",
        color: "Silver Metalic",
        status: "available"
      },
      {
        name: "Chemical (SB) Bondace 233 BF", 
        code: "CHM-BD-233",
        type: "Chemical",
        qty: "2.5 L",
        specification: "Bondace 233 BF",
        status: "available"
      },
      {
        name: "M-4100 Clear", 
        code: "CHM-M4100",
        type: "Chemical",
        qty: "1.8 L",
        specification: "M-4100 Clear Adhesive",
        status: "available"
      },
      {
        name: "MSP#60 Series", 
        code: "MSP-60-SER",
        type: "Chemical",
        qty: "1.2 L",
        specification: "MSP#60 Series",
        status: "available"
      },
      {
        name: "MSP#60 SUV 1000-Clear", 
        code: "MSP-60-SUV",
        type: "Chemical", 
        qty: "0.8 L",
        specification: "MSP#60 SUV 1000-Clear",
        status: "available"
      }
    ],
    routeSteps: [
      {
        step: 1,
        station: "Warehouse Incoming",
        code: "WHS-IN",
        description: "Material receiving and quality inspection",
        estimatedTime: "30 mins",
        status: "completed",
        startTime: "2024-12-01 08:00",
        endTime: "2024-12-01 08:30",
        operator: "John Doe",
        notes: "All materials received in good condition"
      },
      {
        step: 2,
        station: "Printing",
        code: "PRT-001", 
        description: "Logo and design printing on strap component",
        estimatedTime: "2 hours",
        status: "completed",
        startTime: "2024-12-01 09:00",
        endTime: "2024-12-01 11:00",
        operator: "Sarah Wilson",
        notes: "Nike logo printed successfully, quality checked"
      },
      {
        step: 3,
        station: "HF Welding",
        code: "HFW-001",
        description: "High frequency welding for component assembly",
        estimatedTime: "3 hours",
        status: "in_progress", 
        startTime: "2024-12-01 11:30",
        endTime: null,
        operator: "Michael Chen",
        notes: "Chemical bonding process in progress"
      },
      {
        step: 4,
        station: "WHS Finish Good",
        code: "WHS-FG",
        description: "Final inspection and packaging",
        estimatedTime: "1 hour",
        status: "pending",
        startTime: null,
        endTime: null,
        operator: "To be assigned",
        notes: "Awaiting completion of HF Welding"
      }
    ],
    qualityChecks: [
      {
        checkpoint: "Material Incoming",
        status: "passed",
        inspector: "QC Team A",
        date: "2024-12-01 08:15",
        notes: "All materials meet specifications"
      },
      {
        checkpoint: "Post Printing",
        status: "passed", 
        inspector: "QC Team B",
        date: "2024-12-01 11:00",
        notes: "Print quality excellent, color match confirmed"
      },
      {
        checkpoint: "HF Welding Process",
        status: "in_progress",
        inspector: "QC Team C",
        date: null,
        notes: "Ongoing monitoring"
      }
    ],
    timeline: {
      created: "2024-12-01 07:30",
      started: "2024-12-01 08:00", 
      estimatedCompletion: "2024-12-01 16:00",
      actualCompletion: null
    }
  };

  useEffect(() => {
    setRouteCards([sampleRouteCard]);
    setSelectedProduct(sampleRouteCard);
  }, []);

  const getStatusIcon = (status) => {
    switch(status) {
      case 'completed': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'in_progress': return <Clock className="w-5 h-5 text-blue-500 animate-pulse" />;
      case 'pending': return <Clock className="w-5 h-5 text-gray-400" />;
      default: return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStationIcon = (code) => {
    switch(code) {
      case 'WHS-IN': return <Package className="w-5 h-5" />;
      case 'PRT-001': return <Printer className="w-5 h-5" />;
      case 'HFW-001': return <Zap className="w-5 h-5" />;
      case 'WHS-FG': return <Archive className="w-5 h-5" />;
      default: return <Factory className="w-5 h-5" />;
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      completed: "bg-green-100 text-green-800",
      in_progress: "bg-blue-100 text-blue-800",
      pending: "bg-gray-100 text-gray-600",
      available: "bg-green-100 text-green-800"
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusConfig[status] || statusConfig.pending}`}>
        {status.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen" data-testid="route-card-container">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Route Card Production</h1>
          <p className="text-gray-600 mt-1">Tracking alur produksi dari pengadaan hingga barang jadi</p>
        </div>
        <div className="flex space-x-3">
          <button className="btn-secondary">Print Route Card</button>
          <button className="btn-primary">Export Report</button>
        </div>
      </div>

      {selectedProduct && (
        <div className="space-y-6">
          {/* Product Information Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Product Information</h2>
              <span className="text-sm text-gray-500">Route Card ID: {selectedProduct.id}</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-600">Product Name</label>
                  <p className="text-lg font-semibold text-gray-900">{selectedProduct.product.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">SKU</label>
                  <p className="text-gray-900">{selectedProduct.product.sku}</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-600">Category</label>
                  <p className="text-gray-900">{selectedProduct.product.category}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Color</label>
                  <p className="text-gray-900">{selectedProduct.product.color}</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-600">Size</label>
                  <p className="text-gray-900">{selectedProduct.product.size}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Order Quantity</label>
                  <p className="text-lg font-semibold text-blue-600">{selectedProduct.product.orderQty} pcs</p>
                </div>
              </div>
            </div>
          </div>

          {/* Materials List */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Bill of Materials</h2>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Material Name</th>
                    <th>Code</th>
                    <th>Type</th>
                    <th>Quantity</th>
                    <th>Specification</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedProduct.materials.map((material, index) => (
                    <tr key={index}>
                      <td className="font-medium">{material.name}</td>
                      <td className="font-mono text-sm">{material.code}</td>
                      <td>{material.type}</td>
                      <td className="font-medium">{material.qty}</td>
                      <td>{material.specification || material.color || '-'}</td>
                      <td>{getStatusBadge(material.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Production Route Flow */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Production Flow Process</h2>
            
            {/* Flow Diagram */}
            <div className="flex items-center justify-between mb-8 overflow-x-auto">
              {selectedProduct.routeSteps.map((step, index) => (
                <div key={step.step} className="flex items-center">
                  <div className={`flex flex-col items-center space-y-2 min-w-0 ${
                    step.status === 'completed' ? 'text-green-600' :
                    step.status === 'in_progress' ? 'text-blue-600' : 'text-gray-400'
                  }`}>
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 ${
                      step.status === 'completed' ? 'bg-green-100 border-green-500' :
                      step.status === 'in_progress' ? 'bg-blue-100 border-blue-500' : 'bg-gray-100 border-gray-300'
                    }`}>
                      {getStationIcon(step.code)}
                    </div>
                    <div className="text-center">
                      <p className="font-medium text-xs">{step.station}</p>
                      <p className="text-xs text-gray-500">{step.code}</p>
                    </div>
                    {getStatusIcon(step.status)}
                  </div>
                  
                  {index < selectedProduct.routeSteps.length - 1 && (
                    <ArrowRight className="w-6 h-6 text-gray-300 mx-4 flex-shrink-0" />
                  )}
                </div>
              ))}
            </div>

            {/* Detailed Steps */}
            <div className="space-y-4">
              {selectedProduct.routeSteps.map((step) => (
                <div key={step.step} className={`border rounded-lg p-4 ${
                  step.status === 'completed' ? 'bg-green-50 border-green-200' :
                  step.status === 'in_progress' ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'
                }`}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                        step.status === 'completed' ? 'bg-green-500 text-white' :
                        step.status === 'in_progress' ? 'bg-blue-500 text-white' : 'bg-gray-400 text-white'
                      }`}>
                        {step.step}
                      </span>
                      <div>
                        <h3 className="font-semibold text-gray-900">{step.station}</h3>
                        <p className="text-sm text-gray-600">{step.description}</p>
                      </div>
                    </div>
                    {getStatusBadge(step.status)}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <label className="font-medium text-gray-600">Estimated Time:</label>
                      <p className="text-gray-900">{step.estimatedTime}</p>
                    </div>
                    <div>
                      <label className="font-medium text-gray-600">Start Time:</label>
                      <p className="text-gray-900">{step.startTime || 'Not started'}</p>
                    </div>
                    <div>
                      <label className="font-medium text-gray-600">End Time:</label>
                      <p className="text-gray-900">{step.endTime || 'In progress'}</p>
                    </div>
                    <div>
                      <label className="font-medium text-gray-600">Operator:</label>
                      <p className="text-gray-900">{step.operator}</p>
                    </div>
                  </div>
                  
                  {step.notes && (
                    <div className="mt-3 p-3 bg-white bg-opacity-50 rounded border">
                      <label className="font-medium text-gray-600 text-sm">Notes:</label>
                      <p className="text-gray-900 text-sm">{step.notes}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Quality Control */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Quality Control Checkpoints</h2>
            <div className="space-y-4">
              {selectedProduct.qualityChecks.map((check, index) => (
                <div key={index} className={`border rounded-lg p-4 ${
                  check.status === 'passed' ? 'bg-green-50 border-green-200' :
                  check.status === 'in_progress' ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">{check.checkpoint}</h4>
                      <p className="text-sm text-gray-600">Inspector: {check.inspector}</p>
                      {check.date && (
                        <p className="text-xs text-gray-500">Date: {check.date}</p>
                      )}
                    </div>
                    <div className="text-right">
                      {getStatusBadge(check.status)}
                      {check.notes && (
                        <p className="text-sm text-gray-600 mt-1">{check.notes}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Timeline Summary */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Production Timeline</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <label className="text-sm font-medium text-gray-600">Created</label>
                <p className="text-lg font-semibold text-gray-900">{selectedProduct.timeline.created}</p>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <label className="text-sm font-medium text-blue-600">Started</label>
                <p className="text-lg font-semibold text-blue-900">{selectedProduct.timeline.started}</p>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <label className="text-sm font-medium text-orange-600">Est. Completion</label>
                <p className="text-lg font-semibold text-orange-900">{selectedProduct.timeline.estimatedCompletion}</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <label className="text-sm font-medium text-green-600">Actual Completion</label>
                <p className="text-lg font-semibold text-green-900">
                  {selectedProduct.timeline.actualCompletion || 'In Progress'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RouteCard;