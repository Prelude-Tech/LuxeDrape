import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, X, Check } from 'lucide-react';

const SUB_CATEGORIES = [
  'Saree', 'Lehenga', 'Kurta', 'Dress', 'Blazer', 'Suit',
  'Shirt', 'Pant', 'Skirt', 'Jacket', 'Shorts', 'Hoodie', 'T-Shirt',
  'Jeans', 'Leggings', 'Sweatshirt',
];

const PRICE_RANGES = [
  { id: 'all', label: 'All Prices' },
  { id: 'under-5000', label: 'Under ₹5,000' },
  { id: '5000-15000', label: '₹5,000 – ₹15,000' },
  { id: '15000-35000', label: '₹15,000 – ₹35,000' },
  { id: 'above-35000', label: '₹35,000+' },
];

const COLOUR_OPTIONS = [
  { id: 'all', label: 'All Colours' },
  { id: 'mulberry', label: 'Mulberry & Wine' },
  { id: 'ivory', label: 'Ivory & Cream' },
  { id: 'copper', label: 'Copper & Rust' },
  { id: 'olive', label: 'Olive & Emerald' },
  { id: 'ink', label: 'Charcoal & Black' },
  { id: 'rose', label: 'Dusty Rose & Gold' },
];

const OCCASION_OPTIONS = [
  { id: 'all', label: 'All Occasions' },
  { id: 'bridal', label: 'Bridal & Wedding' },
  { id: 'festive', label: 'Festive & Ceremony' },
  { id: 'everyday', label: 'Everyday & Work' },
  { id: 'contemporary', label: 'Contemporary & Evening' },
];

export default function FilterSidebar({
  selectedSubCategory,
  onSubCategoryChange,
  filters,
  onFiltersChange,
  availableFabrics = [],
  onResetAll,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeFilterCount = [
    selectedSubCategory,
    filters.price !== 'all' ? filters.price : '',
    filters.colour !== 'all' ? filters.colour : '',
    filters.fabric !== 'all' ? filters.fabric : '',
    filters.occasion !== 'all' ? filters.occasion : '',
    filters.availability !== 'available' ? filters.availability : '',
  ].filter(Boolean).length;

  const updateFilter = (key, value) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const renderFilterSections = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-[#211B1B]/12">
        <h3 className="ld-type-meta text-[#682E3B]">Refine Archive</h3>
        {activeFilterCount > 0 ? (
          <button
            type="button"
            onClick={() => {
              onResetAll?.();
              setMobileOpen(false);
            }}
            className="ld-mono text-[11px] text-[#8E4322] hover:underline cursor-pointer min-h-[36px]"
          >
            Reset ({activeFilterCount})
          </button>
        ) : null}
      </div>

      {/* Availability */}
      <div className="space-y-2">
        <h4 className="ld-mono text-[11px] uppercase tracking-wider text-[#645B51]">
          Availability
        </h4>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: 'available', label: 'Available' },
            { id: 'all', label: 'Show All' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => updateFilter('availability', opt.id)}
              className={`min-h-[40px] px-2.5 rounded-[6px] text-xs font-medium border transition-colors cursor-pointer ${
                filters.availability === opt.id
                  ? 'bg-[#682E3B] border-[#682E3B] text-[#FFFCF6]'
                  : 'bg-[#FFFCF6] border-[#211B1B]/14 text-[#211B1B] hover:border-[#682E3B]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div className="space-y-2">
        <h4 className="ld-mono text-[11px] uppercase tracking-wider text-[#645B51]">
          Price (INR)
        </h4>
        <div className="space-y-1">
          {PRICE_RANGES.map((range) => (
            <button
              key={range.id}
              type="button"
              onClick={() => updateFilter('price', range.id)}
              className={`w-full min-h-[40px] px-3 rounded-[6px] text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                filters.price === range.id
                  ? 'bg-[#682E3B] text-[#FFFCF6]'
                  : 'text-[#211B1B] hover:bg-[#E9DCC5]/65'
              }`}
            >
              <span>{range.label}</span>
              {filters.price === range.id ? <Check className="w-3.5 h-3.5" /> : null}
            </button>
          ))}
        </div>
      </div>

      {/* Fabric */}
      <div className="space-y-2">
        <h4 className="ld-mono text-[11px] uppercase tracking-wider text-[#645B51]">
          Fabric &amp; Weave
        </h4>
        <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
          {['all', ...availableFabrics].map((fabric) => {
            const label = fabric === 'all' ? 'All Fabrics' : fabric;
            const active = filters.fabric === fabric;
            return (
              <button
                key={fabric}
                type="button"
                onClick={() => updateFilter('fabric', fabric)}
                className={`w-full min-h-[40px] px-3 rounded-[6px] text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#682E3B] text-[#FFFCF6]'
                    : 'text-[#211B1B] hover:bg-[#E9DCC5]/65'
                }`}
              >
                <span className="truncate">{label}</span>
                {active ? <Check className="w-3.5 h-3.5 shrink-0" /> : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Colour */}
      <div className="space-y-2">
        <h4 className="ld-mono text-[11px] uppercase tracking-wider text-[#645B51]">
          Colour Note
        </h4>
        <div className="space-y-1">
          {COLOUR_OPTIONS.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => updateFilter('colour', col.id)}
              className={`w-full min-h-[40px] px-3 rounded-[6px] text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                filters.colour === col.id
                  ? 'bg-[#682E3B] text-[#FFFCF6]'
                  : 'text-[#211B1B] hover:bg-[#E9DCC5]/65'
              }`}
            >
              <span>{col.label}</span>
              {filters.colour === col.id ? <Check className="w-3.5 h-3.5" /> : null}
            </button>
          ))}
        </div>
      </div>

      {/* Occasion */}
      <div className="space-y-2">
        <h4 className="ld-mono text-[11px] uppercase tracking-wider text-[#645B51]">
          Occasion
        </h4>
        <div className="space-y-1">
          {OCCASION_OPTIONS.map((occ) => (
            <button
              key={occ.id}
              type="button"
              onClick={() => updateFilter('occasion', occ.id)}
              className={`w-full min-h-[40px] px-3 rounded-[6px] text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                filters.occasion === occ.id
                  ? 'bg-[#682E3B] text-[#FFFCF6]'
                  : 'text-[#211B1B] hover:bg-[#E9DCC5]/65'
              }`}
            >
              <span>{occ.label}</span>
              {filters.occasion === occ.id ? <Check className="w-3.5 h-3.5" /> : null}
            </button>
          ))}
        </div>
      </div>

      {/* Style / Garment Silhouette */}
      <div className="space-y-2 pt-2 border-t border-[#211B1B]/10">
        <h4 className="ld-mono text-[11px] uppercase tracking-wider text-[#645B51]">
          Silhouette Style
        </h4>
        <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => {
              onSubCategoryChange('');
              setMobileOpen(false);
            }}
            className={`w-full min-h-[40px] px-3 rounded-[6px] text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
              !selectedSubCategory
                ? 'bg-[#682E3B] text-[#FFFCF6]'
                : 'text-[#211B1B] hover:bg-[#E9DCC5]/65'
            }`}
          >
            <span>All Silhouettes</span>
            {!selectedSubCategory ? <Check className="w-3.5 h-3.5" /> : null}
          </button>
          {SUB_CATEGORIES.map((sub) => {
            const active =
              selectedSubCategory?.toLowerCase() === sub.toLowerCase();
            return (
              <button
                key={sub}
                type="button"
                onClick={() => {
                  onSubCategoryChange(sub);
                  setMobileOpen(false);
                }}
                className={`w-full min-h-[40px] px-3 rounded-[6px] text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#682E3B] text-[#FFFCF6]'
                    : 'text-[#211B1B] hover:bg-[#E9DCC5]/65'
                }`}
              >
                <span>{sub}</span>
                {active ? <Check className="w-3.5 h-3.5" /> : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="lg:hidden w-full flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="ld-btn ld-btn--secondary text-xs"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filters</span>
          {activeFilterCount > 0 ? (
            <span className="ld-mono text-[10px] px-1.5 py-0.5 rounded-[4px] bg-[#682E3B] text-[#FFFCF6]">
              {activeFilterCount}
            </span>
          ) : null}
        </button>
      </div>

      <aside className="hidden lg:block w-72 shrink-0 sticky top-24">
        <div className="bg-[#FFFCF6] border border-[#211B1B]/14 rounded-[12px] p-5 shadow-[var(--shadow-fabric)]">
          {renderFilterSections()}
        </div>
      </aside>

      <AnimatePresence>
        {mobileOpen ? (
          <div className="fixed inset-0 z-[120] lg:hidden flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#211B1B]/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="relative w-full max-w-xs bg-[#FFFCF6] h-full p-5 overflow-y-auto z-10 border-l border-[#211B1B]/15"
            >
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#211B1B]/12">
                <span className="ld-display text-2xl text-[#682E3B]">Archive Filters</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close filters"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] text-[#211B1B] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {renderFilterSections()}
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
