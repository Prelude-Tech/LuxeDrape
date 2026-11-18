import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

const AtelierContext = createContext(null);

const BAG_STORAGE_KEY = 'luxedrape_atelier_bag_v1';
const WISHLIST_STORAGE_KEY = 'luxedrape_atelier_wishlist_v1';

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AtelierProvider({ children }) {
  const [bag, setBag] = useState(() => readStorage(BAG_STORAGE_KEY, []));
  const [wishlist, setWishlist] = useState(() => readStorage(WISHLIST_STORAGE_KEY, []));
  const [discountCode, setDiscountCode] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('standard');
  const [searchOpen, setSearchOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingPreset, setBookingPreset] = useState('Private Bridal Draping');

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Ignore storage quota errors
    }
  }, [bag]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist]);

  const addToBag = (product, quantity = 1, selectedSize = '') => {
    if (!product?._id) return;
    const itemKey = selectedSize ? `${product._id}::${selectedSize}` : product._id;
    setBag((prev) => {
      const existing = prev.find((item) => (item.itemKey || item._id) === itemKey);
      if (existing) {
        return prev.map((item) =>
          (item.itemKey || item._id) === itemKey
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          _id: product._id,
          itemKey,
          selectedSize,
          product_name: product.product_name,
          price: Number(product.price) || 0,
          image_path: product.image_path || '',
          fabric: product.fabric || '',
          category: product.category || '',
          sub_category: product.sub_category || '',
          quantity,
        },
      ];
    });
    toast.success(`${product.product_name} added to your drape bag`);
  };

  const updateBagQuantity = (idOrKey, delta) => {
    setBag((prev) =>
      prev
        .map((item) =>
          (item.itemKey || item._id) === idOrKey
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromBag = (idOrKey) => {
    setBag((prev) => prev.filter((item) => (item.itemKey || item._id) !== idOrKey));
  };

  const clearBag = () => {
    setBag([]);
    setDiscountCode('');
  };

  const toggleWishlist = (product) => {
    if (!product?._id) return;
    setWishlist((prev) => {
      const exists = prev.some((item) => item._id === product._id);
      if (exists) {
        toast('Removed from saved weaves');
        return prev.filter((item) => item._id !== product._id);
      }
      toast.success(`Saved ${product.product_name}`);
      return [
        ...prev,
        {
          _id: product._id,
          product_name: product.product_name,
          price: Number(product.price) || 0,
          image_path: product.image_path || '',
          fabric: product.fabric || '',
          category: product.category || '',
          sub_category: product.sub_category || '',
        },
      ];
    });
  };

  const isWishlisted = (id) => wishlist.some((item) => item._id === id);

  const openBooking = (preset = 'Private Bridal Draping') => {
    setBookingPreset(preset);
    setBookingOpen(true);
  };

  const bagCount = useMemo(
    () => bag.reduce((sum, item) => sum + item.quantity, 0),
    [bag]
  );

  const bagSubtotal = useMemo(
    () => bag.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [bag]
  );

  const value = {
    bag,
    bagCount,
    bagSubtotal,
    wishlist,
    wishlistCount: wishlist.length,
    discountCode,
    setDiscountCode,
    deliveryMethod,
    setDeliveryMethod,
    addToBag,
    updateBagQuantity,
    removeFromBag,
    clearBag,
    toggleWishlist,
    isWishlisted,
    searchOpen,
    setSearchOpen,
    wishlistOpen,
    setWishlistOpen,
    bagOpen,
    setBagOpen,
    bookingOpen,
    setBookingOpen,
    bookingPreset,
    openBooking,
  };

  return (
    <AtelierContext.Provider value={value}>{children}</AtelierContext.Provider>
  );
}

export function useAtelier() {
  const ctx = useContext(AtelierContext);
  if (!ctx) {
    throw new Error('useAtelier must be used inside AtelierProvider');
  }
  return ctx;
}
