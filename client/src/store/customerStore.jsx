import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../lib/api';

const CustomerContext = createContext(null);

export function CustomerProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshCustomer = useCallback(async () => {
    try {
      const res = await api.get('/customer/account/me');
      setCustomer(res.data?.customer || null);
    } catch {
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCustomer();
  }, [refreshCustomer]);

  const registerCustomer = async (payload) => {
    const res = await api.post('/customer/auth/register', payload);
    setCustomer(res.data?.customer || null);
    return res.data;
  };

  const loginCustomer = async (payload) => {
    const res = await api.post('/customer/auth/login', payload);
    setCustomer(res.data?.customer || null);
    return res.data;
  };

  const logoutCustomer = async () => {
    try {
      await api.post('/customer/auth/logout');
    } finally {
      setCustomer(null);
    }
  };

  return (
    <CustomerContext.Provider
      value={{
        customer,
        isCustomerAuthenticated: Boolean(customer),
        customerLoading: loading,
        setCustomer,
        refreshCustomer,
        registerCustomer,
        loginCustomer,
        logoutCustomer,
      }}
    >
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer() {
  const ctx = useContext(CustomerContext);
  if (!ctx) {
    throw new Error('useCustomer must be used inside CustomerProvider');
  }
  return ctx;
}

