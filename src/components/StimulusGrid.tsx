import React, { useMemo } from 'react';
import { Condition } from '../../types';
import colored from "../imgs/colored.jpeg";
import colored2 from '../imgs/colored-2.jpeg';
import black from '../imgs/black.jpeg';
import text from '../imgs/text.jpeg';
import textWrong from '../imgs/text-wrong.jpeg';
import textBlack from '../imgs/text-black.jpeg';

interface StimulusGridProps {
  type: 'objects' | 'words';
  condition: Condition;
}

const StimulusGrid: React.FC<StimulusGridProps> = ({ type, condition }) => {
  const imageSrc = useMemo(() => {
    if (type === 'objects') {
      if (condition === 'normaal') return colored;
      if (condition === 'gemanipuleerd') return colored2;
      return black; 
    } else { 
      if (condition === 'normaal') return text;
      if (condition === 'gemanipuleerd') return textWrong;
      return textBlack; 
    }
  }, [type, condition]);

  return (
    <div className="w-full max-w-xl aspect-square bg-white rounded-3xl shadow-2xl border-[10px] border-white ring-1 ring-slate-100 overflow-hidden">
      <img src={imageSrc} alt={`Stimulus grid for ${type} under ${condition} condition`} className="w-full h-full object-cover" />
    </div>
  );
};

export default StimulusGrid;
