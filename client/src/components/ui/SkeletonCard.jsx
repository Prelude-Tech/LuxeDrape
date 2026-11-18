/**
 * LuxeDrape Tactile Skeleton Card (Part 5)
 * Uses Antique Ivory satin shimmer rather than generic neutral gray.
 */
export default function SkeletonCard() {
  return (
    <div className="ld-tactile-card overflow-hidden">
      <div className="aspect-[3/4] ld-silk-skeleton" />
      <div className="p-4 space-y-3 bg-[#FFFCF6]">
        <div className="h-3 ld-silk-skeleton rounded-[4px] w-1/3" />
        <div className="h-4 ld-silk-skeleton rounded-[4px] w-3/4" />
        <div className="h-3 ld-silk-skeleton rounded-[4px] w-1/2" />
        <div className="flex gap-1.5 pt-1">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-5 w-8 ld-silk-skeleton rounded-[4px]" />
          ))}
        </div>
        <div className="flex justify-between items-center pt-2 border-t border-[#211B1B]/10">
          <div className="h-5 ld-silk-skeleton rounded-[4px] w-20" />
          <div className="h-4 ld-silk-skeleton rounded-[4px] w-12" />
        </div>
      </div>
    </div>
  );
}
