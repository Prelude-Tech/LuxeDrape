import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  Calendar,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  User,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import SeoHead from '../components/seo/SeoHead';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import {
  SilkButton,
  SilkInput,
  SilkTabs,
  WovenBadge,
} from '../components/ui/LuxeUI';
import api from '../lib/api';
import { useCustomer } from '../store/customerStore';
import { useAtelier } from '../store/atelierStore';

const formatINR = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const TRACKING_STEPS = [
  'Order placed',
  'Processing',
  'Dispatched',
  'Out for delivery',
  'Delivered',
];

export default function AccountPage() {
  const {
    customer,
    isCustomerAuthenticated,
    customerLoading,
    setCustomer,
    loginCustomer,
    registerCustomer,
    logoutCustomer,
  } = useCustomer();
  const { wishlist, addToBag, toggleWishlist } = useAtelier();

  // Auth form mode: 'login' | 'register' | 'forgot'
  const [authMode, setAuthMode] = useState('login');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [recoveryStep, setRecoveryStep] = useState(1); // 1: request, 2: confirm reset
  const [devCodeHint, setDevCodeHint] = useState('');

  // Customer Dashboard Tabs
  const [dashTab, setDashTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Profile & Address forms
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);

  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrRecipient, setAddrRecipient] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPin, setAddrPin] = useState('');
  const [addrSaving, setAddrSaving] = useState(false);

  const loadHistory = useCallback(async () => {
    if (!isCustomerAuthenticated) return;
    setHistoryLoading(true);
    try {
      const res = await api.get('/customer/account/history');
      setOrders(res.data?.orders || []);
      setBookings(res.data?.bookings || []);
    } catch {
      // Keep quiet on fetch hiccup
    } finally {
      setHistoryLoading(false);
    }
  }, [isCustomerAuthenticated]);

  useEffect(() => {
    if (customer) {
      setProfileName(customer.fullName || '');
      setProfilePhone(customer.phone || '');
      setAddrRecipient(customer.fullName || '');
      setAddrPhone(customer.phone || '');
      loadHistory();
    }
  }, [customer, loadHistory]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError('');
    try {
      await loginCustomer({ email, password });
      toast.success('Signed in to your LuxeDrape folio');
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Sign in failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError('');
    try {
      await registerCustomer({ fullName, email, phone, password });
      toast.success('Welcome to LuxeDrape');
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Could not create account.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError('');
    try {
      if (recoveryStep === 1) {
        const res = await api.post('/customer/auth/forgot-password', { email });
        toast.success(res.data?.message || 'Recovery instructions generated');
        if (res.data?.devRecoveryCode) {
          setDevCodeHint(res.data.devRecoveryCode);
        }
        setRecoveryStep(2);
      } else {
        const res = await api.post('/customer/auth/reset-password', {
          email,
          code: recoveryCode,
          newPassword: password,
        });
        setCustomer(res.data?.customer || null);
        toast.success('Password updated cleanly');
      }
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Password recovery failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      const res = await api.put('/customer/account/profile', {
        fullName: profileName,
        phone: profilePhone,
      });
      setCustomer(res.data?.customer || customer);
      toast.success('Profile saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update profile');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setAddrSaving(true);
    try {
      const res = await api.post('/customer/account/addresses', {
        label: addrLabel,
        recipientName: addrRecipient,
        phone: addrPhone,
        line1: addrLine1,
        city: addrCity,
        state: addrState,
        postalCode: addrPin,
      });
      setCustomer((prev) => (prev ? { ...prev, addresses: res.data?.addresses || [] } : prev));
      setAddrLine1('');
      setAddrCity('');
      setAddrState('');
      setAddrPin('');
      toast.success('Address saved to folio');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save address');
    } finally {
      setAddrSaving(false);
    }
  };

  const handleRemoveAddress = async (addrId) => {
    try {
      const res = await api.delete(`/customer/account/addresses/${addrId}`);
      setCustomer((prev) => (prev ? { ...prev, addresses: res.data?.addresses || [] } : prev));
      toast('Address removed');
    } catch {
      toast.error('Could not remove address');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#E9DCC5] text-[#211B1B]">
      <SeoHead
        title="Client Account"
        description="Manage your LuxeDrape orders, saved addresses, bookings, and wishlist."
        path="/account"
        noIndex
      />
      <Navbar />

      <main id="main-content" className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-10 py-12">
        {customerLoading ? (
          <div className="py-24 flex justify-center">
            <LoadingSpinner size="lg" label="Loading account session" />
          </div>
        ) : !isCustomerAuthenticated ? (
          /* ── Customer Authentication (Sign In / Sign Up / Password Recovery) ── */
          <div className="max-w-lg mx-auto bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[14px] p-7 sm:p-10 shadow-[var(--shadow-fabric)] space-y-6">
            <div className="space-y-2 text-center">
              <WovenBadge tone="ivory">Client Folio</WovenBadge>
              <h1 className="ld-type-display-lg text-[#682E3B]">
                Your LuxeDrape <span className="italic text-[#211B1B]">Account</span>
              </h1>
              <p className="text-sm text-[#645B51]">
                View your orders, manage saved delivery addresses, and track draping bookings.
              </p>
            </div>

            <div className="flex justify-center">
              <SilkTabs
                tabs={[
                  { id: 'login', label: 'Sign In' },
                  { id: 'register', label: 'Sign Up' },
                  { id: 'forgot', label: 'Recovery' },
                ]}
                activeId={authMode}
                onChange={(id) => {
                  setAuthMode(id);
                  setAuthError('');
                }}
              />
            </div>

            {authError ? (
              <p role="alert" className="p-3 rounded-[6px] bg-[#682E3B]/10 border border-[#682E3B] text-xs text-[#682E3B]">
                {authError}
              </p>
            ) : null}

            {authMode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <SilkInput
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <SilkInput
                  label="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <SilkButton type="submit" loading={authBusy} className="w-full">
                  Sign In
                </SilkButton>
              </form>
            ) : authMode === 'register' ? (
              <form onSubmit={handleRegister} className="space-y-4">
                <SilkInput
                  label="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <SilkInput
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <SilkInput
                  label="Phone Number"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <SilkInput
                  label="Password (min 8 chars)"
                  type="password"
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <SilkButton type="submit" loading={authBusy} className="w-full">
                  Create Account
                </SilkButton>
              </form>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <SilkInput
                  label="Account Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                {recoveryStep === 2 ? (
                  <>
                    {devCodeHint ? (
                      <p className="ld-mono text-xs p-2.5 rounded-[6px] bg-[#E9DCC5]/65 text-[#682E3B]">
                        Development recovery code: <strong>{devCodeHint}</strong>
                      </p>
                    ) : null}
                    <SilkInput
                      label="6-Digit Recovery Code"
                      value={recoveryCode}
                      onChange={(e) => setRecoveryCode(e.target.value)}
                      required
                    />
                    <SilkInput
                      label="New Password (min 8 chars)"
                      type="password"
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </>
                ) : null}
                <SilkButton type="submit" loading={authBusy} className="w-full">
                  {recoveryStep === 1 ? 'Generate Recovery Code' : 'Reset Password'}
                </SilkButton>
              </form>
            )}

            <div className="pt-4 border-t border-[#211B1B]/12 flex items-center justify-between text-xs text-[#645B51]">
              <Link to="/orders/track" className="hover:text-[#682E3B] underline">
                Guest Order Tracker
              </Link>
              <Link to="/admin/login" className="hover:text-[#682E3B] underline">
                Staff / Admin Sign In
              </Link>
            </div>
          </div>
        ) : (
          /* ── Customer Dashboard ──────────────────────────────────────────── */
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#211B1B]/14">
              <div className="space-y-1.5">
                <WovenBadge tone="ivory">Personal Folio</WovenBadge>
                <h1 className="ld-type-display-lg text-[#682E3B]">
                  Welcome, <span className="italic text-[#211B1B]">{customer.fullName}</span>
                </h1>
                <p className="ld-mono text-xs text-[#645B51]">{customer.email}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <SilkButton variant="outline" onClick={logoutCustomer} className="text-xs">
                  <LogOut className="w-3.5 h-3.5 inline mr-1" /> Sign Out
                </SilkButton>
              </div>
            </div>

            <div className="overflow-x-auto pb-1">
              <SilkTabs
                tabs={[
                  { id: 'orders', label: `Orders (${orders.length})` },
                  { id: 'bookings', label: `Bookings (${bookings.length})` },
                  { id: 'addresses', label: `Addresses (${customer.addresses?.length || 0})` },
                  { id: 'wishlist', label: `Wishlist (${wishlist.length})` },
                  { id: 'profile', label: 'Profile' },
                ]}
                activeId={dashTab}
                onChange={setDashTab}
              />
            </div>

            {historyLoading && (dashTab === 'orders' || dashTab === 'bookings') ? (
              <div className="py-12 flex justify-center">
                <LoadingSpinner label="Loading account records" />
              </div>
            ) : null}

            {/* Tab 1: Order History + 5-Step Progression */}
            {dashTab === 'orders' && !historyLoading ? (
              orders.length === 0 ? (
                <div className="bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[12px] p-10 text-center space-y-4">
                  <Package className="w-8 h-8 text-[#682E3B] mx-auto" />
                  <h2 className="ld-display text-2xl text-[#682E3B]">No Orders Yet</h2>
                  <p className="text-sm text-[#645B51]">
                    Completed sarees and textile orders will appear here with real-time tracking.
                  </p>
                  <Link to="/women" className="ld-btn ld-btn--primary text-xs">
                    Explore Archive
                  </Link>
                </div>
              ) : (
                <div className="space-y-5">
                  {orders.map((ord) => {
                    const stepIdx = Math.max(0, TRACKING_STEPS.indexOf(ord.status));
                    return (
                      <article
                        key={ord._id}
                        className="bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[12px] p-6 space-y-5 shadow-[var(--shadow-fabric)]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#211B1B]/10">
                          <div>
                            <span className="ld-mono text-xs font-semibold text-[#682E3B]">
                              {ord.orderNumber}
                            </span>
                            <p className="ld-mono text-[11px] text-[#645B51]">
                              {new Date(ord.createdAt).toLocaleDateString('en-IN')} · {formatINR(ord.totalAmount)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <WovenBadge tone="copper">{ord.status}</WovenBadge>
                            <Link
                              to={`/orders/track?orderNumber=${encodeURIComponent(
                                ord.orderNumber
                              )}&email=${encodeURIComponent(ord.contact?.email || customer.email)}`}
                              className="ld-mono text-xs text-[#682E3B] hover:underline"
                            >
                              Details &rarr;
                            </Link>
                          </div>
                        </div>

                        {/* 5-step Order Tracking Stepper */}
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                          {TRACKING_STEPS.map((st, idx) => {
                            const done = idx <= stepIdx;
                            return (
                              <div
                                key={st}
                                className={`p-2.5 rounded-[6px] border ld-mono text-[10px] text-center ${
                                  done
                                    ? 'bg-[#682E3B] border-[#682E3B] text-[#FFFCF6]'
                                    : 'bg-[#E9DCC5]/40 border-[#211B1B]/12 text-[#645B51]'
                                }`}
                              >
                                {st}
                              </div>
                            );
                          })}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )
            ) : null}

            {/* Tab 2: Draping Booking History */}
            {dashTab === 'bookings' && !historyLoading ? (
              bookings.length === 0 ? (
                <div className="bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[12px] p-10 text-center space-y-4">
                  <Calendar className="w-8 h-8 text-[#682E3B] mx-auto" />
                  <h2 className="ld-display text-2xl text-[#682E3B]">No Draping Appointments</h2>
                  <p className="text-sm text-[#645B51]">
                    Appointments booked under {customer.email} will sync cleanly here.
                  </p>
                  <Link to="/draping" className="ld-btn ld-btn--accent text-xs">
                    Book a Draping Session
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {bookings.map((bk) => (
                    <article
                      key={bk._id}
                      className="bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[12px] p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="ld-mono text-xs text-[#8E4322]">{bk.referenceNumber}</span>
                        <WovenBadge tone={bk.status === 'cancelled' ? 'copper' : 'olive'}>
                          {bk.status}
                        </WovenBadge>
                      </div>
                      <h3 className="ld-display text-2xl text-[#211B1B]">{bk.serviceName}</h3>
                      <p className="ld-mono text-xs text-[#682E3B]">
                        {bk.date} · {bk.timeSlot} · {formatINR(bk.price)}
                      </p>
                      <p className="text-xs text-[#645B51]">{bk.locationAddress}</p>
                    </article>
                  ))}
                </div>
              )
            ) : null}

            {/* Tab 3: Saved Addresses */}
            {dashTab === 'addresses' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-6 space-y-4">
                  <h2 className="ld-display text-2xl text-[#682E3B]">Saved Addresses</h2>
                  {customer.addresses?.length ? (
                    customer.addresses.map((addr) => (
                      <div
                        key={addr._id}
                        className="bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[10px] p-5 flex items-start justify-between gap-4"
                      >
                        <div className="space-y-1 text-sm">
                          <WovenBadge tone="ivory">{addr.label}</WovenBadge>
                          <p className="font-semibold text-[#211B1B] pt-1">{addr.recipientName}</p>
                          <p className="text-[#645B51]">
                            {addr.line1}, {addr.city}, {addr.state} — {addr.postalCode}
                          </p>
                          <p className="ld-mono text-xs text-[#645B51]">{addr.phone}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveAddress(addr._id)}
                          aria-label={`Delete ${addr.label} address`}
                          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#645B51] hover:text-[#682E3B] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-[#645B51] bg-[#FFFCF6] p-6 rounded-[10px] border border-[#211B1B]/12">
                      No saved shipping addresses yet.
                    </p>
                  )}
                </div>

                <form
                  onSubmit={handleAddAddress}
                  className="lg:col-span-6 bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[12px] p-6 space-y-4"
                >
                  <h3 className="ld-display text-2xl text-[#682E3B] flex items-center gap-2">
                    <MapPin className="w-4 h-4" /> Add New Address
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <SilkInput
                      label="Label (Home / Studio)"
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      required
                    />
                    <SilkInput
                      label="Recipient Name"
                      value={addrRecipient}
                      onChange={(e) => setAddrRecipient(e.target.value)}
                      required
                    />
                  </div>
                  <SilkInput
                    label="Phone"
                    value={addrPhone}
                    onChange={(e) => setAddrPhone(e.target.value)}
                    required
                  />
                  <SilkInput
                    label="Street Address"
                    value={addrLine1}
                    onChange={(e) => setAddrLine1(e.target.value)}
                    required
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <SilkInput
                      label="City"
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      required
                    />
                    <SilkInput
                      label="State"
                      value={addrState}
                      onChange={(e) => setAddrState(e.target.value)}
                      required
                    />
                    <SilkInput
                      label="PIN Code"
                      value={addrPin}
                      onChange={(e) => setAddrPin(e.target.value)}
                      required
                    />
                  </div>
                  <SilkButton type="submit" loading={addrSaving}>
                    <Plus className="w-4 h-4 inline mr-1" /> Save Address
                  </SilkButton>
                </form>
              </div>
            ) : null}

            {/* Tab 4: Wishlist */}
            {dashTab === 'wishlist' ? (
              wishlist.length === 0 ? (
                <div className="bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[12px] p-10 text-center space-y-4">
                  <Heart className="w-8 h-8 text-[#B98283] mx-auto" />
                  <p className="text-sm text-[#645B51]">Your saved weaves wishlist is empty.</p>
                  <Link to="/women" className="ld-btn ld-btn--primary text-xs">
                    Browse Sarees
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {wishlist.map((item) => (
                    <div
                      key={item._id}
                      className="bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[10px] p-4 flex flex-col justify-between gap-4"
                    >
                      <div className="flex gap-3.5 items-center">
                        <div className="w-16 h-20 rounded-[6px] overflow-hidden bg-[#E9DCC5] shrink-0">
                          {item.image_path ? (
                            <img src={item.image_path} alt={item.product_name} className="w-full h-full object-cover" />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <Link
                            to={`/product/${item._id}`}
                            className="font-medium text-sm text-[#211B1B] hover:text-[#682E3B] line-clamp-2"
                          >
                            {item.product_name}
                          </Link>
                          <p className="ld-type-price text-sm font-semibold text-[#682E3B] mt-1">
                            {formatINR(item.price)}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <SilkButton
                          onClick={() => addToBag(item)}
                          className="flex-1 text-xs"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 inline mr-1" /> Move to Bag
                        </SilkButton>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(item)}
                          aria-label={`Remove ${item.product_name}`}
                          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[#211B1B]/14 text-[#645B51] hover:text-[#682E3B] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : null}

            {/* Tab 5: Profile Settings */}
            {dashTab === 'profile' ? (
              <form
                onSubmit={handleUpdateProfile}
                className="max-w-lg bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[12px] p-6 sm:p-8 space-y-4"
              >
                <h2 className="ld-display text-2xl text-[#682E3B] flex items-center gap-2">
                  <User className="w-5 h-5" /> Profile Preferences
                </h2>
                <SilkInput
                  label="Full Name"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  required
                />
                <SilkInput
                  label="Phone Number"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                />
                <div className="pt-2 flex items-center justify-between">
                  <SilkButton type="submit" loading={profileSaving}>
                    Save Changes
                  </SilkButton>
                  <Link to="/orders/track" className="ld-mono text-xs text-[#8E4322] hover:underline">
                    Order Tracker <ArrowRight className="w-3.5 h-3.5 inline" />
                  </Link>
                </div>
              </form>
            ) : null}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

