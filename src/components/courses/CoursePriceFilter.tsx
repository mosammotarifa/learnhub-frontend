
interface CoursePriceFilterProps {
  minPrice: string;
  maxPrice: string;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
}

const CoursePriceFilter = ({
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
}: CoursePriceFilterProps) => {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <input
        type="number"
        min="0"
        value={minPrice}
        onChange={(e) => onMinPriceChange(e.target.value)}
        placeholder="Min price"
        className="w-32 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
      />

      <span className="text-sm text-slate-400">to</span>

      <input
        type="number"
        min="0"
        value={maxPrice}
        onChange={(e) => onMaxPriceChange(e.target.value)}
        placeholder="Max price"
        className="w-32 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
    </div>
  );
};

export default CoursePriceFilter;
