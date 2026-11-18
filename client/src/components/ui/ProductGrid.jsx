import { motion } from 'framer-motion';
import ProductCard from './ProductCard';
import SkeletonCard from './SkeletonCard';

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};

export default function ProductGrid({
  products = [],
  loading = false,
  skeletonCount = 8,
  onQuickView,
  onResetFilters,
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (!loading && products.length === 0) {
    return (
      <div className="ld-riso-plate flex flex-col items-center justify-center py-20 px-6 text-center rounded-[12px]">
        <img src="/assets/brand/logo-symbol.svg" alt="" className="w-12 h-12 mb-4 opacity-80" />
        <h3 className="ld-display text-2xl text-[#682E3B] mb-2">
          No matching garments in this selection
        </h3>
        <p className="text-sm text-[#645B51] max-w-md mb-6">
          Adjust your fabric, price, or style filters to explore more silhouettes from our live catalog.
        </p>
        {onResetFilters ? (
          <button type="button" onClick={onResetFilters} className="ld-btn ld-btn--secondary">
            Reset All Filters
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      {products.map((product) => (
        <motion.div key={product._id} variants={itemVariants}>
          <ProductCard product={product} onQuickView={onQuickView} />
        </motion.div>
      ))}
    </motion.div>
  );
}
