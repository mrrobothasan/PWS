
import React from 'react';
import { Condition } from '../types';
import { GRID_CONTENT } from '../constants';

interface StimulusGridProps {
  type: 'objects' | 'words';
  condition: Condition;
}

const StimulusGrid: React.FC<StimulusGridProps> = ({ type, condition }) => {
  const isZwartWit = condition === 'zwartwit';
  const isGemanipuleerd = condition === 'gemanipuleerd';

  return (
    <div className="grid grid-cols-3 grid-rows-3 w-full max-w-xl aspect-square bg-white rounded-3xl shadow-2xl border-[10px] border-white ring-1 ring-slate-100 overflow-hidden divide-x divide-y divide-slate-200 border-collapse">
      {type === 'words' ? (
        GRID_CONTENT.words.map((item, i) => (
          <div key={i} className="flex items-center justify-center p-4 bg-white border-slate-200">
            <span 
              className="text-2xl md:text-4xl font-black transition-colors duration-500"
              style={{ 
                color: isZwartWit ? '#475569' : (isGemanipuleerd ? item.manipulatedColor : item.normalColor),
                filter: isZwartWit ? 'grayscale(100%)' : 'none'
              }}
            >
              {item.text}
            </span>
          </div>
        ))
      ) : (
        GRID_CONTENT.objects.map((item, i) => (
          <div key={i} className="flex items-center justify-center p-4 bg-white border-slate-200 text-6xl md:text-8xl">
            <span 
              style={{ 
                filter: isZwartWit 
                  ? 'grayscale(100%) opacity(0.7)' 
                  : (isGemanipuleerd ? `hue-rotate(${item.manipulatedHue}deg)` : 'none'),
                display: 'inline-block'
              }}
            >
              {item.emoji}
            </span>
          </div>
        ))
      )}
    </div>
  );
};

export default StimulusGrid;
