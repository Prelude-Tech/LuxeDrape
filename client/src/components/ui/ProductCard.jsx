import { Link } from 'react-router-dom';
import { ArrowUpRight, Eye, Heart } from 'lucide-react';
import { useAtelier } from '../../store/atelierStore';

const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

export default function ProductCard({ product, onQuickView }) {
  const {
    _id,
    product_name,
    category,
    sub_category,
    price,
    fabric,
    image_path,
    sizes_available = [],
    product_number,
    description,
    is_active,
  } = product;

  const { toggleWishlist, isWishlisted } = useAtelier();
  const saved = isWishlisted(_id);
  const available = is_active !== false;

  return (
    <article className="ld-tactile-card group flex flex-col h-full">
      {/* Textile Hero Media */}
      <div className="relative overflow-hidden aspect-[3/4] bg-[#E9DCC5]/45 ld-silk-mask ld-fabric-gallery" data-silk-reveal="true">
        <Link to={`/product/${_id}`} className="block w-full h-full">
          {image_path ? (
            <img
              src={image_path}
              alt={product_name}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                if (e.currentTarget.nextElementSibling) {
                  e.currentTarget.nextElementSibling.style.display = 'flex';
                }
              }}
            />
          ) : null}

          <div
            className="absolute inset-0 bg-[#E9DCC5]/70 ld-silk-weave items-center justify-center flex-col text-[#645B51] p-6 text-center"
            style={{ display: image_path ? 'none' : 'flex' }}
          >
            <img src="/assets/brand/logo-symbol.svg" alt="" className="w-10 h-10 mb-2" />
            <span className="ld-display italic text-lg text-[#682E3B]">LuxeDrape Archive</span>
            <span className="ld-mono text-[11px] text-[#645B51] mt-1">
              {fabric || 'Handloom Textile'}
            </span>
          </div>
        </Link>

        {/* Collection & Availability Woven Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10 pointer-events-none">
          <span className="ld-woven-badge">
            {sub_category || category}
          </span>
          <span
            className={`ld-mono text-[10px] px-2 py-0.5 rounded-[4px] w-fit border ${
              available
                ? 'bg-[#FFFCF6]/92 border-[#777B50]/45 text-[#4E5132]'
                : 'bg-[#211B1B]/88 border-[#E9DCC5]/20 text-[#E9DCC5]'
            }`}
          >
            {available ? 'Available' : 'Archived'}
          </span>
        </div>

        {/* Action Buttons: Wishlist + Quick View (min 44px touch targets) */}
        <div className="absolute top-2.5 right-2.5 z-10 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label={saved ? `Remove ${product_name} from wishlist` : `Add ${product_name} to wishlist`}
            className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] border transition-colors cursor-pointer ${
              saved
                ? 'bg-[#682E3B] border-[#682E3B] text-[#FFFCF6]'
                : 'bg-[#FFFCF6]/92 border-[#211B1B]/15 text-[#211B1B] hover:border-[#682E3B] hover:text-[#682E3B]'
            }`}
          >
            <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
          </button>

          {onQuickView ? (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label={`Quick view ${product_name}`}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] bg-[#FFFCF6]/92 border border-[#211B1B]/15 text-[#211B1B] hover:border-[#682E3B] hover:text-[#682E3B] transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Product Metadata & View Action */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between">
        <Link to={`/product/${_id}`} className="block">
          <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
            <span className="ld-type-meta text-[#8E4322]">{category}</span>
            {fabric ? (
              <span className="ld-display italic text-sm text-[#645B51] truncate">{fabric}</span>
            ) : null}
          </div>

          <h3 className="ld-display text-xl text-[#211B1B] group-hover:text-[#682E3B] line-clamp-2 leading-tight transition-colors mb-1.5">
            {product_name}
          </h3>

          {description ? (
            <p className="text-xs text-[#645B51] line-clamp-2 leading-relaxed mb-3">
              {description}
            </p>
          ) : null}

          {sizes_available.length > 0 ? (
            <div className="flex flex-wrap gap-1 mb-3">
              {sizes_available.slice(0, 4).map((size) => (
                <span
                  key={size}
                  className="ld-mono text-[10px] bg-[#E9DCC5]/45 border border-[#211B1B]/15 text-[#211B1B] px-2 py-0.5 rounded-[4px]"
                >
                  {size}
                </span>
              ))}
              {sizes_available.length > 4 ? (
                <span className="ld-mono text-[10px] text-[#645B51] self-center">
                  +{sizes_available.length - 4}
                </span>
              ) : null}
            </div>
          ) : null}
        </Link>

        <div className="pt-3 border-t border-[#211B1B]/10 flex items-center justify-between gap-2 mt-auto">
          <div>
            {product_number ? (
              <span className="ld-mono text-[10px] text-[#645B51] block">
                {product_number}
              </span>
            ) : (
              <span className="ld-mono text-[10px] uppercase tracking-wider text-[#645B51] block">
                Price
              </span>
            )}
            <span className="ld-type-price text-base font-semibold text-[#682E3B]">
              {formatPrice(price)}
            </span>
          </div>

          <Link
            to={`/product/${_id}`}
            className="min-h-[44px] px-3 inline-flex items-center gap-1 rounded-[6px] text-xs font-semibold text-[#682E3B] hover:bg-[#E9DCC5]/55 transition-colors"
          >
            <span>View Product</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
