import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../Form/Button';

/**
 * Pagination - Page number control component
 */
export const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  return (
    <div className="flex items-center justify-between pt-4 border-t border-slate-800">
      <Button
        variant="outline"
        size="sm"
        isDisabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        icon={ChevronLeft}
      >
        Previous
      </Button>

      <span className="text-xs font-mono text-slate-400">
        Page <span className="text-white font-bold">{currentPage}</span> of {totalPages}
      </span>

      <Button
        variant="outline"
        size="sm"
        isDisabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        icon={ChevronRight}
        iconPosition="right"
      >
        Next
      </Button>
    </div>
  );
};

export default Pagination;
