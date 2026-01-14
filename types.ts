
export type Condition = 'zwartwit' | 'normaal' | 'gemanipuleerd';

export type Stage = 
  | 'SETUP' 
  | 'PHASE1_DISPLAY' | 'PHASE1_BLANK' | 'PHASE1_RECALL'
  | 'PHASE2_DISPLAY' | 'PHASE2_BLANK' | 'PHASE2_RECALL'
  | 'FINISHED';

export interface ParticipantData {
  name: string;
  gender: string;
  age: string;
}

export const STAGES: { id: Stage; label: string }[] = [
  { id: 'SETUP', label: 'Intro' },
  { id: 'PHASE1_DISPLAY', label: 'Fase 1' },
  { id: 'PHASE2_DISPLAY', label: 'Fase 2' },
  { id: 'FINISHED', label: 'Resultaat' }
];
