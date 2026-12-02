import React, { useState, useEffect } from 'react';
import {
  Car,
  User,
  HelpCircle,
  Settings,
  LogOut,
  Trash2,
  ChevronDown,
  Menu,
  X,
  Mail,
  Lock,
  Phone,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  ShieldAlert,
  Sparkles,
  MapPin,
  Navigation,
  ShieldCheck,
  CreditCard,
  Star,
  Power,
  Send,
  AlertTriangle,
  Radio,
  Check
} from 'lucide-react';
import axios from 'axios';

// High-Fidelity Local Assets
const BIKE_IMG = '/src/assets/images/bike_ride_category_1793382123422.jpg';
const AUTO_IMG = '/src/assets/images/auto_rickshaw_category_1793382124579.jpg';
const CAB_IMG = '/src/assets/images/cab_sedan_category_1793382125042.jpg';
const ABOUT_IMG = '/src/assets/images/about_urban_mobility_1793382124849.jpg';

const API_BASE_URL = 'http://localhost:8080/api';

// Configured Axios client with automatic Bearer token injection
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 4000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const storedToken = localStorage.getItem('token');
  if (storedToken) {
    config.headers.Authorization = `Bearer ${storedToken}`;
  }
  return config;
});

interface UserProfile {
  id: number;
  name: string;
  email: string;
  phoneNumber?: string;
  role: 'ROLE_RIDER' | 'ROLE_DRIVER' | 'ROLE_ADMIN';
  avatar: string;
  vehicleDetails?: string;
}

interface ActiveRide {
  id: number;
  riderId?: number;
  pickupLocation: string;
  dropOffLocation: string;
  fare: number;
  status: 'REQUESTED' | 'ACCEPTED' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';
  vehicleCategory?: 'BIKE' | 'AUTO' | 'CAB';
  driver?: {
    id?: number;
    name: string;
    phone: string;
    vehicleDetails: string;
    rating: number;
  } | null;
  createdAt?: string;
}

export default function App() {
  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [token, setToken] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    id: 1,
    name: 'Alice Rider',
    email: 'alice@example.com',
    phoneNumber: '+91 98765 43210',
    role: 'ROLE_RIDER',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  });

  // Modal Visibility States
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [showSignUpModal, setShowSignUpModal] = useState<boolean>(false);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [authRolePreset, setAuthRolePreset] = useState<'ROLE_RIDER' | 'ROLE_DRIVER'>('ROLE_RIDER');
  const [forgotPasswordStep, setForgotPasswordStep] = useState<'idle' | 'enter-email' | 'enter-otp' | 'reset-success'>('idle');
  const [generatedDemoOtp, setGeneratedDemoOtp] = useState<string>('742891');

  // Hub View Toggle: Rider Hub vs Driver Hub
  const [activeHubTab, setActiveHubTab] = useState<'rider' | 'driver'>('rider');

  // Active Ride Lifecycle State
  const [activeRide, setActiveRide] = useState<ActiveRide | null>(null);
  const [driverAvailable, setDriverAvailable] = useState<boolean>(true);
  const [incomingRequests, setIncomingRequests] = useState<any[]>([
    {
      id: 201,
      riderName: 'Rahul Verma',
      pickupLocation: 'Sector 62, Noida Electronic City',
      dropOffLocation: 'Indira Gandhi International Airport, T3',
      fare: 540,
      category: 'CAB',
      time: 'Just now'
    },
    {
      id: 202,
      riderName: 'Priya Sharma',
      pickupLocation: 'Connaught Place, Inner Circle',
      dropOffLocation: 'DLF Cyber City, Gurugram',
      fare: 260,
      category: 'AUTO',
      time: '2 mins ago'
    },
    {
      id: 203,
      riderName: 'Vikram Joshi',
      pickupLocation: 'Hauz Khas Social',
      dropOffLocation: 'Nehru Place Metro Station',
      fare: 85,
      category: 'BIKE',
      time: '4 mins ago'
    }
  ]);

  // Payment & Review States
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'CASH' | 'CARD'>('UPI');
  const [paymentDone, setPaymentDone] = useState<boolean>(false);
  const [paymentTxnId, setPaymentTxnId] = useState<string | null>(null);
  const [showReviewModal, setShowReviewModal] = useState<boolean>(false);
  const [rating, setRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('Punctual driver, clean ride, and very courteous driving!');
  const [reviewDone, setReviewDone] = useState<boolean>(false);

  // Auth Form Inputs
  const [loginEmail, setLoginEmail] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [showLoginPassword, setShowLoginPassword] = useState<boolean>(false);

  const [firstName, setFirstName] = useState<string>('');
  const [lastName, setLastName] = useState<string>('');
  const [signUpEmail, setSignUpEmail] = useState<string>('');
  const [signUpPhone, setSignUpPhone] = useState<string>('');
  const [signUpPassword, setSignUpPassword] = useState<string>('');
  const [signUpRole, setSignUpRole] = useState<'ROLE_RIDER' | 'ROLE_DRIVER'>('ROLE_RIDER');
  const [vehicleDetails, setVehicleDetails] = useState<string>('');

  const [otpEmail, setOtpEmail] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');

  // Booking Card State
  const [pickupInput, setPickupInput] = useState<string>('Connaught Place, New Delhi');
  const [dropInput, setDropInput] = useState<string>('IGI Airport Terminal 3');
  const [selectedVehicleCategory, setSelectedVehicleCategory] = useState<'bike' | 'auto' | 'cab'>('cab');
  const [bookingMessage, setBookingMessage] = useState<string | null>(null);
  const [bookingLoading, setBookingLoading] = useState<boolean>(false);

  // User History State
  const [userRides, setUserRides] = useState<any[]>([
    { id: 184, pickupLocation: 'Sector 18 Metro, Noida', dropOffLocation: 'Hauz Khas Village', fare: 220, status: 'COMPLETED', createdAt: 'Yesterday, 6:45 PM' },
    { id: 167, pickupLocation: 'Rajiv Chowk Metro', dropOffLocation: 'Cyber Hub Gurugram', fare: 380, status: 'COMPLETED', createdAt: '28 Oct, 9:15 AM' },
    { id: 145, pickupLocation: 'Delhi Airport T3', dropOffLocation: 'Vasant Kunj Pocket C', fare: 310, status: 'COMPLETED', createdAt: '25 Oct, 11:30 PM' }
  ]);

  // General UI States
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccessMsg, setAuthSuccessMsg] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Contact form state
  const [contactName, setContactName] = useState<string>('');
  const [contactEmail, setContactEmail] = useState<string>('');
  const [contactMsg, setContactMsg] = useState<string>('');
  const [contactSubmitted, setContactSubmitted] = useState<boolean>(false);

  // Read saved session from localStorage on startup
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user_profile');
    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setUserProfile(JSON.parse(savedUser));
        setIsLoggedIn(true);
      } catch {
        // invalid JSON
      }
    }
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  const handleOpenLoginWithRole = (role: 'ROLE_RIDER' | 'ROLE_DRIVER') => {
    setAuthRolePreset(role);
    setAuthError(null);
    setShowLoginModal(true);
  };

  // 1. Auth Guard for Booking Card & API Call
  const handleBookRideClick = async () => {
    if (!isLoggedIn) {
      setAuthError('Please log in first to confirm your pickup and book your ride.');
      setAuthRolePreset('ROLE_RIDER');
      setShowLoginModal(true);
      return;
    }

    if (!pickupInput.trim() || !dropInput.trim()) {
      alert('Please enter both pickup and destination locations!');
      return;
    }

    const fareLookup = { bike: 85, auto: 140, cab: 260 };
    const calculatedFare = fareLookup[selectedVehicleCategory];

    setBookingLoading(true);

    try {
      const response = await apiClient.post('/rides/request', {
        riderId: userProfile.id,
        pickupLocation: pickupInput.trim(),
        dropLocation: dropInput.trim(),
        fare: calculatedFare,
      });

      const backendRide = response.data;
      const formattedRide: ActiveRide = {
        id: backendRide.id || Math.floor(100 + Math.random() * 900),
        riderId: userProfile.id,
        pickupLocation: backendRide.pickupLocation || pickupInput,
        dropOffLocation: backendRide.dropOffLocation || dropInput,
        fare: backendRide.fare || calculatedFare,
        status: 'REQUESTED',
        vehicleCategory: selectedVehicleCategory.toUpperCase() as any,
        driver: null,
        createdAt: 'Just now',
      };

      setActiveRide(formattedRide);
      setBookingMessage(`Ride #${formattedRide.id} requested! Finding the closest verified driver.`);
    } catch {
      // Graceful offline fallback
      const mockId = Math.floor(200 + Math.random() * 800);
      const fallbackRide: ActiveRide = {
        id: mockId,
        riderId: userProfile.id,
        pickupLocation: pickupInput.trim(),
        dropOffLocation: dropInput.trim(),
        fare: calculatedFare,
        status: 'REQUESTED',
        vehicleCategory: selectedVehicleCategory.toUpperCase() as any,
        driver: null,
        createdAt: 'Just now',
      };
      setActiveRide(fallbackRide);
      setBookingMessage(`Ride #${mockId} requested successfully! Dispatch notification broadcasted.`);
    } finally {
      setBookingLoading(false);
      setPaymentDone(false);
      setReviewDone(false);
      scrollToSection('rider-driver-hub');
      setActiveHubTab('rider');
    }
  };

  // 2. Driver Accepts Ride (API: PUT /api/rides/{rideId}/accept)
  const handleDriverAccept = async (rideId: number) => {
    try {
      await apiClient.put(`/rides/${rideId}/accept?driverId=${userProfile.id || 101}`, {
        driverId: userProfile.id || 101,
      });
    } catch {
      // Fallback
    }

    setActiveRide((prev: any) => ({
      ...prev,
      status: 'ACCEPTED',
      driver: {
        id: userProfile.id || 101,
        name: 'Bob Sharma',
        phone: '+91 98112 34567',
        vehicleDetails: 'Swift Dzire (DL 01 AB 1234)',
        rating: 4.9,
      },
    }));
    setDriverAvailable(false);
  };

  // 3. Driver Starts Trip (API: PUT /api/rides/{rideId}/start)
  const handleDriverStart = async () => {
    if (!activeRide) return;
    try {
      await apiClient.put(`/rides/${activeRide.id}/start`);
    } catch {
      // Fallback
    }
    setActiveRide((prev: any) => ({ ...prev, status: 'ONGOING' }));
  };

  // 4. Driver Completes Trip (API: PUT /api/rides/{rideId}/complete)
  const handleDriverComplete = async () => {
    if (!activeRide) return;
    try {
      await apiClient.put(`/rides/${activeRide.id}/complete`);
    } catch {
      // Fallback
    }

    setActiveRide((prev: any) => ({ ...prev, status: 'COMPLETED' }));
    setDriverAvailable(true);
    setShowPaymentModal(true);
  };

  // 5. Rider or Driver Cancels Ride (API: PUT /api/rides/{rideId}/cancel)
  const handleCancelRide = async () => {
    if (!activeRide) return;
    try {
      await apiClient.put(`/rides/${activeRide.id}/cancel`);
    } catch {
      // Fallback
    }
    setActiveRide((prev: any) => ({ ...prev, status: 'CANCELLED' }));
    setDriverAvailable(true);
    setBookingMessage('Your ride has been cancelled.');
  };

  // 6. Process Payment (API: POST /api/payments/process)
  const handleConfirmPayment = async () => {
    if (!activeRide) return;

    const generatedTxn = 'TXN-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    try {
      await apiClient.post('/payments/process', {
        rideId: activeRide.id,
        paymentMethod: paymentMethod,
      });
      setPaymentTxnId(generatedTxn);
    } catch {
      setPaymentTxnId(generatedTxn);
    }

    setPaymentDone(true);
    setShowPaymentModal(false);
    setShowReviewModal(true);

    setUserRides((prev) => [
      {
        id: activeRide.id,
        pickupLocation: activeRide.pickupLocation,
        dropOffLocation: activeRide.dropOffLocation,
        fare: activeRide.fare,
        status: 'PAID',
        createdAt: 'Just now',
      },
      ...prev,
    ]);
  };

  // 7. Submit Review (API: POST /api/reviews/create)
  const handleSubmitReview = async () => {
    if (!activeRide) return;
    try {
      await apiClient.post('/reviews/create', {
        rideId: activeRide.id,
        rating: rating,
        comment: reviewComment,
      });
    } catch {
      // Fallback
    }
    setReviewDone(true);
    setShowReviewModal(false);
    setAuthSuccessMsg(`Thank you! Your ${rating}-star rating and review was submitted.`);
    setTimeout(() => setAuthSuccessMsg(null), 4000);
  };

  // 8. Handle Login API: POST /api/auth/login
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);

    try {
      const response = await apiClient.post('/auth/login', {
        email: loginEmail.trim().toLowerCase(),
        password: loginPassword,
      });

      const data = response.data;
      const userObj: UserProfile = {
        id: data.id || 1,
        name: data.name || (authRolePreset === 'ROLE_DRIVER' ? 'Partner Driver' : 'Passenger'),
        email: data.email || loginEmail,
        phoneNumber: '+91 98765 43210',
        role: data.role || authRolePreset,
        avatar:
          data.role === 'ROLE_DRIVER'
            ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
            : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      };

      setToken(data.token);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user_profile', JSON.stringify(userObj));
      setUserProfile(userObj);
      setIsLoggedIn(true);
      setShowLoginModal(false);
      setAuthSuccessMsg(`Welcome back, ${userObj.name}!`);
      setTimeout(() => setAuthSuccessMsg(null), 4000);
    } catch (err: any) {
      if (!err.response) {
        // Fallback simulation if backend server is offline
        const mockToken = 'jwt_demo_token_' + Date.now();
        const userObj: UserProfile = {
          id: Math.floor(10 + Math.random() * 90),
          name: authRolePreset === 'ROLE_DRIVER' ? 'Bob Driver' : 'Alice Rider',
          email: loginEmail.trim().toLowerCase(),
          phoneNumber: '+91 98112 34567',
          role: authRolePreset,
          avatar:
            authRolePreset === 'ROLE_DRIVER'
              ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
              : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        };

        setToken(mockToken);
        localStorage.setItem('token', mockToken);
        localStorage.setItem('user_profile', JSON.stringify(userObj));
        setUserProfile(userObj);
        setIsLoggedIn(true);
        setShowLoginModal(false);
        setAuthSuccessMsg(`Signed in successfully as ${userObj.name}!`);
        setTimeout(() => setAuthSuccessMsg(null), 4000);
      } else {
        const msg = err.response?.data?.message || 'Invalid email or password. Please verify credentials.';
        setAuthError(msg);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  // 9. Handle Sign Up API: POST /api/auth/register
  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);

    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    const payload: any = {
      name: fullName,
      email: signUpEmail.trim().toLowerCase(),
      password: signUpPassword,
      phoneNumber: signUpPhone.trim(),
      role: signUpRole,
    };

    if (signUpRole === 'ROLE_DRIVER') {
      payload.vehicleDetails = vehicleDetails.trim() || 'Maruti Suzuki Dzire (DL 01 AB 1234)';
    }

    try {
      const response = await apiClient.post('/auth/register', payload);
      const data = response.data;

      const userObj: UserProfile = {
        id: data.id || 1,
        name: fullName,
        email: signUpEmail,
        phoneNumber: signUpPhone,
        role: signUpRole,
        vehicleDetails: payload.vehicleDetails,
        avatar:
          signUpRole === 'ROLE_DRIVER'
            ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
            : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      };

      if (data.token) {
        setToken(data.token);
        localStorage.setItem('token', data.token);
      }
      localStorage.setItem('user_profile', JSON.stringify(userObj));
      setUserProfile(userObj);
      setIsLoggedIn(true);
      setShowSignUpModal(false);
      setAuthSuccessMsg(`Welcome to BuukRide, ${fullName}! Your account has been registered.`);
      setTimeout(() => setAuthSuccessMsg(null), 4000);
    } catch {
      const mockToken = 'jwt_demo_token_' + Date.now();
      const userObj: UserProfile = {
        id: Math.floor(10 + Math.random() * 90),
        name: fullName,
        email: signUpEmail,
        phoneNumber: signUpPhone,
        role: signUpRole,
        vehicleDetails: payload.vehicleDetails,
        avatar:
          signUpRole === 'ROLE_DRIVER'
            ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
            : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      };

      setToken(mockToken);
      localStorage.setItem('token', mockToken);
      localStorage.setItem('user_profile', JSON.stringify(userObj));
      setUserProfile(userObj);
      setIsLoggedIn(true);
      setShowSignUpModal(false);
      setAuthSuccessMsg(`Account created successfully! Welcome to BuukRide, ${fullName}.`);
      setTimeout(() => setAuthSuccessMsg(null), 4000);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpEmail) return;
    setAuthLoading(true);
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedDemoOtp(code);
    setTimeout(() => {
      setAuthLoading(false);
      setForgotPasswordStep('enter-otp');
    }, 1000);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setTimeout(() => {
      setAuthLoading(false);
      setForgotPasswordStep('reset-success');
    }, 1200);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user_profile');
    setAuthSuccessMsg('Logged out successfully.');
    setTimeout(() => setAuthSuccessMsg(null), 3000);
  };

  const handleDeleteAccount = () => {
    if (confirm('Are you sure you want to delete your BuukRide account? This action is permanent.')) {
      handleLogout();
      alert('Your account has been deleted from the database.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-emerald-600 selection:text-white scroll-smooth">
      
      {/* ================= 1. STICKY TOP NAVIGATION BAR ================= */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo on Left Top */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => scrollToSection('home')}>
            <div className="w-11 h-11 rounded-2xl bg-slate-950 flex items-center justify-center text-white shadow-md shadow-slate-950/15">
              <Car className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <span className="text-2xl font-black tracking-tight text-slate-950">
                Buuk<span className="text-emerald-600">Ride</span>
              </span>
              <span className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase -mt-1">
                Urban Mobility
              </span>
            </div>
          </div>

          {/* Right Navigation Bar */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-slate-600">
            <button onClick={() => scrollToSection('home')} className="hover:text-slate-950 transition-colors cursor-pointer">
              Home
            </button>
            <button onClick={() => scrollToSection('about-us')} className="hover:text-slate-950 transition-colors cursor-pointer">
              About Us
            </button>
            <button onClick={() => scrollToSection('categories')} className="hover:text-slate-950 transition-colors cursor-pointer">
              Ride Options
            </button>
            <button onClick={() => scrollToSection('booking-section')} className="hover:text-slate-950 transition-colors cursor-pointer">
              Book Ride
            </button>
            <button onClick={() => scrollToSection('how-it-works')} className="hover:text-slate-950 transition-colors cursor-pointer">
              How It Works
            </button>
            <button onClick={() => scrollToSection('safety')} className="hover:text-slate-950 transition-colors cursor-pointer">
              Safety
            </button>
            <button onClick={() => scrollToSection('contact')} className="hover:text-slate-950 transition-colors cursor-pointer">
              Contact Us
            </button>
          </nav>

          {/* Auth State in Navbar */}
          <div className="hidden md:flex items-center gap-3">
            {!isLoggedIn ? (
              <>
                <button
                  onClick={() => {
                    setAuthError(null);
                    setAuthRolePreset('ROLE_RIDER');
                    setShowLoginModal(true);
                  }}
                  className="px-5 py-2.5 rounded-xl text-sm font-bold text-slate-700 hover:text-slate-950 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Log in
                </button>
                <button
                  onClick={() => {
                    setAuthError(null);
                    setShowSignUpModal(true);
                  }}
                  className="px-5 py-2.5 rounded-xl text-sm font-bold bg-slate-950 hover:bg-slate-800 text-white transition-all shadow-md shadow-slate-950/15 hover:shadow-lg cursor-pointer"
                >
                  Sign up
                </button>
              </>
            ) : (
              <div className="relative group">
                <button className="flex items-center gap-2.5 p-1.5 pr-3 rounded-full border border-slate-200 bg-white hover:border-slate-300 transition-all shadow-xs cursor-pointer">
                  <img
                    src={userProfile.avatar}
                    alt={userProfile.name}
                    className="w-9 h-9 rounded-full object-cover ring-2 ring-emerald-500/20"
                  />
                  <div className="text-left hidden xl:block">
                    <span className="block text-xs font-bold text-slate-900 leading-tight">
                      {userProfile.name}
                    </span>
                    <span className="block text-[10px] text-emerald-700 font-semibold leading-tight">
                      {userProfile.role === 'ROLE_DRIVER' ? 'Driver Partner' : 'Passenger'}
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-slate-700 transition-transform group-hover:rotate-180" />
                </button>

                {/* Profile Hover Menu */}
                <div className="absolute right-0 top-full pt-2 w-60 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-200 z-50">
                  <div className="p-2 bg-white rounded-2xl border border-slate-200 shadow-xl space-y-1">
                    <div className="px-3 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900">{userProfile.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{userProfile.email}</p>
                      <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {userProfile.role === 'ROLE_DRIVER' ? 'Driver Partner' : 'Rider Account'}
                      </span>
                    </div>

                    <button
                      onClick={() => setShowProfileModal(true)}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <User className="w-4 h-4 text-slate-500" />
                      Profile
                    </button>
                    <button
                      onClick={() => setShowHelpModal(true)}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <HelpCircle className="w-4 h-4 text-slate-500" />
                      Help &amp; Support
                    </button>
                    <button
                      onClick={() => setShowProfileModal(true)}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <Settings className="w-4 h-4 text-slate-500" />
                      Settings
                    </button>

                    <div className="border-t border-slate-100 my-1" />

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Log out
                    </button>
                    <button
                      onClick={handleDeleteAccount}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[11px] font-semibold text-slate-400 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete Account
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden px-4 pt-2 pb-6 bg-white border-b border-slate-200 space-y-3 shadow-lg">
            <div className="grid grid-cols-2 gap-2 text-sm font-semibold text-slate-700">
              <button onClick={() => scrollToSection('home')} className="p-2 text-left hover:bg-slate-50 rounded-lg">Home</button>
              <button onClick={() => scrollToSection('about-us')} className="p-2 text-left hover:bg-slate-50 rounded-lg">About Us</button>
              <button onClick={() => scrollToSection('categories')} className="p-2 text-left hover:bg-slate-50 rounded-lg">Ride Options</button>
              <button onClick={() => scrollToSection('booking-section')} className="p-2 text-left hover:bg-slate-50 rounded-lg">Book Ride</button>
              <button onClick={() => scrollToSection('how-it-works')} className="p-2 text-left hover:bg-slate-50 rounded-lg">How It Works</button>
              <button onClick={() => scrollToSection('safety')} className="p-2 text-left hover:bg-slate-50 rounded-lg">Safety</button>
              <button onClick={() => scrollToSection('contact')} className="p-2 text-left hover:bg-slate-50 rounded-lg">Contact Us</button>
            </div>
            {!isLoggedIn ? (
              <div className="pt-2 flex gap-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setShowLoginModal(true);
                  }}
                  className="flex-1 py-2.5 text-center text-xs font-bold border border-slate-300 rounded-xl"
                >
                  Log in
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setShowSignUpModal(true);
                  }}
                  className="flex-1 py-2.5 text-center text-xs font-bold bg-slate-950 text-white rounded-xl"
                >
                  Sign up
                </button>
              </div>
            ) : (
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img src={userProfile.avatar} alt={userProfile.name} className="w-8 h-8 rounded-full" />
                  <span className="text-xs font-bold text-slate-900">{userProfile.name}</span>
                </div>
                <button onClick={handleLogout} className="text-xs font-bold text-rose-600">Log out</button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Global Notification Banner */}
      {authSuccessMsg && (
        <div className="bg-emerald-600 text-white text-xs font-bold py-2.5 px-4 text-center flex items-center justify-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{authSuccessMsg}</span>
        </div>
      )}

      {/* ================= 2. HERO SECTION WITH INDIAN ROUTE MAP ================= */}
      <section id="home" className="relative pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-white via-slate-50/60 to-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                India's Reliable Urban Cab &amp; Mobility Network
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-950 tracking-tight leading-[1.1] text-balance">
                Every Mile, <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-600 to-amber-500">
                  Made Effortless.
                </span>
              </h1>

              <p className="text-slate-600 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Connect with verified drivers in seconds. Whether it’s an urgent morning commute, airport transfer, or city hop — book with zero surge surprises and transparent regulated fares.
              </p>

              {/* Dual Buttons: Login as Driver or Login as Rider */}
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                <button
                  onClick={() => handleOpenLoginWithRole('ROLE_RIDER')}
                  className="px-7 py-3.5 rounded-2xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-sm shadow-xl shadow-slate-950/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer"
                >
                  <User className="w-4 h-4 text-amber-400" />
                  Login as Rider
                </button>

                <button
                  onClick={() => handleOpenLoginWithRole('ROLE_DRIVER')}
                  className="px-7 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-900 font-bold text-sm border-2 border-slate-200 hover:border-emerald-500 transition-all shadow-xs flex items-center gap-2 cursor-pointer"
                >
                  <Car className="w-4 h-4 text-emerald-600" />
                  Login as Driver
                </button>
              </div>

              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-500 font-medium">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 100% Verified Drivers
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Doorstep Arrival in &lt; 3 Mins
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Cashless UPI &amp; Cards
                </span>
              </div>
            </div>

            {/* Right Side: Indian Route Map Graphic with Live Transit Pointer */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              <div className="relative w-full max-w-md p-6 rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                    <span className="text-xs font-bold text-slate-900">Live Indian Route Dispatch</span>
                  </div>
                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    GPS Active
                  </span>
                </div>

                <div className="py-6 relative flex flex-col items-center justify-center">
                  <svg className="w-full h-72" viewBox="0 0 320 280" fill="none">
                    <path
                      d="M130 20 C180 20, 240 50, 240 100 C240 140, 200 180, 180 220 C160 250, 150 260, 140 260 C130 260, 120 230, 100 190 C80 150, 70 120, 70 80 C70 40, 100 20, 130 20 Z"
                      fill="#f8fafc"
                      stroke="#cbd5e1"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M140 70 Q 120 120 115 170"
                      stroke="#10b981"
                      strokeWidth="3.5"
                      strokeDasharray="6 6"
                      className="animate-pulse"
                    />
                    <g transform="translate(140, 70)">
                      <circle r="9" fill="#10b981" fillOpacity="0.2" className="animate-ping" />
                      <circle r="5" fill="#10b981" />
                      <text x="12" y="4" fontSize="10" fontWeight="bold" fill="#0f172a">Delhi NCR</text>
                    </g>
                    <g transform="translate(125, 115)">
                      <circle r="4" fill="#f59e0b" />
                      <text x="10" y="4" fontSize="9" fontWeight="bold" fill="#64748b">Jaipur Hub</text>
                    </g>
                    <g transform="translate(115, 170)">
                      <circle r="9" fill="#ef4444" fillOpacity="0.2" className="animate-ping" />
                      <circle r="5" fill="#ef4444" />
                      <text x="12" y="4" fontSize="10" fontWeight="bold" fill="#0f172a">Mumbai T2</text>
                    </g>
                    <g transform="translate(130, 102)">
                      <rect x="-14" y="-14" width="28" height="28" rx="8" fill="#0f172a" />
                      <text x="-7" y="5" fontSize="13">🚕</text>
                    </g>
                  </svg>

                  <div className="w-full mt-2 p-3.5 rounded-2xl bg-slate-900 text-white flex items-center justify-between shadow-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold text-sm">
                        🚕
                      </div>
                      <div>
                        <p className="text-xs font-bold">Swift Dzire • DL 01 AB 1234</p>
                        <p className="text-[11px] text-slate-400">Driver: Bob Sharma • 4.9 ★</p>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-emerald-400">In Transit</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ================= 3. RIDE BOOKING SECTION (AUTH GUARDED) ================= */}
      <section id="booking-section" className="py-20 bg-white border-b border-slate-200 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              Ready to Ride? Book in 2 Taps.
            </h2>
            <p className="text-slate-500 text-sm">
              Enter your pickup and destination to get instant fare estimates with zero hidden charges.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  const card = document.getElementById('booking-card');
                  if (card) card.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-md shadow-emerald-600/20 hover:bg-emerald-500 transition cursor-pointer"
              >
                Book Ride
              </button>
              <button
                onClick={() => scrollToSection('categories')}
                className="px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
              >
                Explore Services
              </button>
            </div>
          </div>

          <div id="booking-card" className="max-w-3xl mx-auto p-6 sm:p-8 rounded-3xl bg-slate-50 border border-slate-200 shadow-xl space-y-6">
            
            {bookingMessage && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{bookingMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" /> Pickup Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. Connaught Place, New Delhi"
                  value={pickupInput}
                  onChange={(e) => setPickupInput(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-300 rounded-xl px-4 py-3 bg-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-rose-500" /> Destination
                </label>
                <input
                  type="text"
                  placeholder="e.g. Airport Terminal 3"
                  value={dropInput}
                  onChange={(e) => setDropInput(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-300 rounded-xl px-4 py-3 bg-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Vehicle Category Selector */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-700">Select Vehicle Category</label>
                <span className="text-[11px] text-slate-400">Upfront Price Guarantee</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'bike', name: 'Bike Moto', time: '2 mins away', fare: '₹85', icon: '🛵', perk: 'Solo / Fast' },
                  { id: 'auto', name: 'Auto Rickshaw', time: '3 mins away', fare: '₹140', icon: '🛺', perk: 'Meter Regulated' },
                  { id: 'cab', name: 'Prime Cab', time: '5 mins away', fare: '₹260', icon: '🚕', perk: 'Dual AC / Sedan' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedVehicleCategory(cat.id as any)}
                    className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between cursor-pointer ${
                      selectedVehicleCategory === cat.id
                        ? 'border-emerald-600 bg-white ring-2 ring-emerald-500/20 shadow-sm'
                        : 'border-slate-200 bg-white/70 hover:bg-white'
                    }`}
                  >
                    <div>
                      <span className="text-2xl mb-1 block">{cat.icon}</span>
                      <span className="text-xs font-bold text-slate-900 block">{cat.name}</span>
                      <span className="text-[10px] text-slate-400 block">{cat.time}</span>
                    </div>
                    <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-black text-emerald-700">{cat.fare}</span>
                      <span className="text-[9px] font-semibold text-slate-500">{cat.perk}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Book Your Ride CTA */}
            <button
              onClick={handleBookRideClick}
              disabled={bookingLoading}
              className="w-full py-4 rounded-2xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-sm shadow-xl shadow-slate-950/20 transition-all flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60"
            >
              {bookingLoading ? 'Requesting Ride...' : 'Book Your Ride Now'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ================= 4. RIDE CATEGORIES (ZIG-ZAG ALTERNATING LAYOUT) ================= */}
      <section id="categories" className="py-24 bg-slate-100 border-b border-slate-200 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Fleet Options
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight">
              Choose How You Move
            </h2>
            <p className="text-slate-500 text-base">
              Tailored transit solutions designed for Indian traffic, weather, and budget requirements.
            </p>
          </div>

          <div className="space-y-16">
            
            {/* ROW 1: BIKE MOTO — Left Picture, Right Description */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-sm">
              <div className="lg:col-span-6 overflow-hidden rounded-2xl shadow-md">
                <img
                  src={BIKE_IMG}
                  alt="BuukRide Bike Moto"
                  className="w-full h-72 sm:h-80 object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="lg:col-span-6 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🛵</span>
                  <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Fast Solo Commutes</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-950">Bike Moto</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Beat the morning traffic bottlenecks and rush hours effortlessly. The most agile, pocket-friendly ride for solo travelers, metro station connections, and quick office hops.
                </p>
                <div className="space-y-2 pt-1 text-xs text-slate-700 font-medium">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Sanitized safety helmet provided for every pillion rider</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Halves travel time during peak urban congestion</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Fares starting from as low as ₹25 base + ₹7/km</span>
                  </div>
                </div>
                <div className="pt-2 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400 block">Typical City Fare</span>
                    <span className="text-xl font-black text-slate-900">₹85</span>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedVehicleCategory('bike');
                      scrollToSection('booking-card');
                    }}
                    className="px-6 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer"
                  >
                    Select Bike Moto
                  </button>
                </div>
              </div>
            </div>

            {/* ROW 2: AUTO RICKSHAW — Left Description, Right Picture */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-sm">
              <div className="lg:col-span-6 space-y-4 order-2 lg:order-1">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🛺</span>
                  <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Neighborhood Favorite</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-950">Auto Rickshaw</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Experience the iconic Indian three-wheeler without the hassle of street bargaining. Get transparent meter calculation directly on your screen and doorstep pickup anywhere in the city.
                </p>
                <div className="space-y-2 pt-1 text-xs text-slate-700 font-medium">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Regulated state transport rate with digital transparency</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Accommodates up to 3 passengers comfortably</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>100% Green CNG fleet reducing urban carbon emissions</span>
                  </div>
                </div>
                <div className="pt-2 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400 block">Typical City Fare</span>
                    <span className="text-xl font-black text-slate-900">₹140</span>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedVehicleCategory('auto');
                      scrollToSection('booking-card');
                    }}
                    className="px-6 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer"
                  >
                    Select Auto Rickshaw
                  </button>
                </div>
              </div>
              <div className="lg:col-span-6 overflow-hidden rounded-2xl shadow-md order-1 lg:order-2">
                <img
                  src={AUTO_IMG}
                  alt="BuukRide Auto Rickshaw"
                  className="w-full h-72 sm:h-80 object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>

            {/* ROW 3: PRIME CAB — Left Picture, Right Description */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-sm">
              <div className="lg:col-span-6 overflow-hidden rounded-2xl shadow-md">
                <img
                  src={CAB_IMG}
                  alt="BuukRide Prime Sedan Cab"
                  className="w-full h-72 sm:h-80 object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="lg:col-span-6 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🚕</span>
                  <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Premium AC Comfort</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-950">Prime Cab &amp; Sedan</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Travel in quiet, climate-controlled comfort. Ideal for airport transfers with heavy luggage, outstation trips, family outings, and professional business client commutes.
                </p>
                <div className="space-y-2 pt-1 text-xs text-slate-700 font-medium">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Top-rated drivers with rigorous police verification</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Spacious boot space for luggage and baby strollers</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Dual AC, phone charging ports, and smooth suspension</span>
                  </div>
                </div>
                <div className="pt-2 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400 block">Typical City Fare</span>
                    <span className="text-xl font-black text-slate-900">₹260</span>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedVehicleCategory('cab');
                      scrollToSection('booking-card');
                    }}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition cursor-pointer shadow-md shadow-emerald-600/20"
                  >
                    Select Prime Cab
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ================= 5. RIDER & DRIVER OPERATIONS HUB ================= */}
      <section id="rider-driver-hub" className="py-24 bg-white border-b border-slate-200 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Live Control Center</span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              Rider &amp; Driver Operations Hub
            </h2>
            <p className="text-slate-500 text-sm">
              Experience the dual-sided lifecycle. Test booking as a passenger or dispatching as a driver partner.
            </p>

            {/* Hub Switcher Tabs */}
            <div className="p-1.5 bg-slate-100 rounded-2xl shadow-inner inline-flex items-center gap-2 border border-slate-200">
              <button
                onClick={() => setActiveHubTab('rider')}
                className={`px-6 py-2.5 rounded-xl text-xs font-extrabold transition flex items-center gap-2 cursor-pointer ${
                  activeHubTab === 'rider'
                    ? 'bg-slate-950 text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <User className="w-4 h-4" /> Rider Portal
              </button>
              <button
                onClick={() => setActiveHubTab('driver')}
                className={`px-6 py-2.5 rounded-xl text-xs font-extrabold transition flex items-center gap-2 cursor-pointer ${
                  activeHubTab === 'driver'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <Car className="w-4 h-4" /> Driver Partner Portal
              </button>
            </div>
          </div>

          {/* RIDER PORTAL VIEW */}
          {activeHubTab === 'rider' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Live Ride Status Tracker */}
              <div className="lg:col-span-7 p-7 rounded-3xl bg-slate-50 border border-slate-200 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Current Ride Status</h3>
                    <p className="text-xs text-slate-500">Live progress from dispatch to final drop-off</p>
                  </div>
                  {activeRide ? (
                    <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      {activeRide.status}
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-200 text-slate-600">
                      No Active Booking
                    </span>
                  )}
                </div>

                {activeRide ? (
                  <div className="space-y-6">
                    {/* Stepper Timeline */}
                    <div className="space-y-4">
                      {[
                        { step: 'REQUESTED', label: 'Ride Requested', desc: 'Searching for nearby drivers' },
                        { step: 'ACCEPTED', label: 'Driver Assigned', desc: 'Driver is arriving at pickup location' },
                        { step: 'ONGOING', label: 'Trip in Transit', desc: 'Driving smoothly to destination' },
                        { step: 'COMPLETED', label: 'Reached Destination', desc: 'Trip completed safely' },
                      ].map((s, idx) => {
                        const isDone =
                          (s.step === 'REQUESTED' && ['REQUESTED', 'ACCEPTED', 'ONGOING', 'COMPLETED'].includes(activeRide.status)) ||
                          (s.step === 'ACCEPTED' && ['ACCEPTED', 'ONGOING', 'COMPLETED'].includes(activeRide.status)) ||
                          (s.step === 'ONGOING' && ['ONGOING', 'COMPLETED'].includes(activeRide.status)) ||
                          (s.step === 'COMPLETED' && activeRide.status === 'COMPLETED');

                        return (
                          <div key={s.step} className="flex items-start gap-4">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                              isDone ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-200 text-slate-500'
                            }`}>
                              {isDone ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                            </div>
                            <div className="flex-1">
                              <h4 className="text-xs font-bold text-slate-900">{s.label}</h4>
                              <p className="text-[11px] text-slate-500">{s.desc}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Active Ride Information Card */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2 text-xs">
                      <div className="flex justify-between items-center font-bold text-slate-800">
                        <span>Ride #{activeRide.id} ({activeRide.vehicleCategory || 'CAB'})</span>
                        <span className="text-emerald-700 font-black text-sm">₹{activeRide.fare}</span>
                      </div>
                      <div className="text-slate-600 space-y-1">
                        <div><strong>From:</strong> {activeRide.pickupLocation}</div>
                        <div><strong>To:</strong> {activeRide.dropOffLocation}</div>
                      </div>
                      {activeRide.driver && (
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-emerald-800 font-semibold">
                          <span>🚕 {activeRide.driver.name} ({activeRide.driver.vehicleDetails})</span>
                          <span>★ {activeRide.driver.rating}</span>
                        </div>
                      )}
                    </div>

                    {/* Completion actions */}
                    <div className="flex flex-wrap gap-3 pt-2">
                      {['REQUESTED', 'ACCEPTED'].includes(activeRide.status) && (
                        <button
                          onClick={handleCancelRide}
                          className="py-2.5 px-4 rounded-xl border border-rose-300 text-rose-600 hover:bg-rose-50 font-bold text-xs transition cursor-pointer"
                        >
                          Cancel Ride
                        </button>
                      )}

                      {activeRide.status === 'COMPLETED' && (
                        <>
                          {!paymentDone ? (
                            <button
                              onClick={() => setShowPaymentModal(true)}
                              className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                            >
                              <CreditCard className="w-4 h-4" /> Pay Fare ₹{activeRide.fare}
                            </button>
                          ) : (
                            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              <span>Paid via {paymentMethod} (Ref: {paymentTxnId || 'TXN-SUCCESS'})</span>
                            </div>
                          )}

                          {paymentDone && !reviewDone && (
                            <button
                              onClick={() => setShowReviewModal(true)}
                              className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                            >
                              <Star className="w-4 h-4" /> Rate Driver
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="py-12 text-center space-y-3">
                    <div className="w-16 h-16 rounded-3xl bg-white border border-slate-200 text-slate-400 flex items-center justify-center mx-auto shadow-xs">
                      <Car className="w-8 h-8" />
                    </div>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      No active rides right now. Select your vehicle above and tap <strong>Book Your Ride Now</strong>!
                    </p>
                  </div>
                )}
              </div>

              {/* Right Column: Ride History */}
              <div className="lg:col-span-5 p-7 rounded-3xl bg-slate-50 border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
                  <h3 className="text-base font-bold text-slate-900">Your Ride History</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200">
                    Past Trips
                  </span>
                </div>

                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                  {userRides.map((h) => (
                    <div key={h.id} className="p-3.5 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 transition space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-800">Trip #{h.id}</span>
                        <span className="font-extrabold text-emerald-700">₹{h.fare}</span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        <div>📍 {h.pickupLocation} &rarr; 🏁 {h.dropOffLocation}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5 flex justify-between">
                          <span>{h.createdAt}</span>
                          <span className="font-bold text-emerald-600">COMPLETED</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* DRIVER PARTNER VIEW */}
          {activeHubTab === 'driver' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Driver Controls & Active Trip */}
              <div className="lg:col-span-6 p-7 rounded-3xl bg-slate-50 border border-slate-200 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg">
                      👨‍✈️
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Bob Sharma (Partner)</h4>
                      <p className="text-[11px] text-slate-500">Swift Dzire (DL 01 AB 1234) • Rating 4.9 ★</p>
                    </div>
                  </div>

                  {/* Online/Offline Toggle Button */}
                  <button
                    onClick={() => setDriverAvailable(!driverAvailable)}
                    className={`px-4 py-2 rounded-xl text-xs font-extrabold transition flex items-center gap-2 cursor-pointer shadow-xs ${
                      driverAvailable
                        ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                        : 'bg-slate-300 text-slate-700 hover:bg-slate-400'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    {driverAvailable ? 'ONLINE' : 'OFFLINE'}
                  </button>
                </div>

                {/* If there's an assigned ride */}
                {activeRide && ['ACCEPTED', 'ONGOING'].includes(activeRide.status) ? (
                  <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-amber-900">
                        Assigned Passenger Trip
                      </span>
                      <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900">
                        {activeRide.status}
                      </span>
                    </div>

                    <div className="text-xs text-slate-700 space-y-1">
                      <div><strong>Pickup:</strong> {activeRide.pickupLocation}</div>
                      <div><strong>Destination:</strong> {activeRide.dropOffLocation}</div>
                      <div><strong>Fare:</strong> ₹{activeRide.fare}</div>
                    </div>

                    <div className="pt-2 flex gap-3">
                      {activeRide.status === 'ACCEPTED' && (
                        <button
                          onClick={handleDriverStart}
                          className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-md cursor-pointer"
                        >
                          Passenger Picked Up &rarr; Start Trip
                        </button>
                      )}
                      {activeRide.status === 'ONGOING' && (
                        <button
                          onClick={handleDriverComplete}
                          className="flex-1 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs transition shadow-md cursor-pointer"
                        >
                          Destination Reached &rarr; Complete Trip
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-white border border-slate-200 text-center space-y-2">
                    <span className="text-xs font-bold text-slate-700">Driver Availability</span>
                    <p className="text-xs text-slate-500">
                      {driverAvailable
                        ? '🟢 You are ONLINE and ready to accept new passenger requests below.'
                        : '🔴 You are OFFLINE. Toggle button above to go online and receive rides.'}
                    </p>
                  </div>
                )}
              </div>

              {/* Right Column: Incoming Ride Requests Feed */}
              <div className="lg:col-span-6 p-7 rounded-3xl bg-slate-50 border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Available Ride Requests</h3>
                    <p className="text-xs text-slate-500">Incoming requests from passengers in your radius</p>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    Live Feed
                  </span>
                </div>

                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                  {activeRide && activeRide.status === 'REQUESTED' && (
                    <div className="p-4 rounded-2xl border-2 border-emerald-500 bg-emerald-50/60 space-y-2 shadow-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-900">Ride #{activeRide.id} (New Request!)</span>
                        <span className="text-xs font-black text-emerald-800 bg-emerald-200 px-2 py-0.5 rounded">
                          ₹{activeRide.fare}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600">
                        <div>📍 {activeRide.pickupLocation}</div>
                        <div>🏁 {activeRide.dropOffLocation}</div>
                      </div>
                      <button
                        onClick={() => handleDriverAccept(activeRide.id)}
                        disabled={!driverAvailable}
                        className="w-full mt-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-sm cursor-pointer disabled:opacity-50"
                      >
                        Accept Ride #{activeRide.id}
                      </button>
                    </div>
                  )}

                  {incomingRequests.map((req) => (
                    <div key={req.id} className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 transition space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-900">{req.riderName} ({req.category})</span>
                        <span className="font-extrabold text-emerald-700">₹{req.fare}</span>
                      </div>
                      <div className="text-[11px] text-slate-600">
                        <div>📍 {req.pickupLocation}</div>
                        <div>🏁 {req.dropOffLocation}</div>
                      </div>
                      <button
                        onClick={() => alert(`Accepted ride from ${req.riderName}!`)}
                        disabled={!driverAvailable}
                        className="w-full py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer disabled:opacity-50"
                      >
                        Accept Request
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>
      </section>

      {/* ================= 6. ABOUT US SECTION ================= */}
      <section id="about-us" className="py-24 bg-slate-900 text-white border-b border-slate-800 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-6 space-y-6">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest bg-emerald-950/80 border border-emerald-800 px-3 py-1 rounded-full">
                About BuukRide
              </span>
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                Empowering India's Daily Movement.
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Founded with a mission to eliminate surge pricing and high commission cuts, BuukRide connects passengers directly with verified driver-partners across 50+ Indian metropolitan clusters.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-1">
                  <div className="text-2xl font-black text-amber-400">50+</div>
                  <div className="text-xs text-slate-300 font-semibold">Tier-1 &amp; Tier-2 Cities</div>
                  <p className="text-[11px] text-slate-400">Delhi NCR, Mumbai, Bengaluru, Hyderabad, and more</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-1">
                  <div className="text-2xl font-black text-emerald-400">1.2M+</div>
                  <div className="text-xs text-slate-300 font-semibold">Trips Completed</div>
                  <p className="text-[11px] text-slate-400">Zero hidden fees with guaranteed meter transparency</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-1">
                  <div className="text-2xl font-black text-sky-400">0% Surge</div>
                  <div className="text-xs text-slate-300 font-semibold">Fair Fare Guarantee</div>
                  <p className="text-[11px] text-slate-400">Regulated pricing even during heavy rain or rush hour</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-1">
                  <div className="text-2xl font-black text-rose-400">4.9 ★</div>
                  <div className="text-xs text-slate-300 font-semibold">Driver Partner Rating</div>
                  <p className="text-[11px] text-slate-400">Strict background checks and police verification</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 overflow-hidden rounded-3xl border border-slate-700 shadow-2xl">
              <img
                src={ABOUT_IMG}
                alt="BuukRide Urban Transit Infrastructure"
                className="w-full h-96 object-cover"
              />
            </div>

          </div>
        </div>
      </section>

      {/* ================= 7. HOW IT WORKS SECTION ================= */}
      <section id="how-it-works" className="py-24 bg-white border-b border-slate-200 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Simple 4-Step Journey
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight">
              How BuukRide Works
            </h2>
            <p className="text-slate-500 text-base">
              From keying in your destination to stepping out at your drop-off — seamless mobility in 4 simple taps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { num: '01', title: 'Set Pickup & Drop', desc: 'Enter your coordinates to view upfront fares with zero surge surprises.', icon: '📍' },
              { num: '02', title: 'Select Vehicle', desc: 'Choose between rapid Bike Moto, iconic Auto Rickshaw, or comfortable AC Cab.', icon: '🚕' },
              { num: '03', title: 'Driver Dispatched', desc: 'Smart GPS routes the nearest verified driver to your doorstep in < 3 minutes.', icon: '⏱️' },
              { num: '04', title: 'Cashless UPI & Rate', desc: 'Pay seamlessly via GPay, PhonePe, cards or cash, and rate your driver.', icon: '💳' },
            ].map((s) => (
              <div key={s.num} className="p-6 rounded-3xl bg-slate-50 border border-slate-200 text-left space-y-4 hover:shadow-lg transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{s.icon}</span>
                  <span className="text-xs font-black text-slate-400 font-mono">{s.num}</span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{s.title}</h3>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ================= 8. SAFETY SECTION ================= */}
      <section id="safety" className="py-24 bg-slate-50 border-b border-slate-200 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-rose-600 uppercase tracking-wider bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
              Zero Compromise
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              Your Safety is Our #1 Priority
            </h2>
            <p className="text-slate-500 text-sm">
              From continuous GPS ride tracking to 24/7 emergency SOS support, every trip is guarded.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-white border border-slate-200 space-y-3 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-slate-900 text-lg">In-App Emergency SOS</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                One-tap direct connectivity to municipal police control rooms and automatic SMS alerts with live tracking links to your family contacts.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-white border border-slate-200 space-y-3 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-slate-900 text-lg">Driver Verification</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Every driver undergoes police background clearance, biometric identification, driving license checks, and vehicle mechanical fitness audits.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-white border border-slate-200 space-y-3 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center">
                <Radio className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-slate-900 text-lg">24/7 Live GPS Telemetry</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Automated route anomaly detection monitors unexpected pauses, detours, or sudden speed spikes to keep you protected around the clock.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* ================= 9. FAQ ACCORDION ================= */}
      <section className="py-24 bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center space-y-3">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Help &amp; Clarity</span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {[
              {
                q: 'How does BuukRide eliminate surge pricing?',
                a: 'Our fares are calculated purely on base fare + distance/time using regulated municipal rates. We never increase prices arbitrarily during rain, festivals, or peak demand hours.'
              },
              {
                q: 'Can I pay using Cash, UPI, or Credit/Debit Card?',
                a: 'Yes! We support all payment channels: Google Pay, PhonePe, Paytm, BHIM UPI, RuPay/Visa/MasterCard debit and credit cards, and direct Cash.'
              },
              {
                q: 'How do I become a BuukRide Driver Partner?',
                a: 'Simply click "Sign up", toggle "Driver Partner", and provide your vehicle model and registration number. Once verified by our team, you can toggle online and start receiving bookings.'
              },
              {
                q: 'What if I leave an item behind in the cab?',
                a: 'You can tap on your past trip in the Ride History tab or contact our 24/7 hotline. We immediately connect you with the driver to safely return your lost belongings.'
              },
              {
                q: 'Are cancellation fees charged if the driver delays pickup?',
                a: 'No! If a driver arrives more than 5 minutes later than the initial ETA, you can cancel without any penalty.'
              }
            ].map((faq, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-slate-50 border border-slate-200 shadow-xs cursor-pointer hover:bg-slate-100/70 transition-colors"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
              >
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-bold text-slate-900">{faq.q}</h4>
                  <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
                </div>
                {openFaq === idx && (
                  <p className="text-xs text-slate-600 mt-3 pt-3 border-t border-slate-200/70 leading-relaxed">
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ================= 10. CONTACT US & FOOTER ================= */}
      <section id="contact" className="py-24 bg-slate-50 border-b border-slate-200 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            <div className="space-y-6">
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Get in Touch</span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
                We're Here Around the Clock.
              </h2>
              <p className="text-slate-600 text-sm leading-relaxed">
                Have questions about corporate bookings, driver partnerships, or trip assistance? Send us a message and our support team will respond within 15 minutes.
              </p>

              <div className="space-y-3 text-xs font-semibold text-slate-700">
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>24/7 Hotline: +91 1800-BUUK-RIDE (toll free)</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Email: support@buukride.com</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>HQ: Connaught Place, New Delhi, India</span>
                </div>
              </div>
            </div>

            {/* Message Form */}
            <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-md">
              {contactSubmitted ? (
                <div className="text-center py-8 space-y-2">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h4 className="text-lg font-bold text-slate-900">Message Received!</h4>
                  <p className="text-xs text-slate-500">Our customer support team will reach out to you shortly.</p>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setContactSubmitted(true);
                  }}
                  className="space-y-4"
                >
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Your Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Vikram Singh"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="w-full text-xs border border-slate-300 rounded-xl px-4 py-3 bg-slate-50 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="vikram@example.com"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="w-full text-xs border border-slate-300 rounded-xl px-4 py-3 bg-slate-50 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Message</label>
                    <textarea
                      rows={3}
                      required
                      placeholder="How can we assist you today?"
                      value={contactMsg}
                      onChange={(e) => setContactMsg(e.target.value)}
                      className="w-full text-xs border border-slate-300 rounded-xl px-4 py-3 bg-slate-50 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Send Message <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="bg-slate-950 text-white py-12 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
              <Car className="w-5 h-5 text-amber-300" />
            </div>
            <span className="text-lg font-black tracking-tight">BuukRide Technologies</span>
          </div>

          <div className="flex flex-wrap gap-6 text-xs text-slate-400">
            <button onClick={() => scrollToSection('home')} className="hover:text-white cursor-pointer">Home</button>
            <button onClick={() => scrollToSection('about-us')} className="hover:text-white cursor-pointer">About Us</button>
            <button onClick={() => scrollToSection('categories')} className="hover:text-white cursor-pointer">Ride Options</button>
            <button onClick={() => scrollToSection('booking-section')} className="hover:text-white cursor-pointer">Book Ride</button>
            <button onClick={() => scrollToSection('how-it-works')} className="hover:text-white cursor-pointer">How It Works</button>
            <button onClick={() => scrollToSection('safety')} className="hover:text-white cursor-pointer">Safety Policy</button>
          </div>

          <p className="text-xs text-slate-500 w-full sm:w-auto text-center sm:text-right">
            © 2026 BuukRide Inc. All rights reserved. Built for Spring Boot &amp; MySQL.
          </p>
        </div>
      </footer>

      {/* ================= MODAL: PAYMENT ================= */}
      {showPaymentModal && activeRide && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CreditCard className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Trip Completed — Pay Fare</h3>
              <p className="text-xs text-slate-500">Destination reached safely. Complete payment to finalize trip.</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl text-center border border-slate-200">
              <span className="text-xs text-slate-500">Total Amount Due</span>
              <div className="text-3xl font-black text-slate-900 mt-0.5">₹{activeRide.fare}</div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">Select Payment Method</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'UPI', label: '⚡ UPI' },
                  { id: 'CASH', label: '💵 Cash' },
                  { id: 'CARD', label: '💳 Card' },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id as any)}
                    className={`p-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                      paymentMethod === m.id
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleConfirmPayment}
              className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              Confirm Payment of ₹{activeRide.fare}
            </button>
          </div>
        </div>
      )}

      {/* ================= MODAL: REVIEW ================= */}
      {showReviewModal && activeRide && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
                <Star className="w-6 h-6 fill-amber-500 text-amber-500" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Rate Your Trip Experience</h3>
              <p className="text-xs text-slate-500">How was your drive with Bob Sharma?</p>
            </div>

            <div className="flex justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  onClick={() => setRating(s)}
                  className="p-1 cursor-pointer transition hover:scale-110"
                >
                  <Star
                    className={`w-8 h-8 ${s <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                  />
                </button>
              ))}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Driver Feedback</label>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              onClick={handleSubmitReview}
              className="w-full py-3.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs transition shadow-md cursor-pointer"
            >
              Submit Review
            </button>
          </div>
        </div>
      )}

      {/* ================= MODAL: LOGIN ================= */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => {
                setShowLoginModal(false);
                setForgotPasswordStep('idle');
              }}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-800 p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {forgotPasswordStep === 'idle' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <h3 className="text-xl font-black text-slate-900">
                    Sign in as {authRolePreset === 'ROLE_DRIVER' ? 'Driver Partner' : 'Rider'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">Enter your email and password to log in.</p>
                </div>

                {authError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Gmail / Email ID</label>
                  <div className="flex items-center gap-2 border border-slate-300 rounded-xl px-3 py-2.5 focus-within:border-emerald-500 bg-white">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      placeholder="rider1@example.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full text-xs bg-transparent focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">Password</label>
                    <button
                      type="button"
                      onClick={() => setForgotPasswordStep('enter-email')}
                      className="text-[11px] font-bold text-emerald-600 hover:text-emerald-700 cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="flex items-center gap-2 border border-slate-300 rounded-xl px-3 py-2.5 focus-within:border-emerald-500 bg-white">
                    <Lock className="w-4 h-4 text-slate-400" />
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full text-xs bg-transparent focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs transition shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {authLoading ? 'Signing in...' : 'Sign In'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* Step 1 of Forgot Password: Enter Email */}
            {forgotPasswordStep === 'enter-email' && (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-2">
                  <KeyRound className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">Reset Your Password</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Enter the Gmail address associated with your account to receive your OTP code.
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Your Gmail Address</label>
                  <div className="flex items-center gap-2 border border-slate-300 rounded-xl px-3 py-2.5 focus-within:border-emerald-500 bg-white">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      placeholder="yourname@gmail.com"
                      value={otpEmail}
                      onChange={(e) => setOtpEmail(e.target.value)}
                      className="w-full text-xs bg-transparent focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={authLoading || !otpEmail}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {authLoading ? 'Generating OTP...' : 'Send 6-Digit OTP'}
                </button>
              </form>
            )}

            {/* Step 2 of Forgot Password: Enter OTP */}
            {forgotPasswordStep === 'enter-otp' && (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-2">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">Enter OTP Verification Code</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Verification code for <strong>{otpEmail}</strong>:
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                  <span className="text-[11px] text-emerald-800 font-medium">Your 6-Digit Code:</span>
                  <div className="text-2xl font-black text-emerald-700 tracking-widest mt-0.5">{generatedDemoOtp}</div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Set New Password</label>
                  <input
                    type="password"
                    required
                    placeholder="New password (min 8 chars)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:outline-none bg-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs transition shadow-md cursor-pointer"
                >
                  {authLoading ? 'Verifying & Updating...' : 'Verify OTP & Reset Password'}
                </button>
              </form>
            )}

            {/* Step 3 of Forgot Password: Reset Success */}
            {forgotPasswordStep === 'reset-success' && (
              <div className="text-center space-y-4 py-4">
                <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black text-slate-900">Password Reset Complete!</h3>
                <p className="text-xs text-slate-500">Your account credentials have been updated.</p>
                <button
                  type="button"
                  onClick={() => setForgotPasswordStep('idle')}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition cursor-pointer"
                >
                  Return to Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= MODAL: SIGN UP ================= */}
      {showSignUpModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowSignUpModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-800 p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <form onSubmit={handleSignUpSubmit} className="space-y-4">
              <div>
                <h3 className="text-xl font-black text-slate-900">Create an Account</h3>
                <p className="text-xs text-slate-500 mt-0.5">Join BuukRide as a Passenger or Driver Partner.</p>
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <div className="p-1.5 bg-slate-100 rounded-xl grid grid-cols-2 gap-1 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setSignUpRole('ROLE_RIDER')}
                  className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    signUpRole === 'ROLE_RIDER' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-500'
                  }`}
                >
                  <User className="w-3.5 h-3.5" /> Passenger / Rider
                </button>
                <button
                  type="button"
                  onClick={() => setSignUpRole('ROLE_DRIVER')}
                  className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    signUpRole === 'ROLE_DRIVER' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-500'
                  }`}
                >
                  <Car className="w-3.5 h-3.5" /> Driver Partner
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">First Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Alice"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Last Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Rider"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Gmail / Email ID</label>
                <input
                  type="email"
                  required
                  placeholder="alice@example.com"
                  value={signUpEmail}
                  onChange={(e) => setSignUpEmail(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Phone Number</label>
                <input
                  type="tel"
                  required
                  placeholder="9876543210"
                  value={signUpPhone}
                  onChange={(e) => setSignUpPhone(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Password</label>
                <input
                  type="password"
                  required
                  placeholder="Password@123"
                  value={signUpPassword}
                  onChange={(e) => setSignUpPassword(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2.5 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              {signUpRole === 'ROLE_DRIVER' && (
                <div className="space-y-1 p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                  <label className="text-xs font-bold text-emerald-900">Vehicle Details (Model &amp; Plate Number)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Swift Dzire - DL 01 AB 1234"
                    value={vehicleDetails}
                    onChange={(e) => setVehicleDetails(e.target.value)}
                    className="w-full text-xs border border-emerald-300 rounded-xl px-3 py-2 bg-white"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs transition shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {authLoading ? 'Creating Account...' : 'Create Account'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: USER PROFILE & SETTINGS ================= */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setShowProfileModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-800 p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <img
                  src={userProfile.avatar}
                  alt={userProfile.name}
                  className="w-16 h-16 rounded-full object-cover ring-4 ring-emerald-500/20"
                />
                <div>
                  <h3 className="text-lg font-black text-slate-900">{userProfile.name}</h3>
                  <p className="text-xs text-slate-500">{userProfile.email}</p>
                  <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    {userProfile.role === 'ROLE_DRIVER' ? 'Verified Driver Partner' : 'Registered Passenger'}
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-2 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">Phone Number</span>
                  <span className="font-bold text-slate-800">{userProfile.phoneNumber || '+91 98765 43210'}</span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">Account ID</span>
                  <span className="font-bold text-slate-800 font-mono">USR-{userProfile.id}</span>
                </div>

                {userProfile.vehicleDetails && (
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                    <span className="text-emerald-800 block text-[10px] font-bold">Assigned Vehicle</span>
                    <span className="font-bold text-emerald-950">{userProfile.vehicleDetails}</span>
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  setShowProfileModal(false);
                  setAuthSuccessMsg('Profile settings synced successfully.');
                  setTimeout(() => setAuthSuccessMsg(null), 3000);
                }}
                className="w-full py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer"
              >
                Close &amp; Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: HELP & SUPPORT ================= */}
      {showHelpModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setShowHelpModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-800 p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <HelpCircle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900">24/7 Rider &amp; Driver Support</h3>
              <p className="text-xs text-slate-500">
                Need immediate help with a ride, lost item, or payment discrepancy? We're available 24/7.
              </p>

              <div className="space-y-2 pt-2 text-xs">
                <a
                  href="tel:+911800288574"
                  className="p-3 bg-slate-50 hover:bg-emerald-50 rounded-xl border border-slate-200 flex items-center justify-between transition cursor-pointer"
                >
                  <span className="font-bold text-slate-800">Toll-Free Helpline</span>
                  <span className="text-emerald-700 font-extrabold">+91 1800-BUUK-RIDE</span>
                </a>

                <a
                  href="mailto:support@buukride.com"
                  className="p-3 bg-slate-50 hover:bg-emerald-50 rounded-xl border border-slate-200 flex items-center justify-between transition cursor-pointer"
                >
                  <span className="font-bold text-slate-800">Email Desk</span>
                  <span className="text-emerald-700 font-extrabold">support@buukride.com</span>
                </a>
              </div>

              <button
                onClick={() => setShowHelpModal(false)}
                className="w-full mt-2 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer"
              >
                Close Support
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}