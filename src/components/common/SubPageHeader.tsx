import React from 'react';
import { ChevronsLeft } from 'lucide-react';

interface SubPageHeaderProps {
  title: string;
  onBack: () => void;
  rightSlot?: React.ReactNode;
}

export const SubPageHeader: React.FC<SubPageHeaderProps> = ({
  title,
  onBack,
  rightSlot,
}) => {
  return (
    <header className="sticky top-0 z-20 bg-[#FAFAF6]/95 backdrop-blur-md border-b border-[#E8EFE3] px-3 py-2.5 flex items-center justify-between gap-2 shrink-0">
      <button
        type="button"
        onClick={onBack}
        className="w-10 h-10 rounded-full hover:bg-[#E8EFE3]/80 flex items-center justify-center text-[#42483F] transition-colors cursor-pointer shrink-0"
        aria-label="返回上一页"
      >
        <ChevronsLeft className="w-5 h-5" strokeWidth={2} />
      </button>

      <h1 className="text-[17px] font-bold text-[#42483F] truncate text-center flex-1">
        {title}
      </h1>

      <div className="min-w-10 flex items-center justify-end shrink-0">
        {rightSlot}
      </div>
    </header>
  );
};
