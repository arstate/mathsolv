import React from 'react';
import { ScanHistoryItem } from '../types';
import { ChevronRight, Clock, Calculator } from 'lucide-react';

interface HistoryCardProps {
  item: ScanHistoryItem;
  onClick: (item: ScanHistoryItem) => void;
}

export const HistoryCard: React.FC<HistoryCardProps> = ({ item, onClick }) => {
  const dateStr = new Date(item.timestamp).toLocaleString(undefined, {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  return (
    <div 
      onClick={() => onClick(item)}
      className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex gap-4 active:bg-gray-50 transition-colors cursor-pointer mb-3"
    >
      <div className="w-20 h-20 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
        <img src={item.imageUrl} alt="Scan" className="w-full h-full object-cover" />
      </div>
      
      <div className="flex-1 flex flex-col justify-between overflow-hidden">
        <div>
          <div className="flex justify-between items-start">
             <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full mb-1 inline-block">
              {item.solution.solutionType}
            </span>
             <span className="text-gray-400 text-xs flex items-center gap-1">
              <Clock size={10} /> {dateStr}
            </span>
          </div>
          <h3 className="font-semibold text-gray-800 truncate leading-tight">
            {item.solution.questionText}
          </h3>
        </div>
        
        <div className="flex items-end justify-between mt-2">
           <div className="flex items-center gap-1 text-gray-600 text-sm font-medium">
             <Calculator size={14} className="text-green-500"/>
             <span className="truncate max-w-[140px]">{item.solution.finalAnswer}</span>
           </div>
           <ChevronRight size={18} className="text-gray-300" />
        </div>
      </div>
    </div>
  );
};