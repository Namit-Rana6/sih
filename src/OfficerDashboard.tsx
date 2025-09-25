import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  FileText, 
  Download, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Clock,
  User,
  DollarSign,
  TrendingUp,
  Calendar,
  Edit3,
  Home
} from 'lucide-react';

interface Application {
  id: string;
  beneficiaryName: string;
  beneficiaryId: string;
  compositeScore: number;
  loanAmount: number;
  status: 'Approved' | 'Rejected' | 'Waiting';
  submissionDate: string;
  documents: {
    bills: string[];
    proofs: string[];
  };
  shapFactors: {
    factor: string;
    impact: number;
  }[];
}

const mockApplications: Application[] = [
  {
    id: 'APP-2024-001',
    beneficiaryName: 'Rajesh Kumar',
    beneficiaryId: 'BEN-001',
    compositeScore: 78,
    loanAmount: 250000,
    status: 'Waiting',
    submissionDate: '2024-01-15',
    documents: {
      bills: ['electricity_bill.pdf', 'water_bill.pdf'],
      proofs: ['income_proof.pdf', 'identity_proof.pdf']
    },
    shapFactors: [
      { factor: 'Income Proxy', impact: 10 },
      { factor: 'Bill Submissions', impact: 5 },
      { factor: 'Existing Debt', impact: -7 },
      { factor: 'Credit History', impact: 8 },
      { factor: 'Employment Status', impact: 3 }
    ]
  },
  {
    id: 'APP-2024-002',
    beneficiaryName: 'Priya Sharma',
    beneficiaryId: 'BEN-002',
    compositeScore: 85,
    loanAmount: 180000,
    status: 'Approved',
    submissionDate: '2024-01-14',
    documents: {
      bills: ['electricity_bill.pdf', 'gas_bill.pdf'],
      proofs: ['salary_slip.pdf', 'bank_statement.pdf']
    },
    shapFactors: [
      { factor: 'Income Proxy', impact: 12 },
      { factor: 'Bill Submissions', impact: 8 },
      { factor: 'Existing Debt', impact: -3 },
      { factor: 'Credit History', impact: 10 },
      { factor: 'Employment Status', impact: 5 }
    ]
  },
  {
    id: 'APP-2024-003',
    beneficiaryName: 'Mohammed Ali',
    beneficiaryId: 'BEN-003',
    compositeScore: 62,
    loanAmount: 320000,
    status: 'Rejected',
    submissionDate: '2024-01-13',
    documents: {
      bills: ['electricity_bill.pdf'],
      proofs: ['income_proof.pdf']
    },
    shapFactors: [
      { factor: 'Income Proxy', impact: 6 },
      { factor: 'Bill Submissions', impact: 2 },
      { factor: 'Existing Debt', impact: -12 },
      { factor: 'Credit History', impact: -5 },
      { factor: 'Employment Status', impact: 1 }
    ]
  }
];

interface OfficerDashboardProps {
  onGoHome: () => void;
  applications: Application[];
  onUpdateApplications: (applications: Application[]) => void;
}

const OfficerDashboard: React.FC<OfficerDashboardProps> = ({ onGoHome, applications, onUpdateApplications }) => {
  // Use passed applications instead of mock data, with mock data as fallback
  const allApplications = applications.length > 0 ? applications : mockApplications;
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(allApplications[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [notes, setNotes] = useState('');

  const handleApproval = (applicationId: string, newStatus: 'Approved' | 'Rejected' | 'Waiting') => {
    const updatedApplications = allApplications.map(app => 
      app.id === applicationId ? { ...app, status: newStatus } : app
    );
    onUpdateApplications(updatedApplications);
    
    // Update selected application if it's the one being modified
    if (selectedApplication?.id === applicationId) {
      setSelectedApplication({ ...selectedApplication, status: newStatus });
    }
  };

  const filteredApplications = allApplications.filter(app => {
    const matchesSearch = app.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.beneficiaryName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved': return 'text-green-600 bg-green-50';
      case 'Rejected': return 'text-red-600 bg-red-50';
      case 'Waiting': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Approved': return <CheckCircle className="w-4 h-4" />;
      case 'Rejected': return <XCircle className="w-4 h-4" />;
      case 'Waiting': return <Clock className="w-4 h-4" />;
      default: return null;
    }
  };

  const handleAction = (action: string) => {
    if (selectedApplication) {
      let newStatus: 'Approved' | 'Rejected' | 'Waiting' = selectedApplication.status;
      
      switch (action) {
        case 'Approve':
          newStatus = 'Approved';
          break;
        case 'Reject':
          newStatus = 'Rejected';
          break;
        case 'Move to Waiting List':
          newStatus = 'Waiting';
          break;
      }
      
      // Update the application status
      handleApproval(selectedApplication.id, newStatus);
      alert(`${action} action completed for ${selectedApplication.beneficiaryName}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Officer Dashboard</h1>
              <p className="text-gray-600">NBCFDC Digital Lending Platform</p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={onGoHome}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Home className="w-4 h-4" />
                <span>Home</span>
              </button>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">Officer: Amit Singh</p>
                <p className="text-xs text-gray-500">ID: OFF-001</p>
              </div>
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-88px)]">
        {/* Left Panel - Applications List */}
        <div className="w-1/3 bg-white border-r border-gray-200 flex flex-col">
          {/* Search and Filter */}
          <div className="p-4 border-b border-gray-200">
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by ID or name..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Waiting">Waiting</option>
              </select>
            </div>
          </div>

          {/* Applications List */}
          <div className="flex-1 overflow-y-auto">
            {filteredApplications.map((app) => (
              <div
                key={app.id}
                className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                  selectedApplication?.id === app.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                }`}
                onClick={() => setSelectedApplication(app)}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-900">{app.id}</span>
                  <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}>
                    {getStatusIcon(app.status)}
                    <span>{app.status}</span>
                  </div>
                </div>
                <h3 className="font-medium text-gray-900 mb-1">{app.beneficiaryName}</h3>
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>Score: {app.compositeScore}</span>
                  <span>₹{app.loanAmount.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel - Application Details */}
        <div className="flex-1 bg-white overflow-y-auto">
          {selectedApplication ? (
            <div className="p-6">
              {/* Application Header */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-6">
                <div className="grid grid-cols-3 gap-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                      <User className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Beneficiary ID</p>
                      <p className="font-bold text-lg text-gray-900">{selectedApplication.beneficiaryId}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Loan Amount</p>
                      <p className="font-bold text-lg text-gray-900">₹{selectedApplication.loanAmount.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Composite Score</p>
                      <p className="font-bold text-lg text-gray-900">{selectedApplication.compositeScore}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* SHAP Explainability Panel */}
              <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
                  Explainability Panel (SHAP Analysis)
                </h3>
                <div className="space-y-3">
                  {selectedApplication.shapFactors.map((factor, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium text-gray-700">{factor.factor}</span>
                      <div className="flex items-center space-x-2">
                        <span className={`font-bold ${factor.impact > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {factor.impact > 0 ? '+' : ''}{factor.impact}
                        </span>
                        <div className={`w-16 h-2 rounded-full ${factor.impact > 0 ? 'bg-green-200' : 'bg-red-200'}`}>
                          <div
                            className={`h-full rounded-full ${factor.impact > 0 ? 'bg-green-500' : 'bg-red-500'}`}
                            style={{ width: `${Math.abs(factor.impact) * 5}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Documents Panel */}
              <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FileText className="w-5 h-5 mr-2 text-blue-600" />
                  Uploaded Documents
                </h3>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-700 mb-3">Bills</h4>
                    <div className="space-y-2">
                      {selectedApplication.documents.bills.map((bill, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span className="text-sm text-gray-700">{bill}</span>
                          <div className="flex space-x-2">
                            <button className="p-1 text-blue-600 hover:bg-blue-100 rounded">
                              <Eye className="w-4 h-4" />
                            </button>
                            <button className="p-1 text-green-600 hover:bg-green-100 rounded">
                              <Download className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-700 mb-3">Proofs</h4>
                    <div className="space-y-2">
                      {selectedApplication.documents.proofs.map((proof, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span className="text-sm text-gray-700">{proof}</span>
                          <div className="flex space-x-2">
                            <button className="p-1 text-blue-600 hover:bg-blue-100 rounded">
                              <Eye className="w-4 h-4" />
                            </button>
                            <button className="p-1 text-green-600 hover:bg-green-100 rounded">
                              <Download className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Notes Section */}
              <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Edit3 className="w-5 h-5 mr-2 text-blue-600" />
                  Officer Notes
                </h3>
                <textarea
                  className="w-full h-24 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  placeholder="Add your notes here for compliance and audit purposes..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
                <div className="flex items-center justify-between mt-3 text-sm text-gray-500">
                  <div className="flex items-center space-x-4">
                    <span>Officer: Amit Singh</span>
                    <span className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {new Date().toLocaleDateString()}
                    </span>
                  </div>
                  <span>{notes.length}/500 characters</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Officer Actions</h3>
                <div className="flex space-x-4">
                  <button
                    onClick={() => handleAction('Approve')}
                    className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
                  >
                    <CheckCircle className="w-5 h-5" />
                    <span>Approve</span>
                  </button>
                  <button
                    onClick={() => handleAction('Reject')}
                    className="flex-1 bg-red-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center justify-center space-x-2"
                  >
                    <XCircle className="w-5 h-5" />
                    <span>Reject</span>
                  </button>
                  <button
                    onClick={() => handleAction('Move to Waiting List')}
                    className="flex-1 bg-yellow-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-yellow-700 transition-colors flex items-center justify-center space-x-2"
                  >
                    <Clock className="w-5 h-5" />
                    <span>Move to Waiting</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Application Selected</h3>
                <p className="text-gray-500">Select an application from the list to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OfficerDashboard;