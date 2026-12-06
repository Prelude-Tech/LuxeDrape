import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  ArrowRight,
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ImagePlus,
  MapPin,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  X,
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
import SareeTryOnStudio from '../components/draping/SareeTryOnStudio';

const formatINR = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const getIstTodayStr = () => {
  const ist = new Date(Date.now() + 330 * 60 * 1000);
  const y = ist.getUTCFullYear();
  const m = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const d = String(ist.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const addDaysStr = (baseStr, days) => {
  const [y, m, d] = baseStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
    dt.getUTCDate()
  ).padStart(2, '0')}`;
};

const formatDisplayDate = (dateStr) => {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function AvailabilityCalendar({ value, minDate, onChange }) {
  const [cursor, setCursor] = useState(() => {
    const [y, m] = (value || minDate).split('-').map(Number);
    return { year: y, month: m - 1 };
  });

  const firstDay = new Date(Date.UTC(cursor.year, cursor.month, 1));
  const startOffset = firstDay.getUTCDay();
  const daysInMonth = new Date(Date.UTC(cursor.year, cursor.month + 1, 0)).getUTCDate();
  const monthLabel = firstDay.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const shiftMonth = (delta) => {
    setCursor((prev) => {
      const next = new Date(Date.UTC(prev.year, prev.month + delta, 1));
      return { year: next.getUTCFullYear(), month: next.getUTCMonth() };
    });
  };

  const cells = [];
  for (let i = 0; i < startOffset; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    const str = `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    cells.push({ day, str });
  }

  return (
    <div className="bg-[#FFFCF6] border border-[#211B1B]/16 rounded-[10px] p-4 shadow-[var(--shadow-recessed)]">
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          aria-label="Previous month"
          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[#211B1B]/12 text-[#211B1B] hover:border-[#682E3B] cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="ld-display text-xl text-[#682E3B]">{monthLabel}</span>
        <button
          type="button"
          onClick={() => shiftMonth(1)}
          aria-label="Next month"
          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[#211B1B]/12 text-[#211B1B] hover:border-[#682E3B] cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center mb-2">
        {WEEKDAYS.map((wd) => (
          <span key={wd} className="ld-mono text-[10px] tracking-normal text-[#645B51]">
            {wd}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, idx) => {
          if (!cell) return <div key={`empty-${idx}`} />;
          const isPast = cell.str < minDate;
          const isActive = cell.str === value;
          return (
            <button
              key={cell.str}
              type="button"
              disabled={isPast}
              onClick={() => onChange(cell.str)}
              aria-pressed={isActive}
              aria-label={`Select date ${cell.str}`}
              className={`min-w-[40px] min-h-[44px] rounded-[6px] ld-mono text-xs transition-colors ${
                isPast
                  ? 'text-[#A69D90]/60 cursor-not-allowed line-through'
                  : isActive
                    ? 'bg-[#C16B45] text-[#211B1B] font-semibold border border-[#682E3B] shadow-xs cursor-pointer'
                    : 'text-[#211B1B] hover:bg-[#E9DCC5] border border-transparent cursor-pointer'
              }`}
            >
              {cell.day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function DrapingPage() {
  const [searchParams] = useSearchParams();
  const preselectedServiceId = searchParams.get('service') || '';

  const [modeTab, setModeTab] = useState('book'); // 'book' | 'manage'
  const [services, setServices] = useState([]);
  const [policies, setPolicies] = useState(null);
  const [loadingServices, setLoadingServices] = useState(true);
  const [servicesError, setServicesError] = useState('');

  // Booking wizard state (Steps 1–4 consolidated intuitively: Details -> Slot/Location -> Contact/Photo -> Review/Confirm)
  const todayStr = useMemo(() => getIstTodayStr(), []);
  const defaultDateStr = useMemo(() => addDaysStr(todayStr, 1), [todayStr]);

  const [selectedServiceId, setSelectedServiceId] = useState(preselectedServiceId);
  const [occasion, setOccasion] = useState('');
  const [customOccasion, setCustomOccasion] = useState('');
  const [selectedDate, setSelectedDate] = useState(defaultDateStr);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotError, setSlotError] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [locationType, setLocationType] = useState('studio'); // 'studio' | 'on_location'
  const [locationAddress, setLocationAddress] = useState('');
  const [inspirationFile, setInspirationFile] = useState(null);
  const [inspirationPreview, setInspirationPreview] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [notes, setNotes] = useState('');

  const [step, setStep] = useState(1); // 1: Service & Occasion, 2: Date, Time & Venue, 3: Contact & Photo, 4: Review & Confirm
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Appointment Management state
  const [lookupRef, setLookupRef] = useState('');
  const [lookupPhone, setLookupPhone] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [managedBooking, setManagedBooking] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState(defaultDateStr);
  const [rescheduleSlots, setRescheduleSlots] = useState([]);
  const [rescheduleSlot, setRescheduleSlot] = useState('');
  const [rescheduleBusy, setRescheduleBusy] = useState(false);

  // 1. Load live draping services & policies from backend
  useEffect(() => {
    let active = true;
    const fetchServices = async () => {
      setLoadingServices(true);
      setServicesError('');
      try {
        const res = await api.get('/bookings/services');
        if (!active) return;
        const list = res.data?.data || [];
        setServices(list);
        setPolicies(res.data?.policies || null);

        const initial =
          list.find((s) => s.id === preselectedServiceId) || list[0] || null;
        if (initial) {
          setSelectedServiceId(initial.id);
          setOccasion(initial.occasions?.[0] || '');
        }
      } catch (err) {
        if (active) {
          setServicesError(
            err.response?.data?.message || 'Unable to load draping services from server.'
          );
        }
      } finally {
        if (active) setLoadingServices(false);
      }
    };
    fetchServices();
    return () => {
      active = false;
    };
  }, [preselectedServiceId]);

  const activeService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) || null,
    [services, selectedServiceId]
  );

  // 2. Fetch live available appointment slots whenever date changes
  const fetchSlotsForDate = useCallback(async (dateStr, excludeRef = null) => {
    setLoadingSlots(true);
    setSlotError('');
    try {
      const res = await api.get('/bookings/availability', {
        params: { date: dateStr, ...(excludeRef ? { excludeRef } : {}) },
      });
      const slots = res.data?.availableSlots || [];
      setAvailableSlots(slots);
      setSelectedSlot((prev) => (slots.includes(prev) ? prev : ''));
    } catch (err) {
      setAvailableSlots([]);
      setSelectedSlot('');
      setSlotError(err.response?.data?.message || 'Could not load slot availability.');
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  useEffect(() => {
    if (selectedDate) {
      fetchSlotsForDate(selectedDate);
    }
  }, [selectedDate, fetchSlotsForDate]);

  // 3. Fetch slots for reschedule view cleanly
  useEffect(() => {
    if (!managedBooking || !rescheduleDate) return;
    let active = true;
    api
      .get('/bookings/availability', {
        params: { date: rescheduleDate, excludeRef: managedBooking.referenceNumber },
      })
      .then((res) => {
        if (!active) return;
        const open = res.data?.availableSlots || [];
        setRescheduleSlots(open);
        setRescheduleSlot((prev) => (open.includes(prev) ? prev : ''));
      })
      .catch(() => {
        if (active) setRescheduleSlots([]);
      });
    return () => {
      active = false;
    };
  }, [managedBooking, rescheduleDate]);

  const handleServiceSelect = (svc) => {
    setSelectedServiceId(svc.id);
    setOccasion(svc.occasions?.[0] || '');
    setCustomOccasion('');
    setStep(1);
    document.getElementById('booking-workspace')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      toast.error('Please upload a JPG, PNG, WebP, or GIF image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Inspiration image must be under 5MB.');
      return;
    }
    setInspirationFile(file);
    setInspirationPreview(URL.createObjectURL(file));
  };

  const resolvedOccasion = occasion === 'custom' ? customOccasion.trim() : occasion;

  const validateStep = (targetStep) => {
    if (targetStep >= 2) {
      if (!activeService) {
        toast.error('Please choose a draping service.');
        return false;
      }
      if (!resolvedOccasion) {
        toast.error('Please select or specify your occasion.');
        return false;
      }
    }
    if (targetStep >= 3) {
      if (!selectedDate || !selectedSlot) {
        toast.error('Please select an open date and appointment time.');
        return false;
      }
      if (locationType === 'on_location' && !locationAddress.trim()) {
        toast.error('Please enter your venue or home address for on-location draping.');
        return false;
      }
    }
    if (targetStep >= 4) {
      if (!customerName.trim() || customerPhone.trim().length < 7 || !customerEmail.includes('@')) {
        toast.error('Please enter valid name, phone number, and email address.');
        return false;
      }
    }
    return true;
  };

  const goToStep = (nextStep) => {
    if (nextStep < step || validateStep(nextStep)) {
      setSubmitError('');
      setStep(nextStep);
    }
  };

  const handleConfirmBooking = async () => {
    if (!validateStep(4)) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const formData = new FormData();
      formData.append('serviceId', activeService.id);
      formData.append('occasion', resolvedOccasion);
      formData.append('date', selectedDate);
      formData.append('timeSlot', selectedSlot);
      formData.append('locationType', locationType);
      if (locationType === 'on_location') {
        formData.append('locationAddress', locationAddress.trim());
      }
      formData.append('customerName', customerName.trim());
      formData.append('customerPhone', customerPhone.trim());
      formData.append('customerEmail', customerEmail.trim());
      if (notes.trim()) formData.append('notes', notes.trim());
      if (inspirationFile) formData.append('inspirationImage', inspirationFile);

      const res = await api.post('/bookings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const created = res.data?.data;
      if (!created?.referenceNumber) {
        throw new Error('Server did not return a confirmed booking reference.');
      }

      setConfirmedBooking(created);
      setLookupRef(created.referenceNumber);
      setLookupPhone(created.customerPhone);
      fetchSlotsForDate(selectedDate);
      toast.success(`Appointment confirmed: ${created.referenceNumber}`);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        'Could not confirm booking. Please verify your slot availability.';
      setSubmitError(msg);
      toast.error(msg);
      // Refresh slots on conflict so stale slot disappears immediately
      if (err.response?.status === 409) {
        fetchSlotsForDate(selectedDate);
        setStep(2);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookupSubmit = async (event) => {
    event.preventDefault();
    if (!lookupRef.trim() || !lookupPhone.trim()) {
      setLookupError('Enter both reference number and phone number.');
      return;
    }
    setLookupLoading(true);
    setLookupError('');
    try {
      const res = await api.get('/bookings/lookup', {
        params: { ref: lookupRef.trim(), phone: lookupPhone.trim() },
      });
      setManagedBooking(res.data?.data || null);
      if (res.data?.policies) setPolicies(res.data.policies);
    } catch (err) {
      setManagedBooking(null);
      setLookupError(err.response?.data?.message || 'Booking lookup failed.');
    } finally {
      setLookupLoading(false);
    }
  };

  const handleReschedule = async () => {
    if (!managedBooking || !rescheduleDate || !rescheduleSlot) {
      toast.error('Choose an available new date and time slot.');
      return;
    }
    setRescheduleBusy(true);
    try {
      const res = await api.patch(
        `/bookings/${managedBooking.referenceNumber}/reschedule`,
        {
          phone: lookupPhone.trim(),
          date: rescheduleDate,
          timeSlot: rescheduleSlot,
        }
      );
      setManagedBooking(res.data?.data);
      toast.success('Appointment rescheduled cleanly.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not reschedule appointment.');
    } finally {
      setRescheduleBusy(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!managedBooking) return;
    setRescheduleBusy(true);
    try {
      const res = await api.patch(
        `/bookings/${managedBooking.referenceNumber}/cancel`,
        { phone: lookupPhone.trim() }
      );
      setManagedBooking(res.data?.data);
      toast.success('Appointment cancelled and slot released.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel booking.');
    } finally {
      setRescheduleBusy(false);
    }
  };

  const whatsappText = encodeURIComponent(
    confirmedBooking
      ? `Hello LuxeDrape Atelier, following up on my confirmed booking ${confirmedBooking.referenceNumber} (${confirmedBooking.serviceName} on ${confirmedBooking.date} at ${confirmedBooking.timeSlot}).`
      : `Hello LuxeDrape Atelier, I would like guidance on ${activeService?.name || 'Professional Saree Draping'}.`
  );
  const whatsappHref = `https://wa.me/919840000000?text=${whatsappText}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#E9DCC5] text-[#211B1B]">
      <SeoHead
        title="Professional Saree Draping & Booking"
        description="Discover bridal, reception, traditional, contemporary, and personal saree draping services with real-time slot booking."
        path="/draping"
        image="/assets/images/fabric-macro-silk.webp"
      />
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* Top Editorial Banner */}
        <section className="border-b border-[#211B1B]/14 ld-silk-weave py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <WovenBadge tone="ivory">Pillar 02 // Professional Draping</WovenBadge>
              <h1 className="ld-type-display-xl text-[#682E3B]">
                The Art of <span className="italic text-[#211B1B]">Saree Draping</span>
              </h1>
              <p className="text-base sm:text-lg text-[#211B1B] font-light leading-relaxed">
                Select your occasion, inspect real studio calendar slots, and reserve personal or bridal styling tailored to the exact weight and weave of your saree.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <SilkTabs
                tabs={[
                  { id: 'book', label: 'Book Appointment' },
                  { id: 'tryon', label: 'Virtual Saree Try-On' },
                  { id: 'manage', label: 'Manage Booking' },
                ]}
                activeId={modeTab}
                onChange={(tab) => {
                  setModeTab(tab);
                  if (tab === 'tryon') {
                    document.getElementById('booking-workspace')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              />
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="ld-btn ld-btn--outline text-xs"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp Enquiry
              </a>
            </div>
          </div>
        </section>

        {/* Service Discovery Catalog (All 6 Services) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="ld-type-meta text-[#8E4322]">Studio &amp; On-Location Menu</p>
              <h2 className="ld-type-display-lg text-[#682E3B]">
                Six Specialized <span className="italic text-[#211B1B]">Draping Services</span>
              </h2>
            </div>
            <span className="ld-mono text-xs text-[#645B51]">
              Transparent INR fees &middot; Clear inclusions
            </span>
          </div>

          {loadingServices ? (
            <div className="py-12 flex justify-center">
              <LoadingSpinner label="Loading draping services" />
            </div>
          ) : servicesError ? (
            <div className="p-6 rounded-[10px] bg-[#FFFCF6] border border-[#682E3B]/30 text-sm text-[#682E3B]">
              {servicesError}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((svc) => {
                const selected = svc.id === selectedServiceId;
                return (
                  <article
                    key={svc.id}
                    className={`ld-tactile-card p-6 flex flex-col justify-between bg-[#FFFCF6] ${
                      selected ? 'ring-2 ring-[#682E3B] border-[#682E3B]' : ''
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <WovenBadge tone={selected ? 'copper' : 'ivory'}>{svc.tag}</WovenBadge>
                        <span className="ld-mono text-xs text-[#645B51] inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {svc.durationMinutes}m
                        </span>
                      </div>

                      <div>
                        <h3 className="ld-display text-2xl sm:text-3xl text-[#211B1B]">
                          {svc.name}
                        </h3>
                        <p className="ld-type-price text-xl font-semibold text-[#682E3B] mt-1">
                          {formatINR(svc.price)}
                        </p>
                      </div>

                      <p className="text-sm text-[#645B51] leading-relaxed">{svc.description}</p>

                      <div className="pt-3 border-t border-[#211B1B]/10 space-y-1.5">
                        <p className="ld-mono text-[10px] tracking-normal text-[#8E4322]">
                          Included in session
                        </p>
                        <ul className="space-y-1.5">
                          {svc.inclusions.map((inc) => (
                            <li key={inc} className="text-xs text-[#211B1B] flex items-start gap-2">
                              <Check className="w-3.5 h-3.5 text-[#682E3B] shrink-0 mt-0.5" />
                              <span>{inc}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-6 mt-4 border-t border-[#211B1B]/10">
                      <SilkButton
                        variant={selected ? 'primary' : 'secondary'}
                        onClick={() => {
                          setModeTab('book');
                          handleServiceSelect(svc);
                        }}
                        className="w-full"
                      >
                        {selected ? 'Selected for Booking' : `Select ${svc.name}`}
                      </SilkButton>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Booking Studio / Manage Appointment Workspace */}
        <section
          id="booking-workspace"
          className="scroll-mt-24 bg-[#F4EDE0] border-t border-[#211B1B]/14 py-16 sm:py-20"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10">
            {modeTab === 'tryon' ? (
              <SareeTryOnStudio
                onBookWithSaree={(sareeName) => {
                  setNotes((prev) =>
                    prev ? prev : `Virtual Try-On saree selected: ${sareeName}`
                  );
                  setModeTab('book');
                }}
              />
            ) : modeTab === 'book' ? (
              confirmedBooking ? (
                /* ── Mulberry Glass Confirmation Panel ──────────────────────── */
                <div
                  data-surface="mulberry"
                  className="ld-cart-panel p-6 sm:p-8 space-y-7 relative overflow-hidden"
                >
                  <div className="flex items-center justify-between gap-4 border-b border-[#E9DCC5]/20 pb-5">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-7 h-7 text-[#E2A284]" />
                      <div>
                        <p className="ld-mono text-xs tracking-normal text-[#E2A284]">
                          Appointment Confirmed
                        </p>
                        <h2 className="ld-display text-3xl text-[#FFFCF6]">
                          Your Drape Session Is Reserved
                        </h2>
                      </div>
                    </div>
                    <LoadingSpinner size="sm" label="Confirmed silk mark" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 bg-[#4F212B]/75 p-5 rounded-[10px] border border-[#E9DCC5]/20">
                    <div>
                      <span className="ld-mono text-[10px] tracking-normal text-[#E3D6C3] block">
                        Reference Number
                      </span>
                      <strong className="ld-mono text-lg text-[#FFFCF6]">
                        {confirmedBooking.referenceNumber}
                      </strong>
                    </div>
                    <div>
                      <span className="ld-mono text-[10px] tracking-normal text-[#E3D6C3] block">
                        Service &amp; Fee
                      </span>
                      <strong className="text-base text-[#FFFCF6]">
                        {confirmedBooking.serviceName} · {formatINR(confirmedBooking.price)}
                      </strong>
                    </div>
                    <div>
                      <span className="ld-mono text-[10px] tracking-normal text-[#E3D6C3] block">
                        Date &amp; Time
                      </span>
                      <strong className="ld-mono text-sm text-[#FFFCF6]">
                        {formatDisplayDate(confirmedBooking.date)} · {confirmedBooking.timeSlot}
                      </strong>
                    </div>
                    <div>
                      <span className="ld-mono text-[10px] tracking-normal text-[#E3D6C3] block">
                        Occasion
                      </span>
                      <span className="text-sm text-[#E9DCC5]">{confirmedBooking.occasion}</span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="ld-mono text-[10px] tracking-normal text-[#E3D6C3] block">
                        {confirmedBooking.locationType === 'studio' ? 'Studio Location' : 'On-Location Venue'}
                      </span>
                      <span className="text-sm text-[#E9DCC5]">
                        {confirmedBooking.locationAddress}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-[#E3D6C3]">
                    Customer Notification: Save reference{' '}
                    <strong className="ld-mono text-[#FFFCF6]">{confirmedBooking.referenceNumber}</strong>{' '}
                    paired with phone <strong className="ld-mono text-[#FFFCF6]">{confirmedBooking.customerPhone}</strong>{' '}
                    to check status, reschedule, or cancel anytime.
                  </p>

                  <div className="flex flex-wrap gap-3">
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ld-btn ld-btn--accent"
                    >
                      <MessageCircle className="w-4 h-4" /> Send on WhatsApp
                    </a>
                    <SilkButton
                      variant="secondary"
                      onClick={() => {
                        setModeTab('manage');
                        setManagedBooking(confirmedBooking);
                      }}
                    >
                      Manage Booking
                    </SilkButton>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmedBooking(null);
                        setStep(1);
                      }}
                      className="ld-btn ld-btn--outline text-xs"
                    >
                      Book Another Session
                    </button>
                  </div>
                </div>
              ) : (
                /* ── 4-Stage Guided Ivory Booking Flow ──────────────────────── */
                <div className="bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[14px] p-6 sm:p-8 shadow-[var(--shadow-fabric)] space-y-8">
                  {/* Step Progress Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#211B1B]/12">
                    <div>
                      <p className="ld-type-meta text-[#8E4322]">Editorial Scheduler</p>
                      <h2 className="ld-type-display-md text-[#682E3B]">
                        Reserve Your Appointment
                      </h2>
                    </div>

                    <div className="flex items-center gap-1.5" role="navigation" aria-label="Booking progress">
                      {[
                        { num: 1, label: 'Service' },
                        { num: 2, label: 'Slot & Venue' },
                        { num: 3, label: 'Contact' },
                        { num: 4, label: 'Confirm' },
                      ].map((s) => (
                        <button
                          key={s.num}
                          type="button"
                          onClick={() => goToStep(s.num)}
                          className={`min-h-[38px] px-3 rounded-[6px] ld-mono text-[11px] border transition-colors cursor-pointer ${
                            step === s.num
                              ? 'bg-[#682E3B] border-[#682E3B] text-[#FFFCF6]'
                              : step > s.num
                                ? 'bg-[#E9DCC5] border-[#682E3B]/35 text-[#682E3B]'
                                : 'bg-transparent border-[#211B1B]/14 text-[#645B51]'
                          }`}
                        >
                          0{s.num}. {s.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* STEP 1: Service & Occasion */}
                  {step === 1 && activeService ? (
                    <div className="space-y-6">
                      <div className="p-4 rounded-[8px] bg-[#E9DCC5]/50 border border-[#682E3B]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <span className="ld-mono text-[10px] tracking-normal text-[#8E4322] block">
                            Selected Service
                          </span>
                          <h3 className="ld-display text-2xl text-[#211B1B]">
                            {activeService.name}
                          </h3>
                        </div>
                        <div className="ld-mono text-sm font-semibold text-[#682E3B]">
                          {formatINR(activeService.price)} &middot; {activeService.durationMinutes} min
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <span className="ld-mono text-xs tracking-normal text-[#682E3B] block">
                          Select Occasion
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {(activeService.occasions || []).map((occ) => (
                            <button
                              key={occ}
                              type="button"
                              onClick={() => setOccasion(occ)}
                              className={`min-h-[44px] px-4 rounded-[6px] text-xs font-medium border transition-colors cursor-pointer ${
                                occasion === occ
                                  ? 'bg-[#682E3B] border-[#682E3B] text-[#FFFCF6]'
                                  : 'bg-[#FFFCF6] border-[#211B1B]/18 text-[#211B1B] hover:border-[#682E3B]'
                              }`}
                            >
                              {occ}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => setOccasion('custom')}
                            className={`min-h-[44px] px-4 rounded-[6px] text-xs font-medium border transition-colors cursor-pointer ${
                              occasion === 'custom'
                                ? 'bg-[#682E3B] border-[#682E3B] text-[#FFFCF6]'
                                : 'bg-[#FFFCF6] border-[#211B1B]/18 text-[#211B1B] hover:border-[#682E3B]'
                            }`}
                          >
                            Other Occasion
                          </button>
                        </div>

                        {occasion === 'custom' ? (
                          <div className="pt-2 max-w-md">
                            <SilkInput
                              label="Describe Your Occasion"
                              value={customOccasion}
                              onChange={(e) => setCustomOccasion(e.target.value)}
                              placeholder="Housewarming ceremony, editorial shoot..."
                            />
                          </div>
                        ) : null}
                      </div>

                      <div className="flex justify-end pt-2">
                        <SilkButton onClick={() => goToStep(2)}>
                          Choose Date &amp; Time <ArrowRight className="w-4 h-4 inline ml-1" />
                        </SilkButton>
                      </div>
                    </div>
                  ) : null}

                  {/* STEP 2: Availability Calendar, Open Slots & Studio vs On-Location */}
                  {step === 2 ? (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        <div className="lg:col-span-6 space-y-2.5">
                          <span className="ld-mono text-xs tracking-normal text-[#682E3B] block">
                            Choose Appointment Date
                          </span>
                          <AvailabilityCalendar
                            value={selectedDate}
                            minDate={todayStr}
                            onChange={setSelectedDate}
                          />
                        </div>

                        <div className="lg:col-span-6 space-y-5">
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between">
                              <span className="ld-mono text-xs tracking-normal text-[#682E3B]">
                                Open Time Slots ({formatDisplayDate(selectedDate)})
                              </span>
                              <button
                                type="button"
                                onClick={() => fetchSlotsForDate(selectedDate)}
                                aria-label="Refresh availability"
                                className="min-h-[36px] px-2 ld-mono text-[11px] text-[#8E4322] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <RefreshCw className="w-3 h-3" /> Refresh
                              </button>
                            </div>

                            {loadingSlots ? (
                              <div className="py-6 flex justify-center">
                                <LoadingSpinner size="sm" label="Checking open slots" />
                              </div>
                            ) : slotError ? (
                              <p className="text-xs text-[#682E3B]">{slotError}</p>
                            ) : availableSlots.length === 0 ? (
                              <div className="p-4 rounded-[8px] bg-[#E9DCC5]/55 border border-[#211B1B]/12 text-xs text-[#645B51]">
                                No open appointment slots remain for this date. Please select another highlighted date on the calendar.
                              </div>
                            ) : (
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                {availableSlots.map((slot) => (
                                  <button
                                    key={slot}
                                    type="button"
                                    onClick={() => setSelectedSlot(slot)}
                                    aria-pressed={selectedSlot === slot}
                                    className={`min-h-[44px] px-3 rounded-[6px] ld-mono text-xs border transition-colors cursor-pointer ${
                                      selectedSlot === slot
                                        ? 'bg-[#682E3B] border-[#682E3B] text-[#FFFCF6]'
                                        : 'bg-[#FFFCF6] border-[#211B1B]/18 text-[#211B1B] hover:border-[#C16B45]'
                                    }`}
                                  >
                                    {slot}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="space-y-2.5 pt-2 border-t border-[#211B1B]/10">
                            <span className="ld-mono text-xs tracking-normal text-[#682E3B] block">
                              Service Venue
                            </span>
                            <div className="grid grid-cols-2 gap-2.5">
                              {[
                                { id: 'studio', label: 'At LuxeDrape Studio' },
                                { id: 'on_location', label: 'On-Location Visit' },
                              ].map((loc) => (
                                <button
                                  key={loc.id}
                                  type="button"
                                  onClick={() => setLocationType(loc.id)}
                                  className={`min-h-[44px] px-3 rounded-[6px] text-xs font-medium border flex items-center justify-center gap-1.5 cursor-pointer ${
                                    locationType === loc.id
                                      ? 'bg-[#682E3B] border-[#682E3B] text-[#FFFCF6]'
                                      : 'bg-[#FFFCF6] border-[#211B1B]/18 text-[#211B1B] hover:border-[#682E3B]'
                                  }`}
                                >
                                  <MapPin className="w-3.5 h-3.5" />
                                  <span>{loc.label}</span>
                                </button>
                              ))}
                            </div>

                            {locationType === 'studio' ? (
                              <p className="text-xs text-[#645B51] bg-[#E9DCC5]/40 p-3 rounded-[6px]">
                                {policies?.studioAddress || 'LuxeDrape Atelier Studio'}
                              </p>
                            ) : (
                              <SilkInput
                                label="Home / Event Venue Address"
                                value={locationAddress}
                                onChange={(e) => setLocationAddress(e.target.value)}
                                placeholder="Suite / Street, Landmark, City & Pincode"
                                required
                              />
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <SilkButton variant="outline" onClick={() => setStep(1)}>
                          <ArrowLeft className="w-4 h-4 inline mr-1" /> Back
                        </SilkButton>
                        <SilkButton onClick={() => goToStep(3)}>
                          Contact &amp; Inspiration <ArrowRight className="w-4 h-4 inline ml-1" />
                        </SilkButton>
                      </div>
                    </div>
                  ) : null}

                  {/* STEP 3: Optional Inspiration Image & Customer Details */}
                  {step === 3 ? (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                        <div className="md:col-span-7 space-y-4">
                          <SilkInput
                            label="Full Name"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            placeholder="Meera Krishnan"
                            required
                          />
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <SilkInput
                              label="Mobile / WhatsApp Number"
                              type="tel"
                              value={customerPhone}
                              onChange={(e) => setCustomerPhone(e.target.value)}
                              placeholder="+91 98..."
                              required
                            />
                            <SilkInput
                              label="Email Address"
                              type="email"
                              value={customerEmail}
                              onChange={(e) => setCustomerEmail(e.target.value)}
                              placeholder="you@example.com"
                              required
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="drape-notes"
                              className="block text-xs font-semibold tracking-normal text-[#682E3B] mb-1.5"
                            >
                              Saree Weave / Styling Notes (Optional)
                            </label>
                            <textarea
                              id="drape-notes"
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              placeholder="Mention saree weight (Kanjeevaram, organza, heavy zari), blouse style, or preferred drape..."
                              className="ld-textarea"
                            />
                          </div>
                        </div>

                        <div className="md:col-span-5 space-y-3">
                          <span className="block text-xs font-semibold tracking-normal text-[#682E3B]">
                            Inspiration / Saree Photo (Optional)
                          </span>
                          {inspirationPreview ? (
                            <div className="relative rounded-[10px] overflow-hidden border border-[#211B1B]/16 aspect-[4/3] bg-[#E9DCC5]/40">
                              <img
                                src={inspirationPreview}
                                alt="Uploaded inspiration preview"
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  setInspirationFile(null);
                                  setInspirationPreview('');
                                }}
                                aria-label="Remove inspiration image"
                                className="absolute top-2 right-2 min-w-[40px] min-h-[40px] rounded-[6px] bg-[#211B1B]/85 text-[#FFFCF6] inline-flex items-center justify-center cursor-pointer"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <label className="flex flex-col items-center justify-center p-6 rounded-[10px] border border-dashed border-[#682E3B]/40 bg-[#E9DCC5]/35 hover:bg-[#E9DCC5]/55 transition-colors cursor-pointer min-h-[180px] text-center">
                              <UploadCloud className="w-7 h-7 text-[#682E3B] mb-2" />
                              <span className="text-xs font-semibold text-[#682E3B]">
                                Upload Saree or Drape Reference
                              </span>
                              <span className="ld-mono text-[10px] text-[#645B51] mt-1">
                                JPG, PNG or WebP (max 5MB)
                              </span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                onChange={handleFileChange}
                                className="sr-only"
                              />
                            </label>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <SilkButton variant="outline" onClick={() => setStep(2)}>
                          <ArrowLeft className="w-4 h-4 inline mr-1" /> Back
                        </SilkButton>
                        <SilkButton onClick={() => goToStep(4)}>
                          Review Booking <ArrowRight className="w-4 h-4 inline ml-1" />
                        </SilkButton>
                      </div>
                    </div>
                  ) : null}

                  {/* STEP 4: Final Review & Authentic Server Confirmation */}
                  {step === 4 && activeService ? (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-[10px] bg-[#E9DCC5]/45 border border-[#211B1B]/12 text-sm">
                        <div>
                          <span className="ld-mono text-[10px] tracking-normal text-[#645B51] block">
                            Service &amp; Fee
                          </span>
                          <strong className="text-[#211B1B]">
                            {activeService.name} — {formatINR(activeService.price)}
                          </strong>
                        </div>
                        <div>
                          <span className="ld-mono text-[10px] tracking-normal text-[#645B51] block">
                            Occasion
                          </span>
                          <strong className="text-[#211B1B]">{resolvedOccasion}</strong>
                        </div>
                        <div>
                          <span className="ld-mono text-[10px] tracking-normal text-[#645B51] block">
                            Appointment Slot
                          </span>
                          <strong className="ld-mono text-[#682E3B]">
                            {formatDisplayDate(selectedDate)} · {selectedSlot}
                          </strong>
                        </div>
                        <div>
                          <span className="ld-mono text-[10px] tracking-normal text-[#645B51] block">
                            Venue
                          </span>
                          <strong className="text-[#211B1B]">
                            {locationType === 'studio'
                              ? 'LuxeDrape Atelier Studio'
                              : locationAddress}
                          </strong>
                        </div>
                        <div>
                          <span className="ld-mono text-[10px] tracking-normal text-[#645B51] block">
                            Client Contact
                          </span>
                          <span className="text-[#211B1B]">
                            {customerName} · {customerPhone} · {customerEmail}
                          </span>
                        </div>
                        {inspirationPreview ? (
                          <div className="flex items-center gap-2">
                            <ImagePlus className="w-4 h-4 text-[#682E3B]" />
                            <span className="text-xs text-[#211B1B]">
                              Inspiration image attached ({inspirationFile?.name})
                            </span>
                          </div>
                        ) : null}
                      </div>

                      {submitError ? (
                        <div
                          role="alert"
                          className="p-3.5 rounded-[8px] bg-[#682E3B]/10 border border-[#682E3B] text-xs font-medium text-[#682E3B]"
                        >
                          {submitError}
                        </div>
                      ) : null}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <SilkButton variant="outline" onClick={() => setStep(3)}>
                          <ArrowLeft className="w-4 h-4 inline mr-1" /> Edit Contact
                        </SilkButton>
                        <SilkButton
                          variant="accent"
                          loading={submitting}
                          onClick={handleConfirmBooking}
                        >
                          Confirm Appointment
                        </SilkButton>
                      </div>
                    </div>
                  ) : null}
                </div>
              )
            ) : (
              /* ── Manage Appointment Workspace (Lookup, Status, Reschedule, Cancel) ── */
              <div className="bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[14px] p-6 sm:p-8 shadow-[var(--shadow-fabric)] space-y-6">
                <div>
                  <p className="ld-type-meta text-[#8E4322]">Self-Service Portal</p>
                  <h2 className="ld-type-display-md text-[#682E3B]">
                    Manage or Reschedule Your Draping
                  </h2>
                </div>

                <form onSubmit={handleLookupSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                  <SilkInput
                    label="Reference Number"
                    value={lookupRef}
                    onChange={(e) => setLookupRef(e.target.value)}
                    placeholder="LD-DRP-XXXXXX"
                    required
                  />
                  <SilkInput
                    label="Booking Phone Number"
                    value={lookupPhone}
                    onChange={(e) => setLookupPhone(e.target.value)}
                    placeholder="Phone used when booking"
                    required
                  />
                  <SilkButton type="submit" loading={lookupLoading}>
                    Look Up Appointment
                  </SilkButton>
                </form>

                {lookupError ? (
                  <p role="alert" className="text-xs font-medium text-[#682E3B]">
                    {lookupError}
                  </p>
                ) : null}

                {managedBooking ? (
                  <div className="p-6 rounded-[10px] bg-[#E9DCC5]/45 border border-[#211B1B]/14 space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#211B1B]/12">
                      <div>
                        <span className="ld-mono text-xs text-[#645B51] block">
                          {managedBooking.referenceNumber}
                        </span>
                        <h3 className="ld-display text-2xl text-[#211B1B]">
                          {managedBooking.serviceName} ({formatINR(managedBooking.price)})
                        </h3>
                      </div>
                      <WovenBadge
                        tone={
                          managedBooking.status === 'cancelled'
                            ? 'copper'
                            : 'olive'
                        }
                      >
                        Status: {managedBooking.status}
                      </WovenBadge>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="ld-mono text-[10px] tracking-normal text-[#645B51] block">
                          Scheduled Slot
                        </span>
                        <strong className="ld-mono text-[#682E3B]">
                          {formatDisplayDate(managedBooking.date)} · {managedBooking.timeSlot}
                        </strong>
                      </div>
                      <div>
                        <span className="ld-mono text-[10px] tracking-normal text-[#645B51] block">
                          Occasion
                        </span>
                        <span>{managedBooking.occasion}</span>
                      </div>
                      <div>
                        <span className="ld-mono text-[10px] tracking-normal text-[#645B51] block">
                          Venue
                        </span>
                        <span className="text-xs">{managedBooking.locationAddress}</span>
                      </div>
                    </div>

                    {managedBooking.status !== 'cancelled' && managedBooking.status !== 'completed' ? (
                      <div className="pt-4 border-t border-[#211B1B]/12 space-y-4">
                        <h4 className="ld-mono text-xs tracking-normal text-[#682E3B]">
                          Reschedule to Another Open Slot
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <SilkInput
                            label="New Date"
                            type="date"
                            min={todayStr}
                            value={rescheduleDate}
                            onChange={(e) => setRescheduleDate(e.target.value)}
                          />
                          <div>
                            <span className="block text-xs font-semibold tracking-normal text-[#682E3B] mb-1.5">
                              Open Slots
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {rescheduleSlots.length === 0 ? (
                                <span className="text-xs text-[#645B51]">No open slots</span>
                              ) : (
                                rescheduleSlots.map((slot) => (
                                  <button
                                    key={slot}
                                    type="button"
                                    onClick={() => setRescheduleSlot(slot)}
                                    className={`min-h-[38px] px-2.5 rounded-[6px] ld-mono text-[11px] border cursor-pointer ${
                                      rescheduleSlot === slot
                                        ? 'bg-[#682E3B] border-[#682E3B] text-[#FFFCF6]'
                                        : 'bg-[#FFFCF6] border-[#211B1B]/16 text-[#211B1B]'
                                    }`}
                                  >
                                    {slot}
                                  </button>
                                ))
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                          <SilkButton
                            loading={rescheduleBusy}
                            onClick={handleReschedule}
                            disabled={!rescheduleSlot}
                          >
                            Confirm New Time
                          </SilkButton>
                          <button
                            type="button"
                            disabled={rescheduleBusy}
                            onClick={handleCancelBooking}
                            className="ld-btn ld-btn--outline text-xs"
                          >
                            Cancel Appointment
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            )}

            {/* Studio Policies + Direct Enquiry Footer Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-8">
              <div className="p-5 rounded-[10px] bg-[#FFFCF6] border border-[#211B1B]/12 space-y-1.5">
                <p className="ld-type-meta text-[#682E3B] flex items-center gap-1.5">
                  <CalendarIcon className="w-3.5 h-3.5" /> Rescheduling Policy
                </p>
                <p className="text-xs text-[#645B51] leading-relaxed">
                  {policies?.rescheduling ||
                    'Complimentary one-time rescheduling up to 12 hours before your scheduled slot, subject to calendar availability.'}
                </p>
              </div>
              <div className="p-5 rounded-[10px] bg-[#FFFCF6] border border-[#211B1B]/12 space-y-1.5">
                <p className="ld-type-meta text-[#682E3B] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" /> Cancellation Policy
                </p>
                <p className="text-xs text-[#645B51] leading-relaxed">
                  {policies?.cancellation ||
                    'Cancel freely up to 24 hours ahead. Same-day cancellations or missed slots waive studio reservation priority.'}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

