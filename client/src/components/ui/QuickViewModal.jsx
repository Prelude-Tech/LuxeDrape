import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Minus, Plus, ShoppingBag, ArrowUpRight } from 'lucide-react';
import { SilkButton, SilkModal, WovenBadge } from './LuxeUI';
import { useAtelier } from '../../store/atelierStore';

const formatINR = (price) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

export default function QuickViewModal({ product, onClose }) {
  const { addToBag, toggleWishlist, isWishlisted } = useAtelier();
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');

  useEffect(() => {
    setQuantity(1);
    setSelectedSize(product?.sizes_available?.[0] || '');
  }, [product]);

  if (!product) return null;

  const isAvailable = product.is_active !== false;
  const saved = isWishlisted(product._id);

  return (
    <SilkModal
      open={Boolean(product)}
      onClose={onClose}
      eyebrow={`${product.category} // ${product.sub_category}`}
      title={product.product_name}
      maxWidth="max-w-3xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-5 aspect-[3/4] rounded-[10px] overflow-hidden bg-[#E9DCC5]/45 border border-[#211B1B]/12">
          {product.image_path ? (
            <img
              src={product.image_path}
              alt={product.product_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full ld-silk-weave flex flex-col items-center justify-center p-6 text-center">
              <img src="/assets/brand/logo-symbol.svg" alt="" className="w-10 h-10 mb-2" />
              <span className="ld-display italic text-lg text-[#682E3B]">LuxeDrape Archive</span>
            </div>
          )}
        </div>

        <div className="md:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="ld-type-price text-2xl font-semibold text-[#682E3B]">
              {formatINR(product.price)}
            </span>
            <WovenBadge tone={isAvailable ? 'olive' : 'copper'}>
              {isAvailable ? 'Available' : 'Unavailable'}
            </WovenBadge>
          </div>

          <div className="p-3 rounded-[6px] bg-[#E9DCC5]/45 border border-[#211B1B]/10 flex items-center justify-between gap-3 text-xs">
            <span className="ld-mono uppercase tracking-wider text-[#645B51]">Fabric</span>
            <span className="font-semibold text-[#211B1B]">{product.fabric || 'Handloom'}</span>
          </div>

          {product.description ? (
            <p className="text-sm text-[#645B51] leading-relaxed line-clamp-3">
              {product.description}
            </p>
          ) : null}

          {product.sizes_available?.length > 0 ? (
            <div className="space-y-2">
              <span className="ld-mono text-[11px] uppercase tracking-wider text-[#645B51] block">
                Select Fit / Size
              </span>
              <div className="flex flex-wrap gap-2">
                {product.sizes_available.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-h-[38px] px-3 rounded-[6px] ld-mono text-xs border transition-colors cursor-pointer ${
                      selectedSize === size
                        ? 'bg-[#682E3B] border-[#682E3B] text-[#FFFCF6]'
                        : 'bg-[#FFFCF6] border-[#211B1B]/18 text-[#211B1B] hover:border-[#682E3B]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="inline-flex items-center border border-[#211B1B]/20 rounded-[6px] bg-[#FFFCF6]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#211B1B] hover:text-[#682E3B] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="ld-mono text-sm px-2 text-[#211B1B]">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#211B1B] hover:text-[#682E3B] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <SilkButton
              disabled={!isAvailable}
              onClick={() => {
                addToBag(product, quantity, selectedSize);
                onClose?.();
              }}
              className="flex-1"
            >
              <ShoppingBag className="w-4 h-4 inline mr-1.5" />
              {isAvailable ? 'Add to Bag' : 'Unavailable'}
            </SilkButton>

            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] border cursor-pointer ${
                saved
                  ? 'bg-[#682E3B] border-[#682E3B] text-[#FFFCF6]'
                  : 'border-[#B98283] text-[#682E3B] hover:bg-[#E9DCC5]/50'
              }`}
            >
              <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="pt-3 border-t border-[#211B1B]/10 flex items-center justify-between">
            <span className="ld-mono text-[11px] text-[#645B51]">
              {product.product_number || 'Atelier Piece'}
            </span>
            <Link
              to={`/product/${product._id}`}
              onClick={onClose}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#682E3B] hover:underline"
            >
              Full Product Dossier <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </SilkModal>
  );
}

