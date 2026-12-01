"use client";

import { Search } from "lucide-react";

interface CourseSearchProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
}

const CourseSearch = ({ searchValue, onSearchChange }: CourseSearchProps) => {
  return (
    <div className="relative w-full max-w-md">
      <Search
        size={20}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
      />

      <input
        type="text"
        value={searchValue}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search courses..."
        className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
    </div>
  );
};

export default CourseSearch;
