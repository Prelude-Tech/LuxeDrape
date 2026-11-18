import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Lock, ShieldCheck, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import SeoHead from '../components/seo/SeoHead';
import { MonogramWatermark } from '../components/fx/AnalogSilk';
import { SilkButton, WovenBadge } from '../components/ui/LuxeUI';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username.trim() || !form.password) {
      toast.error('Please enter both username and password');
      return;
    }
    setLoading(true);
    try {
      const user = await login(form.username, form.password);
      toast.success(`Welcome back, ${user.username}`);
      if (user.role === 'master_admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/admin/secondary');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Sign in failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-surface="dark"
      className="min-h-screen bg-[#211B1B] text-[#FFFCF6] relative flex items-center justify-center p-4 sm:p-6 overflow-hidden"
    >
      <SeoHead
        title="Atelier Staff Portal"
        description="Restricted LuxeDrape atelier administration portal."
        path="/admin/login"
        noIndex
      />

      <MonogramWatermark className="w-[520px] h-[520px] opacity-10 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative w-full max-w-[440px] z-10"
      >
        <div className="bg-[#FFFCF6] text-[#211B1B] border border-[#682E3B]/25 rounded-[16px] p-7 sm:p-10 shadow-[var(--shadow-glass)] space-y-6">
          <div className="text-center space-y-3">
            <Link to="/" className="inline-block">
              <img
                src="/assets/brand/logo-wordmark.svg"
                alt="LuxeDrape"
                className="h-9 w-auto mx-auto"
              />
            </Link>
            <div>
              <WovenBadge tone="copper">Atelier Operations</WovenBadge>
              <h1 className="ld-display text-3xl text-[#682E3B] mt-3">
                Staff &amp; Studio Sign In
              </h1>
              <p className="text-xs text-[#645B51] mt-1">
                Archive catalog curation, bookings, and order administration.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="staff-username"
                className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#682E3B] mb-1.5"
              >
                Administrator Identifier
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#682E3B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="staff-username"
                  type="text"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="Enter staff username"
                  autoComplete="username"
                  required
                  className="ld-input pl-11"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="staff-password"
                className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#682E3B] mb-1.5"
              >
                Passphrase
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#682E3B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="staff-password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter secure passphrase"
                  autoComplete="current-password"
                  required
                  className="ld-input pl-11 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide passphrase' : 'Show passphrase'}
                  className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#645B51] hover:text-[#682E3B] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <SilkButton type="submit" loading={loading} className="w-full mt-2">
              Enter Atelier Portal <ArrowRight className="w-4 h-4 inline ml-1" />
            </SilkButton>
          </form>

          <div className="pt-4 border-t border-[#211B1B]/12 flex items-center justify-between text-[11px] text-[#645B51]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#4E5132]" /> HttpOnly JWT Session
            </span>
            <Link to="/" className="ld-mono text-[#682E3B] hover:underline">
              Storefront &rarr;
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
