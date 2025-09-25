import React, { useState } from 'react';
import OfficerDashboard from './OfficerDashboard';
import { Shield, Users, Target, Zap, Phone, Mail, MessageCircle, Eye, EyeOff, Smartphone, CreditCard, CheckCircle, HelpCircle, Lock, User, FileText, ArrowRight, Star, TrendingUp, Award, Clock, UserPlus, LogIn, X } from 'lucide-react';

function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [showOfficerPassword, setShowOfficerPassword] = useState(false);
  const [beneficiaryLoginType, setBeneficiaryLoginType] = useState('aadhaar');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    aadhaar: '',
    mobile: '',
    otp: '',
    officerId: '',
    password: '',
    twoFA: '',
    name: '',
    email: '',
    confirmPassword: '',
    loanAmount: '',
    loanPurpose: '',
    documents: [] as string[]
  });

  // New state for credit scoring and application management
  const [showCreditScoreModal, setShowCreditScoreModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [currentCreditScore, setCurrentCreditScore] = useState<number | null>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [currentApplicationId, setCurrentApplicationId] = useState<string | null>(null);
  const [uploadedDocuments, setUploadedDocuments] = useState<string[]>([]);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Add uploaded document to the list
      const docName = file.name;
      if (!uploadedDocuments.includes(docName)) {
        setUploadedDocuments(prev => [...prev, docName]);
      }
      console.log('File selected:', file.name);
    }
  };

  // Credit Score Generation Logic - Enhanced for Demo Purposes
  const generateCreditScore = (formData: any, documents: string[]) => {
    let baseScore = 50; // Base score
    
    // DEMO CONTROL: Use loan amount to easily control score outcome
    const loanAmount = parseFloat(formData.loanAmount) || 0;
    
    // Easy Demo Rules:
    // Amount <= 50,000: High score (auto-approval)
    // Amount > 50,000 but <= 200,000: Medium score (officer review)
    // Amount > 200,000: Low score (likely rejection)
    
    if (loanAmount <= 50000) {
      baseScore = 85; // Auto-approval (>80)
    } else if (loanAmount <= 200000) {
      baseScore = 65; // Officer review (≤80)
    } else {
      baseScore = 45; // Low score
    }

    // Document completeness factor
    const docScore = Math.min(documents.length * 3, 10);
    baseScore += docScore;

    // Loan purpose factor
    const purposeScores: { [key: string]: number } = {
      'education': 5,
      'business': 4,
      'agriculture': 4,
      'housing': 3,
      'medical': 2,
      'other': 1
    };
    baseScore += purposeScores[formData.loanPurpose] || 0;

    // Small random factor for realism
    const randomFactor = Math.floor(Math.random() * 6) - 3; // -3 to +3
    baseScore += randomFactor;

    // Ensure score is within bounds
    return Math.max(20, Math.min(100, Math.floor(baseScore)));
  };

  const handleLoanSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.loanAmount || !formData.loanPurpose) {
      alert('Please fill in all required fields.');
      return;
    }

    if (uploadedDocuments.length === 0) {
      alert('Please upload at least one document.');
      return;
    }

    // Generate credit score
    const creditScore = generateCreditScore(formData, uploadedDocuments);
    setCurrentCreditScore(creditScore);

    // Generate application ID
    const applicationId = `APP-${Date.now()}`;
    setCurrentApplicationId(applicationId);

    // Create application object
    const newApplication = {
      id: applicationId,
      beneficiaryName: beneficiaryData.name,
      beneficiaryId: 'BEN-USER',
      compositeScore: creditScore,
      loanAmount: parseFloat(formData.loanAmount),
      status: creditScore > 80 ? 'Approved' : 'Waiting',
      submissionDate: new Date().toISOString().split('T')[0],
      loanPurpose: formData.loanPurpose,
      documents: {
        bills: uploadedDocuments.filter(doc => doc.toLowerCase().includes('bill')),
        proofs: uploadedDocuments.filter(doc => !doc.toLowerCase().includes('bill'))
      },
      shapFactors: [
        { factor: 'Loan Amount', impact: parseFloat(formData.loanAmount) <= 50000 ? 15 : parseFloat(formData.loanAmount) <= 200000 ? 5 : -5 },
        { factor: 'Document Completeness', impact: Math.min(uploadedDocuments.length * 3, 10) },
        { factor: 'Loan Purpose', impact: formData.loanPurpose === 'education' ? 5 : 3 },
        { factor: 'Application Quality', impact: 2 }
      ],
      autoApproved: creditScore > 80
    };

    // Add to applications list
    setApplications(prev => [...prev, newApplication]);

    // Show appropriate modal
    if (creditScore > 80) {
      setNotificationMessage(`🎉 Loan Auto-Approved! High credit score of ${creditScore}`);
      setShowApprovalModal(true);
    } else {
      setNotificationMessage(`📋 Application sent to Officer Dashboard for review. Credit Score: ${creditScore}`);
      setShowNotification(true);
      setShowCreditScoreModal(true);
      
      // Auto-hide notification after 5 seconds
      setTimeout(() => setShowNotification(false), 5000);
    }
  };

  // Credit Score Modal Component
  const CreditScoreModal = () => (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in-up">
      <div className="bg-white/95 backdrop-blur-md rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl border border-white/20 animate-scale-in">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-xl animate-float">
            <TrendingUp className="w-12 h-12 text-white animate-pulse" />
          </div>
          <h3 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">Credit Score Generated</h3>
          <div className="mb-6">
            <div className="text-6xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3 animate-pulse">{currentCreditScore}</div>
            <div className="text-gray-600 bg-gray-50 rounded-xl p-4">
              {currentCreditScore && currentCreditScore <= 80 ? (
                <p className="font-medium">🔍 Your application is under review by our loan officers. You'll be notified once it's processed.</p>
              ) : (
                <p className="font-medium">🎉 Great score! Your application has been processed.</p>
              )}
            </div>
          </div>
          <div className="space-y-3">
            <button
              onClick={() => setShowCreditScoreModal(false)}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-4 px-6 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 hover:scale-105"
            >
              Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Auto-Approval Modal Component
  const ApprovalModal = () => (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in-up">
      <div className="bg-white/95 backdrop-blur-md rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl border border-white/20 animate-scale-in">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center shadow-xl animate-float">
            <CheckCircle className="w-12 h-12 text-white animate-pulse" />
          </div>
          <h3 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4">Loan Approved!</h3>
          <div className="mb-6">
            <div className="text-6xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-3 animate-pulse">{currentCreditScore}</div>
            <div className="text-gray-600 space-y-3">
              <p className="mb-3 font-medium">🎉 Congratulations! Your loan application has been automatically approved based on your excellent credit score.</p>
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-4 space-y-2">
                <p className="text-sm text-green-800 font-semibold flex items-center">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  Loan Amount: ₹{formData.loanAmount ? parseInt(formData.loanAmount).toLocaleString() : '0'}
                </p>
                <p className="text-sm text-green-700 flex items-center">
                  <span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>
                  Application ID: {currentApplicationId}
                </p>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <button
              onClick={() => {
                setShowApprovalModal(false);
                setCurrentPage('beneficiary-dashboard');
              }}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-4 px-6 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 hover:scale-105"
            >
              View Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Notification Component
  const NotificationToast = () => (
    showNotification && (
      <div className="fixed top-6 right-6 z-50 max-w-md animate-slide-in-left">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center backdrop-blur-md border border-white/20 animate-glow">
          <div className="flex-1">
            <p className="font-semibold text-lg">{notificationMessage}</p>
          </div>
          <button
            onClick={() => setShowNotification(false)}
            className="ml-4 text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-xl transition-all duration-300 transform hover:scale-110"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    )
  );

  const handleSecureLogin = () => {
    setCurrentPage('officer-dashboard');
  };

  // Officer Dashboard Render Function
  const renderOfficerDashboard = () => (
    <OfficerDashboard 
      onGoHome={() => setCurrentPage('landing')}
      applications={applications}
      onUpdateApplications={setApplications}
    />
  );

  // Mock data for demonstration
  const beneficiaryData = {
    name: 'Rajesh Kumar',
    creditScore: 84,
    currentLoanStatus: 'Approved',
    previousApplications: [
      { id: 'APP001', creditScore: 82, status: 'Approved', amount: '₹50,000', date: '2024-01-15' },
      { id: 'APP002', creditScore: 36, status: 'Rejected', amount: '₹75,000', date: '2023-12-10' },
      { id: 'APP003', creditScore: 62, status: 'Waiting', amount: '₹60,000', date: '2024-02-20' }
    ]
  };

  const renderNavigation = () => (
    <header className="bg-black/95 backdrop-blur-md shadow-2xl border-b border-purple-600/20 sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 cursor-pointer group" onClick={() => setCurrentPage('landing')}>
            <div className="w-16 h-16 bg-gradient-to-br from-purple-700 to-pink-700 rounded-xl shadow-lg flex items-center justify-center transform group-hover:scale-105 transition-all duration-300 group-hover:shadow-xl">
              <span className="text-white font-bold text-xl tracking-tight">NBCFDC</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">NBCFDC</h1>
              <p className="text-sm text-purple-200 font-medium">Digital Lending Platform</p>
            </div>
          </div>
          <div className="flex items-center space-x-6">
            <span className="hidden md:block text-purple-100 font-medium text-sm bg-black/60 backdrop-blur-sm px-4 py-2 rounded-full border border-purple-600/20">
              Fair. Transparent. Inclusive Lending.
            </span>
            {currentPage === 'landing' && (
              <button
                onClick={() => setCurrentPage('login')}
                className="bg-gradient-to-r from-purple-700 to-pink-700 hover:from-purple-800 hover:to-pink-800 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 glow-on-hover"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </button>
            )}
            {currentPage === 'login' && (
              <button
                onClick={() => setCurrentPage('signup')}
                className="bg-gradient-to-r from-purple-700 to-pink-700 hover:from-purple-800 hover:to-pink-800 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 glow-on-hover"
              >
                <UserPlus className="w-4 h-4" />
                <span>Sign Up</span>
              </button>
            )}
            {currentPage === 'signup' && (
              <button
                onClick={() => setCurrentPage('login')}
                className="bg-gradient-to-r from-purple-700 to-pink-700 hover:from-purple-800 hover:to-pink-800 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 glow-on-hover"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </button>
            )}
            {(currentPage === 'beneficiary-login' || currentPage === 'officer-login' || currentPage === 'beneficiary-signup' || currentPage === 'officer-signup') && (
              <button
                onClick={() => setCurrentPage('landing')}
                className="bg-gradient-to-r from-purple-700 to-pink-700 hover:from-purple-800 hover:to-pink-800 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 glow-on-hover"
              >
                <span>Home</span>
              </button>
            )}
            {currentPage === 'beneficiary-dashboard' && (
              <div className="flex items-center space-x-4">
                <span className="text-purple-100 font-medium bg-black/60 backdrop-blur-sm px-4 py-2 rounded-full border border-purple-600/20">Welcome, {beneficiaryData.name}</span>
                <button
                  onClick={() => setCurrentPage('landing')}
                  className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );

  const renderLandingPage = () => (
    <div className="min-h-screen bg-black">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-black via-gray-900 to-purple-950 text-white overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-10 left-10 w-72 h-72 bg-purple-600 rounded-full mix-blend-multiply filter blur-xl animate-blob"></div>
          <div className="absolute top-0 right-4 w-72 h-72 bg-pink-600 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-indigo-600 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-4000"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 animate-fade-in-up">
              <h2 className="text-5xl lg:text-7xl font-bold leading-tight">
                Smart Credit Scoring for 
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-300 to-cyan-300 block animate-pulse">Inclusive Lending</span>
              </h2>
              <p className="text-xl lg:text-2xl text-purple-100 leading-relaxed font-light">
                Empowering backward classes with fair, transparent, and technology-driven financial access
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button
                  onClick={() => setCurrentPage('login')}
                  className="group bg-gradient-to-r from-purple-700 to-pink-700 hover:from-purple-800 hover:to-pink-800 text-white px-8 py-4 rounded-2xl font-semibold text-lg transition-all duration-500 flex items-center justify-center space-x-3 shadow-2xl hover:shadow-3xl transform hover:-translate-y-2 hover:scale-105 glow-on-hover"
                >
                  <span className="group-hover:animate-pulse">Get Started</span>
                  <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform duration-300" />
                </button>
                <button className="group border-2 border-purple-300/30 backdrop-blur-sm text-white px-8 py-4 rounded-2xl font-semibold text-lg hover:bg-purple-600/20 hover:border-purple-300 transition-all duration-500 transform hover:-translate-y-1">
                  <span className="group-hover:animate-pulse">Learn More</span>
                </button>
              </div>
            </div>
            <div className="hidden lg:block animate-fade-in-right">
              <div className="relative">
                <div className="w-full h-96 bg-gradient-to-br from-purple-700/80 via-pink-600/80 to-cyan-600/80 rounded-3xl shadow-2xl flex items-center justify-center backdrop-blur-sm border border-purple-300/20 transform hover:rotate-2 transition-all duration-500 hover:scale-105">
                  <div className="text-center animate-float">
                    <TrendingUp className="w-24 h-24 text-white mx-auto mb-4 animate-pulse" />
                    <p className="text-white text-xl font-bold">Financial Empowerment</p>
                    <p className="text-purple-100 font-light">Through Technology</p>
                  </div>
                </div>
                <div className="absolute -top-4 -right-4 w-20 h-20 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg animate-bounce">
                  <Star className="w-10 h-10 text-white animate-spin" />
                </div>
                {/* Floating Elements */}
                <div className="absolute -top-8 left-8 w-4 h-4 bg-purple-300/50 rounded-full animate-ping"></div>
                <div className="absolute bottom-8 -left-4 w-6 h-6 bg-pink-300/50 rounded-full animate-pulse"></div>
                <div className="absolute top-1/2 -right-8 w-3 h-3 bg-cyan-300/60 rounded-full animate-bounce"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-black relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-gray-900/50 to-purple-950/50"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 animate-fade-in-up">
            <h3 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent mb-4">How It Works</h3>
            <p className="text-xl text-gray-200 max-w-3xl mx-auto font-light">
              Our streamlined process makes accessing credit simple, fair, and transparent
            </p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center group animate-fade-in-up bg-gray-950/70 backdrop-blur-md rounded-3xl p-8 border border-purple-600/20 hover:border-purple-500/40 transition-all duration-500" style={{animationDelay: '0.1s'}}>
              <div className="w-24 h-24 bg-gradient-to-br from-purple-600 to-pink-700 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl group-hover:shadow-2xl transform group-hover:-translate-y-2 group-hover:scale-110 transition-all duration-500">
                <UserPlus className="w-12 h-12 text-white group-hover:animate-pulse" />
              </div>
              <h4 className="text-xl font-bold text-white mb-3 group-hover:text-purple-300 transition-colors duration-300">1. Register</h4>
              <p className="text-gray-200 font-light">Create your account with Aadhaar verification or secure mobile OTP for instant access to our platform</p>
            </div>
            <div className="text-center group animate-fade-in-up bg-gray-950/70 backdrop-blur-md rounded-3xl p-8 border border-purple-600/20 hover:border-purple-500/40 transition-all duration-500" style={{animationDelay: '0.2s'}}>
              <div className="w-24 h-24 bg-gradient-to-br from-green-600 to-emerald-700 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl group-hover:shadow-2xl transform group-hover:-translate-y-2 group-hover:scale-110 transition-all duration-500">
                <FileText className="w-12 h-12 text-white group-hover:animate-pulse" />
              </div>
              <h4 className="text-xl font-bold text-white mb-3 group-hover:text-green-300 transition-colors duration-300">2. Apply</h4>
              <p className="text-gray-200 font-light">Submit comprehensive loan application with digital document upload and AI-powered form assistance</p>
            </div>
            <div className="text-center group animate-fade-in-up bg-gray-950/70 backdrop-blur-md rounded-3xl p-8 border border-purple-600/20 hover:border-purple-500/40 transition-all duration-500" style={{animationDelay: '0.3s'}}>
              <div className="w-24 h-24 bg-gradient-to-br from-cyan-600 to-blue-700 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl group-hover:shadow-2xl transform group-hover:-translate-y-2 group-hover:scale-110 transition-all duration-500">
                <Target className="w-12 h-12 text-white group-hover:animate-pulse" />
              </div>
              <h4 className="text-xl font-bold text-white mb-3 group-hover:text-cyan-300 transition-colors duration-300">3. Evaluate</h4>
              <p className="text-gray-200 font-light">Advanced AI algorithms analyze 50+ data points for fair, unbiased credit assessment within minutes</p>
            </div>
            <div className="text-center group animate-fade-in-up bg-gray-950/70 backdrop-blur-md rounded-3xl p-8 border border-purple-600/20 hover:border-purple-500/40 transition-all duration-500" style={{animationDelay: '0.4s'}}>
              <div className="w-24 h-24 bg-gradient-to-br from-yellow-600 to-orange-700 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl group-hover:shadow-2xl transform group-hover:-translate-y-2 group-hover:scale-110 transition-all duration-500">
                <CheckCircle className="w-12 h-12 text-white group-hover:animate-pulse" />
              </div>
              <h4 className="text-xl font-bold text-white mb-3 group-hover:text-yellow-300 transition-colors duration-300">4. Approve</h4>
              <p className="text-gray-200 font-light">Instant decisions with transparent scoring. High scores get auto-approval, others reviewed by experts</p>
            </div>
          </div>
        </div>
      </section>

      {/* About the Initiative Section */}
      <section className="py-20 bg-gradient-to-br from-black to-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in-up">
              <h3 className="text-4xl font-bold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent mb-6">About the Initiative</h3>
              <p className="text-lg text-gray-200 leading-relaxed mb-6">
                The NBCFDC Digital Lending Platform represents a revolutionary approach to financial inclusion, 
                specifically designed to empower backward classes with equitable access to credit. Our mission 
                is to break down traditional barriers and create opportunities for economic growth through 
                technology-driven solutions.
              </p>
              <div className="space-y-4">
                <div className="flex items-start space-x-3 bg-gray-950/70 backdrop-blur-sm rounded-xl p-4 border border-purple-600/20">
                  <CheckCircle className="w-6 h-6 text-green-400 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-white mb-1">Empowering Communities</h4>
                    <p className="text-gray-200 text-sm">Focused on uplifting backward classes through accessible financial services with zero discrimination</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3 bg-gray-950/70 backdrop-blur-sm rounded-xl p-4 border border-purple-600/20">
                  <CheckCircle className="w-6 h-6 text-purple-400 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-white mb-1">Technology-Driven</h4>
                    <p className="text-gray-200 text-sm">Advanced AI algorithms ensure fair and unbiased credit assessment using 50+ data parameters</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3 bg-gray-950/70 backdrop-blur-sm rounded-xl p-4 border border-purple-600/20">
                  <CheckCircle className="w-6 h-6 text-cyan-400 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-white mb-1">Transparent Process</h4>
                    <p className="text-gray-200 text-sm">Complete visibility into decision-making with detailed scorecards and real-time status updates</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gray-950/90 backdrop-blur-md rounded-3xl shadow-2xl p-8 border border-purple-600/30 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
              <h4 className="text-2xl font-bold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent mb-6 text-center">Our Impact</h4>
              <div className="grid grid-cols-2 gap-6">
                <div className="text-center bg-gray-700/50 rounded-xl p-4 border border-purple-400/20">
                  <div className="text-3xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent mb-2">50K+</div>
                  <div className="text-gray-300 text-sm">Beneficiaries Served</div>
                  <div className="text-xs text-gray-400 mt-1">Across 28 States</div>
                </div>
                <div className="text-center bg-gray-700/50 rounded-xl p-4 border border-purple-400/20">
                  <div className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">₹500Cr+</div>
                  <div className="text-gray-300 text-sm">Loans Disbursed</div>
                  <div className="text-xs text-gray-400 mt-1">Within 24 Months</div>
                </div>
                <div className="text-center bg-gray-700/50 rounded-xl p-4 border border-purple-400/20">
                  <div className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent mb-2">95%</div>
                  <div className="text-gray-300 text-sm">Approval Rate</div>
                  <div className="text-xs text-gray-400 mt-1">AI-Powered Decisions</div>
                </div>
                <div className="text-center bg-gray-700/50 rounded-xl p-4 border border-purple-400/20">
                  <div className="text-3xl font-bold bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent mb-2">2hrs</div>
                  <div className="text-gray-300 text-sm">Avg. Processing</div>
                  <div className="text-xs text-gray-400 mt-1">Real-time Updates</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Explainer Section */}
      <section className="py-20 bg-gradient-to-br from-gray-900 via-purple-900 to-gray-800 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-blob"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-2000"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-purple-900/80 via-gray-900/80 to-indigo-900/80 rounded-3xl shadow-2xl p-12 text-white border border-purple-500/30 backdrop-blur-md">
            <h3 className="text-4xl font-bold mb-8 text-center bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent animate-pulse">
              What is Beneficiary Credit Scoring?
            </h3>
            <div className="max-w-4xl mx-auto">
              <p className="text-xl leading-relaxed mb-8 text-center text-purple-200">
                Our advanced digital credit scoring system leverages cutting-edge AI technology to evaluate loan applications 
                fairly and transparently. By analyzing multiple data points including financial history, social indicators, 
                and verified documentation, we ensure that deserving candidates receive faster access to credit while 
                maintaining the highest standards of accuracy and fairness.
              </p>
              <div className="grid md:grid-cols-3 gap-8">
                <div className="text-center group bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-400/20 hover:border-purple-400/50 transition-all duration-300">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
                    <CheckCircle className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="text-xl font-semibold mb-3 text-green-400">Fairness</h4>
                  <p className="text-purple-200 text-sm">Unbiased evaluation based on 50+ verified data sources with zero human discrimination</p>
                </div>
                <div className="text-center group bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-400/20 hover:border-purple-400/50 transition-all duration-300">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
                    <Eye className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="text-xl font-semibold mb-3 text-purple-400">Transparency</h4>
                  <p className="text-purple-200 text-sm">Complete scoring breakdown with detailed explanations and improvement suggestions</p>
                </div>
                <div className="text-center group bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-purple-400/20 hover:border-purple-400/50 transition-all duration-300">
                  <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
                    <Zap className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="text-xl font-semibold mb-3 text-cyan-400">Speed</h4>
                  <p className="text-purple-200 text-sm">Real-time processing with instant decisions and immediate fund disbursement approval</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="py-20 bg-gradient-to-br from-gray-900 to-purple-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-12 text-center animate-pulse">Platform Features</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gray-800/80 backdrop-blur-md rounded-3xl shadow-2xl border border-purple-500/30 p-8 text-center hover:shadow-3xl transition-all duration-500 hover:scale-105 group">
              <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl group-hover:shadow-2xl group-hover:animate-float transition-all duration-300">
                <Clock className="w-10 h-10 text-white" />
              </div>
              <h4 className="text-2xl font-bold text-white mb-4 group-hover:text-green-400 transition-colors duration-300">Lightning Fast Processing</h4>
              <p className="text-gray-300 leading-relaxed">
                Revolutionary AI algorithms process applications in under 2 minutes, delivering approval decisions 
                70% faster than traditional banking systems with real-time status updates.
              </p>
              <div className="mt-4 text-sm text-green-400 bg-green-500/10 rounded-lg p-3">
                ⚡ Average processing: 1.8 minutes
              </div>
            </div>
            
            <div className="bg-gray-800/80 backdrop-blur-md rounded-3xl shadow-2xl border border-purple-500/30 p-8 text-center hover:shadow-3xl transition-all duration-500 hover:scale-105 group">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl group-hover:shadow-2xl group-hover:animate-float transition-all duration-300">
                <Target className="w-10 h-10 text-white" />
              </div>
              <h4 className="text-2xl font-bold text-white mb-4 group-hover:text-purple-400 transition-colors duration-300">Smart Fair Targeting</h4>
              <p className="text-gray-300 leading-relaxed">
                Eliminate human bias through advanced machine learning. Our neural networks evaluate 50+ parameters 
                ensuring every application receives fair assessment regardless of background.
              </p>
              <div className="mt-4 text-sm text-purple-400 bg-purple-500/10 rounded-lg p-3">
                🎯 99.2% bias-free accuracy rate
              </div>
            </div>
            
            <div className="bg-gray-800/80 backdrop-blur-md rounded-3xl shadow-2xl border border-purple-500/30 p-8 text-center hover:shadow-3xl transition-all duration-500 hover:scale-105 group">
              <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl group-hover:shadow-2xl group-hover:animate-float transition-all duration-300">
                <Award className="w-10 h-10 text-white" />
              </div>
              <h4 className="text-2xl font-bold text-white mb-4 group-hover:text-cyan-400 transition-colors duration-300">Crystal Clear Transparency</h4>
              <p className="text-gray-300 leading-relaxed">
                Complete visibility into every decision. Receive detailed scorecards, improvement recommendations, 
                and step-by-step explanations of how your credit profile was evaluated.
              </p>
              <div className="mt-4 text-sm text-cyan-400 bg-cyan-500/10 rounded-lg p-3">
                📊 100% transparent decision process
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gradient-to-br from-black via-purple-900 to-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-4xl font-bold mb-12 text-center bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent animate-pulse">Success Stories</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gray-800/80 backdrop-blur-md rounded-3xl p-8 border border-purple-500/30 hover:border-purple-400/50 transition-all duration-500 hover:scale-105 group">
              <div className="flex items-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current animate-pulse" />
                ))}
              </div>
              <p className="text-purple-200 mb-6 italic leading-relaxed">
                "The platform revolutionized my loan experience! The AI-powered system approved my business loan in just 90 minutes. 
                The transparent scoring helped me understand exactly why I qualified."
              </p>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center mr-4 shadow-lg group-hover:shadow-xl transition-all duration-300">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-semibold text-white">Rajesh Kumar</p>
                  <p className="text-purple-300 text-sm">Small Business Owner • Loan: ₹2.5L</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-800/80 backdrop-blur-md rounded-3xl p-8 border border-purple-500/30 hover:border-purple-400/50 transition-all duration-500 hover:scale-105 group">
              <div className="flex items-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current animate-pulse" />
                ))}
              </div>
              <p className="text-purple-200 mb-6 italic leading-relaxed">
                "After facing rejections from 3 traditional banks, this platform gave me hope. The fair AI assessment 
                recognized my potential beyond my credit history. Truly life-changing!"
              </p>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mr-4 shadow-lg group-hover:shadow-xl transition-all duration-300">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-semibold text-white">Priya Sharma</p>
                  <p className="text-purple-300 text-sm">Tech Entrepreneur • Loan: ₹5L</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-800/80 backdrop-blur-md rounded-3xl p-8 border border-purple-500/30 hover:border-purple-400/50 transition-all duration-500 hover:scale-105 group">
              <div className="flex items-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current animate-pulse" />
                ))}
              </div>
              <p className="text-purple-200 mb-6 italic leading-relaxed">
                "The detailed scorecard was incredible! I could see exactly how each document and factor contributed to my score. 
                The agricultural loan helped expand my farm operations significantly."
              </p>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center mr-4 shadow-lg group-hover:shadow-xl transition-all duration-300">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-semibold text-white">Amit Patel</p>
                  <p className="text-purple-300 text-sm">Progressive Farmer • Loan: ₹3L</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );

  const renderLoginPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 left-10 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl animate-blob"></div>
        <div className="absolute top-40 right-10 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 animate-fade-in-up">
          <h2 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">Welcome Back</h2>
          <p className="text-xl text-gray-600 font-light">Choose your login type to continue your journey</p>
        </div>

        <div className="flex justify-center space-x-8 mb-12">
          <button
            onClick={() => setCurrentPage('beneficiary-login')}
            className="group bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 p-12 hover:shadow-3xl transition-all duration-500 hover:scale-105 text-center min-w-[320px] card-hover animate-fade-in-up"
            style={{animationDelay: '0.2s'}}
          >
            <div className="w-28 h-28 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl group-hover:shadow-2xl transition-all duration-300 group-hover:animate-float">
              <Users className="w-14 h-14 text-white group-hover:scale-110 transition-transform duration-300" />
            </div>
            <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3 group-hover:scale-105 transition-transform duration-300">Login as Beneficiary</h3>
            <p className="text-gray-600 font-light group-hover:text-gray-700 transition-colors duration-300">Access your loan applications and track your credit journey</p>
          </button>

          <button
            onClick={() => setCurrentPage('officer-login')}
            className="group bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 p-12 hover:shadow-3xl transition-all duration-500 hover:scale-105 text-center min-w-[320px] card-hover animate-fade-in-up"
            style={{animationDelay: '0.4s'}}
          >
            <div className="w-28 h-28 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl group-hover:shadow-2xl transition-all duration-300 group-hover:animate-float">
              <Shield className="w-14 h-14 text-white group-hover:scale-110 transition-transform duration-300" />
            </div>
            <h3 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-3 group-hover:scale-105 transition-transform duration-300">Login as Officer</h3>
            <p className="text-gray-600 font-light group-hover:text-gray-700 transition-colors duration-300">Secure access for authorized personnel and loan management</p>
          </button>
        </div>

        <div className="text-center animate-fade-in-up" style={{animationDelay: '0.6s'}}>
          <p className="text-gray-600 mb-4 font-light">New User?</p>
          <button
            onClick={() => setCurrentPage('signup')}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold px-8 py-3 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
          >
            Sign Up Here
          </button>
        </div>
      </div>
    </div>
  );

  const renderSignupPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50 py-12 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 right-10 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-blob"></div>
        <div className="absolute top-40 left-10 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 animate-fade-in-up">
          <h2 className="text-5xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent mb-4">Create Your Account</h2>
          <p className="text-xl text-gray-600 font-light">Join thousands of beneficiaries accessing fair credit</p>
        </div>

        <div className="flex justify-center space-x-8 mb-12">
          <button
            onClick={() => setCurrentPage('beneficiary-signup')}
            className="group bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 p-12 hover:shadow-3xl transition-all duration-500 hover:scale-105 text-center min-w-[320px] card-hover animate-fade-in-up"
            style={{animationDelay: '0.2s'}}
          >
            <div className="w-28 h-28 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl group-hover:shadow-2xl transition-all duration-300 group-hover:animate-float">
              <Users className="w-14 h-14 text-white group-hover:scale-110 transition-transform duration-300" />
            </div>
            <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-3 group-hover:scale-105 transition-transform duration-300">Sign Up as Beneficiary</h3>
            <p className="text-gray-600 font-light group-hover:text-gray-700 transition-colors duration-300">Start your journey to financial empowerment</p>
          </button>

          <button
            onClick={() => setCurrentPage('officer-signup')}
            className="group bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 p-12 hover:shadow-3xl transition-all duration-500 hover:scale-105 text-center min-w-[320px] card-hover animate-fade-in-up"
            style={{animationDelay: '0.4s'}}
          >
            <div className="w-28 h-28 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl group-hover:shadow-2xl transition-all duration-300 group-hover:animate-float">
              <Shield className="w-14 h-14 text-white group-hover:scale-110 transition-transform duration-300" />
            </div>
            <h3 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-3 group-hover:scale-105 transition-transform duration-300">Sign Up as Officer</h3>
            <p className="text-gray-600 font-light group-hover:text-gray-700 transition-colors duration-300">Join our team of lending professionals</p>
          </button>
        </div>

        <div className="text-center animate-fade-in-up" style={{animationDelay: '0.6s'}}>
          <p className="text-gray-600 mb-4 font-light">Already have an account?</p>
          <button
            onClick={() => setCurrentPage('login')}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold px-8 py-3 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
          >
            Login Here
          </button>
        </div>
      </div>
    </div>
  );

  const renderBeneficiaryLogin = () => (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-xl animate-blob"></div>
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-indigo-400 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 animate-fade-in-up">
          <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">Beneficiary Login</h2>
          <p className="text-lg text-gray-600 font-light">Access your loan applications and track your progress</p>
        </div>

        <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 p-8 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg animate-float">
              <Users className="w-10 h-10 text-white" />
            </div>
          </div>

          <div className="space-y-6">
            {/* Login Type Selection */}
            <div className="flex bg-gray-100/80 backdrop-blur-sm rounded-xl p-1">
              <button
                onClick={() => setBeneficiaryLoginType('aadhaar')}
                className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-300 ${
                  beneficiaryLoginType === 'aadhaar'
                    ? 'bg-white text-blue-600 shadow-lg scale-105'
                    : 'text-gray-600 hover:text-blue-600 hover:bg-white/50'
                }`}
              >
                <CreditCard className="w-4 h-4 inline mr-2" />
                Aadhaar
              </button>
              <button
                onClick={() => setBeneficiaryLoginType('mobile')}
                className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-300 ${
                  beneficiaryLoginType === 'mobile'
                    ? 'bg-white text-blue-600 shadow-lg scale-105'
                    : 'text-gray-600 hover:text-blue-600 hover:bg-white/50'
                }`}
              >
                <Smartphone className="w-4 h-4 inline mr-2" />
                Mobile OTP
              </button>
            </div>

            {beneficiaryLoginType === 'aadhaar' ? (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Aadhaar Number
                </label>
                <input
                  type="text"
                  placeholder="Enter 12-digit Aadhaar number"
                  value={formData.aadhaar}
                  onChange={(e) => handleInputChange('aadhaar', e.target.value)}
                  className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-white/80 backdrop-blur-sm hover:shadow-md"
                  maxLength={12}
                />
              </div>
            ) : (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  placeholder="Enter mobile number"
                  value={formData.mobile}
                  onChange={(e) => handleInputChange('mobile', e.target.value)}
                  className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-white/80 backdrop-blur-sm hover:shadow-md"
                  maxLength={10}
                />
              </div>
            )}

            <button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 glow-on-hover">
              {beneficiaryLoginType === 'aadhaar' ? 'Verify Aadhaar' : 'Send OTP'}
            </button>

            {/* Mock login success for demo */}
            <button 
              onClick={() => setCurrentPage('beneficiary-dashboard')}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 glow-on-hover"
            >
              Demo Login (Skip Authentication)
            </button>

            <div className="flex items-center justify-center text-xs text-gray-500 bg-gray-50/80 backdrop-blur-sm rounded-lg p-3 mt-4">
              <Shield className="w-4 h-4 mr-2 text-green-500" />
              <span>Your data is secure and encrypted with 256-bit SSL</span>
            </div>
          </div>
        </div>

        <div className="text-center mt-8 animate-fade-in-up" style={{animationDelay: '0.4s'}}>
          <button
            onClick={() => setCurrentPage('login')}
            className="text-blue-600 hover:text-blue-700 font-medium bg-blue-50 hover:bg-blue-100 px-6 py-3 rounded-2xl transition-all duration-300 transform hover:-translate-y-1"
          >
            ← Back to Login Options
          </button>
        </div>
      </div>
    </div>
  );

  const renderOfficerLogin = () => (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-emerald-50 py-12 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 left-10 w-72 h-72 bg-green-400 rounded-full mix-blend-multiply filter blur-xl animate-blob"></div>
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-emerald-400 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 animate-fade-in-up">
          <h2 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4">Officer Login</h2>
          <p className="text-lg text-gray-600 font-light">Secure access for authorized personnel</p>
        </div>

        <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 p-8 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg animate-float">
              <Shield className="w-10 h-10 text-white" />
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Officer ID
              </label>
              <input
                type="text"
                placeholder="Enter your Officer ID"
                value={formData.officerId}
                onChange={(e) => handleInputChange('officerId', e.target.value)}
                className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 bg-white/80 backdrop-blur-sm hover:shadow-md"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showOfficerPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  className="w-full px-4 py-4 pr-12 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 bg-white/80 backdrop-blur-sm hover:shadow-md"
                />
                <button
                  type="button"
                  onClick={() => setShowOfficerPassword(!showOfficerPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                >
                  {showOfficerPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                2FA Code
              </label>
              <input
                type="text"
                placeholder="Enter 6-digit code"
                value={formData.twoFA}
                onChange={(e) => handleInputChange('twoFA', e.target.value)}
                className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 bg-white/80 backdrop-blur-sm hover:shadow-md"
                maxLength={6}
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 glow-on-hover"
              onClick={handleSecureLogin}
            >
              Secure Login
            </button>

            <div className="flex items-center justify-center text-xs text-gray-500 bg-gray-50/80 backdrop-blur-sm rounded-lg p-3 mt-4">
              <Lock className="w-4 h-4 mr-2 text-green-500" />
              <span>Multi-factor authentication enabled for security</span>
            </div>
          </div>
        </div>

        <div className="text-center mt-8 animate-fade-in-up" style={{animationDelay: '0.4s'}}>
          <button
            onClick={() => setCurrentPage('login')}
            className="text-green-600 hover:text-green-700 font-medium bg-green-50 hover:bg-green-100 px-6 py-3 rounded-2xl transition-all duration-300 transform hover:-translate-y-1"
          >
            ← Back to Login Options
          </button>
        </div>
      </div>
    </div>
  );

  const renderBeneficiarySignup = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-blue-900 mb-4">Beneficiary Registration</h2>
          <p className="text-lg text-gray-600">Start your journey to financial empowerment</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-blue-100 p-8">
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-10 h-10 text-blue-600" />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Aadhaar Number
              </label>
              <input
                type="text"
                placeholder="Enter 12-digit Aadhaar number"
                value={formData.aadhaar}
                onChange={(e) => handleInputChange('aadhaar', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                maxLength={12}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mobile Number
              </label>
              <input
                type="tel"
                placeholder="Enter mobile number"
                value={formData.mobile}
                onChange={(e) => handleInputChange('mobile', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                maxLength={10}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200">
              Create Account
            </button>

            <div className="flex items-center text-xs text-gray-500">
              <Shield className="w-4 h-4 mr-1" />
              <span>Your information is protected and secure</span>
            </div>
          </div>
        </div>

        <div className="text-center mt-8">
          <button
            onClick={() => setCurrentPage('signup')}
            className="text-blue-600 hover:text-blue-700 font-medium underline"
          >
            ← Back to Sign Up Options
          </button>
        </div>
      </div>
    </div>
  );

  const renderOfficerSignup = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-blue-900 mb-4">Officer Registration</h2>
          <p className="text-lg text-gray-600">Join our team of lending professionals</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-blue-100 p-8">
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-10 h-10 text-blue-600" />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Officer ID
              </label>
              <input
                type="text"
                placeholder="Enter your Officer ID"
                value={formData.officerId}
                onChange={(e) => handleInputChange('officerId', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                placeholder="Enter official email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showOfficerPassword ? 'text' : 'password'}
                  placeholder="Create a strong password"
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowOfficerPassword(!showOfficerPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                >
                  {showOfficerPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button className="w-full bg-blue-800 hover:bg-blue-900 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200">
              Create Officer Account
            </button>

            <div className="flex items-center text-xs text-gray-500">
              <Lock className="w-4 h-4 mr-1" />
              <span>Account requires admin approval</span>
            </div>
          </div>
        </div>

        <div className="text-center mt-8">
          <button
            onClick={() => setCurrentPage('signup')}
            className="text-blue-600 hover:text-blue-700 font-medium underline"
          >
            ← Back to Sign Up Options
          </button>
        </div>
      </div>
    </div>
  );

  const renderBeneficiaryDashboard = () => (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl shadow-lg p-8 text-white mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Welcome back, {beneficiaryData.name}!</h1>
              <p className="text-blue-100 text-lg">Manage your loan applications and track your credit journey</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold mb-1">{beneficiaryData.creditScore}</div>
              <div className="text-blue-200">Credit Score</div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Panel - Loan Status & History */}
          <div className="lg:col-span-1 space-y-6">
            {/* Current Loan Status */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <Target className="w-6 h-6 text-blue-600 mr-2" />
                Current Loan Status
              </h2>
              <div className="text-center">
                <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium mb-4 ${
                  beneficiaryData.currentLoanStatus === 'Approved' 
                    ? 'bg-green-100 text-green-800' 
                    : beneficiaryData.currentLoanStatus === 'Rejected'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {beneficiaryData.currentLoanStatus === 'Approved' && <CheckCircle className="w-4 h-4 mr-1" />}
                  {beneficiaryData.currentLoanStatus === 'Rejected' && <X className="w-4 h-4 mr-1" />}
                  {beneficiaryData.currentLoanStatus === 'Waiting' && <Clock className="w-4 h-4 mr-1" />}
                  {beneficiaryData.currentLoanStatus}
                </div>
                <p className="text-gray-600">Latest Application Status</p>
              </div>
            </div>

            {/* Credit Score Display */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <TrendingUp className="w-6 h-6 text-blue-600 mr-2" />
                Your Credit Score
              </h2>
              <div className="text-center">
                <div className="relative w-32 h-32 mx-auto mb-4">
                  <div className="w-32 h-32 rounded-full border-8 border-blue-100 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-600">{beneficiaryData.creditScore}</div>
                      <div className="text-sm text-gray-500">Excellent</div>
                    </div>
                  </div>
                </div>
                <p className="text-gray-600 text-sm">Based on your financial profile and payment history</p>
              </div>
            </div>

            {/* Previous Applications */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <FileText className="w-6 h-6 text-blue-600 mr-2" />
                Previous Applications
              </h2>
              <div className="space-y-3">
                {beneficiaryData.previousApplications.map((app, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <div className="font-semibold text-gray-800">{app.id}</div>
                        <div className="text-sm text-gray-600">{app.amount}</div>
                      </div>
                      <div className={`px-2 py-1 rounded text-xs font-medium ${
                        app.status === 'Approved' 
                          ? 'bg-green-100 text-green-800' 
                          : app.status === 'Rejected'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {app.status}
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">Score: {app.creditScore}</span>
                      <span className="text-gray-500">{app.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Loan Approval Timeline */}
            {applications.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <Clock className="w-6 h-6 text-blue-600 mr-2" />
                  Loan Application Timeline
                </h2>
                <div className="space-y-4">
                  {applications
                    .filter(app => app.beneficiaryId === 'BEN-USER')
                    .map((app, index) => (
                      <div key={app.id} className="relative pl-6">
                        <div className="absolute left-0 top-0 w-3 h-3 bg-blue-500 rounded-full"></div>
                        {index < applications.filter(a => a.beneficiaryId === 'BEN-USER').length - 1 && (
                          <div className="absolute left-1.5 top-3 w-0.5 h-full bg-gray-200"></div>
                        )}
                        <div className="pb-4">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="font-semibold text-gray-800">{app.id}</h4>
                            <div className={`px-2 py-1 rounded text-xs font-medium ${
                              app.status === 'Approved' 
                                ? 'bg-green-100 text-green-800' 
                                : app.status === 'Rejected'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {app.status}
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mb-1">
                            Amount: ₹{app.loanAmount.toLocaleString()}
                          </p>
                          <p className="text-sm text-gray-600 mb-1">
                            Credit Score: {app.compositeScore}
                          </p>
                          {app.autoApproved && (
                            <p className="text-sm text-green-600 font-medium">
                              ✓ Auto-approved due to high credit score
                            </p>
                          )}
                          {app.status === 'Approved' && !app.autoApproved && (
                            <p className="text-sm text-blue-600 font-medium">
                              ✓ Approved by loan officer
                            </p>
                          )}
                          {app.status === 'Waiting' && (
                            <p className="text-sm text-yellow-600 font-medium">
                              ⏳ Under review by loan officer
                            </p>
                          )}
                          <p className="text-xs text-gray-500">
                            Submitted: {app.submissionDate}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Panel - Loan Application Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <CreditCard className="w-7 h-7 text-blue-600 mr-3" />
                New Loan Application
              </h2>

              {/* Progress Indicator */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-blue-600">Application Progress</span>
                  <span className="text-sm font-medium text-blue-600">Step 1 of 3</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '33%' }}></div>
                </div>
              </div>

              <form className="space-y-6" onSubmit={handleLoanSubmission}>
                {/* Demo Instructions */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                  <div className="flex items-start">
                    <HelpCircle className="w-5 h-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="text-sm font-medium text-yellow-800 mb-2">🎯 Demo Guide - Easy Testing</h4>
                      <div className="text-sm text-yellow-700 space-y-1">
                        <p><strong>Auto-Approval (Score &gt; 80):</strong> Enter amount ≤ ₹50,000</p>
                        <p><strong>Officer Review (Score ≤ 80):</strong> Enter amount ₹51,000 - ₹2,00,000</p>
                        <p><strong>Low Score:</strong> Enter amount &gt; ₹2,00,000</p>
                        <p className="text-xs pt-1">💡 Upload documents and select purpose for bonus points!</p>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Loan Amount */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Loan Amount Required *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-gray-500">₹</span>
                    <input
                      type="number"
                      placeholder="Enter amount (e.g., 50000)"
                      value={formData.loanAmount}
                      onChange={(e) => handleInputChange('loanAmount', e.target.value)}
                      className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Minimum: ₹10,000 | Maximum: ₹5,00,000</p>
                </div>

                {/* Purpose of Loan */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Purpose of Loan *
                  </label>
                  <select
                    value={formData.loanPurpose}
                    onChange={(e) => handleInputChange('loanPurpose', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select loan purpose</option>
                    <option value="business">Business Development</option>
                    <option value="education">Education</option>
                    <option value="agriculture">Agriculture</option>
                    <option value="housing">Housing</option>
                    <option value="medical">Medical Emergency</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* Document Upload Section */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-4">
                    Required Documents *
                  </label>
                  <div className="grid md:grid-cols-2 gap-4">
                    {[
                      { name: 'Electricity Bill', icon: Zap },
                      { name: 'Mobile Recharge Statement', icon: Smartphone },
                      { name: 'Utility Bills', icon: FileText },
                      { name: 'Financial Statements', icon: CreditCard }
                    ].map((doc, index) => {
                      const isUploaded = uploadedDocuments.some(fileName => 
                        fileName.toLowerCase().includes(doc.name.split(' ')[0].toLowerCase())
                      );
                      return (
                        <div key={index} className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors">
                          <doc.icon className={`w-8 h-8 mx-auto mb-2 ${isUploaded ? 'text-green-600' : 'text-gray-400'}`} />
                          <p className="text-sm font-medium text-gray-700 mb-2">{doc.name}</p>
                          {isUploaded ? (
                            <div className="flex items-center justify-center text-green-600 text-xs">
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Uploaded
                            </div>
                          ) : (
                            <label className="cursor-pointer">
                              <input
                                type="file"
                                className="hidden"
                                onChange={handleFileUpload}
                                accept=".pdf,.jpg,.jpeg,.png"
                              />
                              <span className="text-blue-600 text-xs hover:text-blue-700">Click to upload</span>
                            </label>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Accepted formats: PDF, JPG, PNG (Max size: 5MB each)
                  </p>
                  {uploadedDocuments.length > 0 && (
                    <div className="mt-3">
                      <p className="text-sm text-green-600 font-medium">
                        Uploaded files ({uploadedDocuments.length}):
                      </p>
                      <ul className="text-xs text-gray-600">
                        {uploadedDocuments.map((doc, index) => (
                          <li key={index} className="flex items-center">
                            <CheckCircle className="w-3 h-3 text-green-500 mr-1" />
                            {doc}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 pt-6">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center"
                  >
                    <ArrowRight className="w-5 h-5 mr-2" />
                    Submit Application
                  </button>
                  <button
                    type="button"
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center"
                  >
                    <TrendingUp className="w-5 h-5 mr-2" />
                    Rescore Profile
                  </button>
                </div>

                {/* Help Text */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start">
                    <HelpCircle className="w-5 h-5 text-blue-600 mr-2 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-medium text-blue-800 mb-1">Need Help?</h4>
                      <p className="text-sm text-blue-700">
                        Upload recent documents to improve your credit score. The 'Rescore Profile' option 
                        allows you to update your application with new financial data.
                      </p>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderFooter = () => (
    <footer className="bg-black border-t border-purple-700/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-700 to-pink-700 rounded-lg flex items-center justify-center shadow-lg">
                <span className="text-white font-bold">NBCFDC</span>
              </div>
              <div>
                <h4 className="text-xl font-bold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">NBCFDC</h4>
                <p className="text-purple-200">Digital Lending Platform</p>
              </div>
            </div>
            <p className="text-purple-100 mb-4">
              Empowering financial inclusion through technology-driven, fair, and transparent lending solutions.
            </p>
            <p className="text-purple-200 font-medium bg-gray-950/50 backdrop-blur-sm px-4 py-2 rounded-full inline-block border border-purple-700/30">Fair. Transparent. Inclusive Lending.</p>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4 text-white">Quick Links</h4>
            <div className="space-y-3">
              <button
                onClick={() => setCurrentPage('landing')}
                className="block text-purple-200 hover:text-white transition-colors duration-300 hover:bg-gray-950/50 px-3 py-1 rounded-lg"
              >
                About
              </button>
              <button
                onClick={() => setCurrentPage('login')}
                className="block text-purple-200 hover:text-white transition-colors duration-300 hover:bg-gray-950/50 px-3 py-1 rounded-lg"
              >
                Login
              </button>
              <button
                onClick={() => setCurrentPage('signup')}
                className="block text-purple-200 hover:text-white transition-colors duration-300 hover:bg-gray-950/50 px-3 py-1 rounded-lg"
              >
                Sign Up
              </button>
              <a href="#" className="block text-purple-200 hover:text-white transition-colors duration-300 hover:bg-gray-950/50 px-3 py-1 rounded-lg">
                Contact
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4 text-white">Support</h4>
            <div className="space-y-3">
              <a href="#" className="flex items-center text-purple-200 hover:text-white transition-colors duration-300 hover:bg-gray-950/50 px-3 py-2 rounded-lg">
                <HelpCircle className="w-5 h-5 mr-3 text-purple-400" />
                FAQs
              </a>
              <a href="mailto:help@nbcfdc.gov.in" className="flex items-center text-purple-200 hover:text-white transition-colors duration-300 hover:bg-gray-950/50 px-3 py-2 rounded-lg">
                <Mail className="w-5 h-5 mr-3 text-purple-400" />
                help@nbcfdc.gov.in
              </a>
              <a href="#" className="flex items-center text-purple-200 hover:text-white transition-colors duration-300 hover:bg-gray-950/50 px-3 py-2 rounded-lg">
                <MessageCircle className="w-5 h-5 mr-3 text-purple-400" />
                Live Chat
              </a>
              <div className="flex items-center text-purple-200 bg-gray-950/50 px-3 py-2 rounded-lg border border-purple-700/30">
                <Phone className="w-5 h-5 mr-3 text-purple-400" />
                1800-XXX-XXXX
              </div>
            </div>
          </div>
        </div>
        
        <div className="border-t border-purple-700/30 mt-8 pt-8 text-center">
          <p className="text-purple-200 text-sm">
            © 2025 National Backward Classes Finance and Development Corporation. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );

  return (
    <div className="min-h-screen">
      {renderNavigation()}
      {currentPage === 'landing' && renderLandingPage()}
      {currentPage === 'login' && renderLoginPage()}
      {currentPage === 'signup' && renderSignupPage()}
      {currentPage === 'beneficiary-login' && renderBeneficiaryLogin()}
      {currentPage === 'officer-login' && renderOfficerLogin()}
      {currentPage === 'beneficiary-signup' && renderBeneficiarySignup()}
      {currentPage === 'officer-signup' && renderOfficerSignup()}
      {currentPage === 'beneficiary-dashboard' && renderBeneficiaryDashboard()}
      {currentPage === 'officer-dashboard' && renderOfficerDashboard()}
      {currentPage !== 'officer-dashboard' && renderFooter()}
      
      {/* Modals */}
      {showCreditScoreModal && <CreditScoreModal />}
      {showApprovalModal && <ApprovalModal />}
      
      {/* Notification Toast */}
      <NotificationToast />
    </div>
  );
}

export default App;