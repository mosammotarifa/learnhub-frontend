
interface CourseSortProps {
  sortValue: string;
  onSortChange: (value: string) => void;
}

const CourseSort = ({ sortValue, onSortChange }: CourseSortProps) => {
  return (
    <select
      value={sortValue}
      onChange={(e) => onSortChange(e.target.value)}
      className="w-full max-w-xs rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
    >
      <option value="">Default Sorting</option>
      <option value="price_asc">Price: Low to High</option>
      <option value="price_desc">Price: High to Low</option>
    </select>
  );
};

export default CourseSort;
