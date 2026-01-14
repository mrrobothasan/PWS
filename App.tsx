
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { ParticipantData, Stage, Condition, STAGES } from './types';
import { TIMES, GROUND_TRUTH } from './constants';
import Timer from './components/Timer';
import StimulusGrid from './components/StimulusGrid';
import { audioService } from './services/audioService';

const App: React.FC = () => {
  const [stage, setStage] = useState<Stage>('SETUP');
  const [participant, setParticipant] = useState<ParticipantData>({ name: '', gender: '', age: '' });
  const [condition, setCondition] = useState<Condition | null>(null);
  const [phaseOrder, setPhaseOrder] = useState<('objects' | 'words')[]>([]);
  
  const [recall1, setRecall1] = useState('');
  const [recall2, setRecall2] = useState('');

  useEffect(() => {
    if (stage !== 'SETUP') {
      audioService.playTransition();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [stage]);

  const currentStageIndex = useMemo(() => {
    if (stage === 'SETUP') return 0;
    if (stage.startsWith('PHASE1')) return 1;
    if (stage.startsWith('PHASE2')) return 2;
    return 3;
  }, [stage]);

  const scoreData = useMemo(() => {
    if (stage !== 'FINISHED') return { score: 0, total: 0 };

    const calculateMatches = (text: string, list: string[]) => {
      const normalizedText = text.toLowerCase().replace(/[.,!?;:]/g, ' ');
      const wordsInInput = normalizedText.split(/\s+/);
      
      return list.filter(item => {
        const itemLower = item.toLowerCase();
        return wordsInInput.some(w => w.includes(itemLower) || itemLower.includes(w)) || normalizedText.includes(itemLower);
      }).length;
    };

    const matches1 = calculateMatches(recall1, GROUND_TRUTH[phaseOrder[0]]);
    const matches2 = calculateMatches(recall2, GROUND_TRUTH[phaseOrder[1]]);

    return {
      score: matches1 + matches2,
      total: GROUND_TRUTH.objects.length + GROUND_TRUTH.words.length
    };
  }, [stage, recall1, recall2, phaseOrder]);

  const startExperiment = () => {
    if (!participant.name || !participant.gender || !participant.age) {
      alert("Vul alstublieft alle gegevens in om te starten.");
      return;
    }

    const conditions: Condition[] = ['zwartwit', 'normaal', 'gemanipuleerd'];
    const chosenCondition = conditions[Math.floor(Math.random() * conditions.length)];
    setCondition(chosenCondition);
    
    const order: ('objects' | 'words')[] = Math.random() > 0.5 ? ['objects', 'words'] : ['words', 'objects'];
    setPhaseOrder(order);
    
    setStage('PHASE1_DISPLAY');
  };

  const handleFinishPhase1 = () => {
    setStage('PHASE2_DISPLAY');
  };

  const handleFinishPhase2 = useCallback(() => {
    if (!condition || !participant.name) return;
    
    setStage('FINISHED');

    // Calculate individual phase scores
    const calculateMatches = (text: string, list: string[]) => {
      const normalizedText = text.toLowerCase().replace(/[.,!?;:]/g, ' ');
      const wordsInInput = normalizedText.split(/\s+/);
      
      return list.filter(item => {
        const itemLower = item.toLowerCase();
        return wordsInInput.some(w => w.includes(itemLower) || itemLower.includes(w)) || normalizedText.includes(itemLower);
      }).length;
    };

    const score1 = calculateMatches(recall1, GROUND_TRUTH[phaseOrder[0]]);
    const score2 = calculateMatches(recall2, GROUND_TRUTH[phaseOrder[1]]);
    const total1 = GROUND_TRUTH[phaseOrder[0]].length;
    const total2 = GROUND_TRUTH[phaseOrder[1]].length;

    // Send data to server to save in project folder (automatic, no download pop-up)
    const serverData = {
      datum: new Date().toLocaleString('nl-NL'),
      naam: participant.name,
      leeftijd: participant.age,
      geslacht: participant.gender,
      conditie: condition,
      volgorde: phaseOrder.join(' -> '),
      fase1Type: phaseOrder[0].toUpperCase(),
      fase1Score: score1,
      fase1Totaal: total1,
      fase1Percentage: ((score1 / total1) * 100).toFixed(1) + '%',
      fase2Type: phaseOrder[1].toUpperCase(),
      fase2Score: score2,
      fase2Totaal: total2,
      fase2Percentage: ((score2 / total2) * 100).toFixed(1) + '%',
      totaalScore: scoreData.score,
      totaalItems: scoreData.total,
      totaalPercentage: ((scoreData.score / scoreData.total) * 100).toFixed(1) + '%',
      antwoordenFase1: recall1 || '[Geen invoer]',
      antwoordenFase2: recall2 || '[Geen invoer]'
    };

    // Send to server (non-blocking)
    fetch('http://localhost:3001/api/save-result', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(serverData)
    }).catch(err => {
      console.error('Fout bij opslaan op server:', err);
      // Silently fail - user still gets their download
    });
  }, [condition, participant, recall1, recall2, phaseOrder, scoreData]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8 bg-slate-50 font-sans selection:bg-indigo-100">
      <div className="w-full max-w-3xl bg-white rounded-[2.5rem] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.1)] p-8 md:p-14 border border-slate-100 relative overflow-hidden">
        
        {/* Progress System */}
        <div className="flex justify-between items-center mb-16 max-w-md mx-auto relative">
          <div className="absolute top-5 left-0 w-full h-1 bg-slate-100 -z-0 rounded-full" />
          <div 
            className="absolute top-5 left-0 h-1 bg-indigo-600 transition-all duration-700 ease-out z-0 rounded-full" 
            style={{ width: `${(currentStageIndex / (STAGES.length - 1)) * 100}%` }}
          />
          
          {STAGES.map((s, idx) => (
            <div key={s.id} className="flex flex-col items-center relative z-10">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-black transition-all duration-700 ${
                idx <= currentStageIndex ? 'bg-indigo-600 text-white shadow-xl scale-110' : 'bg-white border-2 border-slate-100 text-slate-300'
              }`}>
                {idx + 1}
              </div>
              <span className={`absolute top-12 whitespace-nowrap text-[9px] font-black uppercase tracking-tighter ${
                idx <= currentStageIndex ? 'text-indigo-600' : 'text-slate-300'
              }`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>

        {/* SETUP */}
        {stage === 'SETUP' && (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700 max-w-md mx-auto">
            <div className="text-center space-y-3">
              <div className="inline-block px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest mb-2">Onderzoek</div>
              <h1 className="text-5xl font-black text-slate-900 tracking-tight leading-none">Geheugentest</h1>
              <p className="text-slate-500 font-medium">Test uw visuele herinnering in twee korte fasen.</p>
            </div>

            <div className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Naam</label>
                <input
                  type="text"
                  className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-indigo-500 focus:bg-white focus:shadow-lg outline-none transition-all font-bold text-slate-700"
                  value={participant.name}
                  onChange={(e) => setParticipant({ ...participant, name: e.target.value })}
                  placeholder="Uw naam"
                />
              </div>
              <div className="grid grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Geslacht</label>
                  <select
                    className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-indigo-500 focus:bg-white focus:shadow-lg outline-none transition-all font-bold text-slate-700 appearance-none"
                    value={participant.gender}
                    onChange={(e) => setParticipant({ ...participant, gender: e.target.value })}
                  >
                    <option value="">Kies...</option>
                    <option value="vrouw">Vrouw</option>
                    <option value="man">Man</option>
                    <option value="anders">Anders</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Leeftijd</label>
                  <input
                    type="number"
                    className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-indigo-500 focus:bg-white focus:shadow-lg outline-none transition-all font-bold text-slate-700"
                    value={participant.age}
                    onChange={(e) => setParticipant({ ...participant, age: e.target.value })}
                    placeholder="Leeftijd"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={startExperiment}
              className="w-full bg-slate-900 hover:bg-black text-white font-black py-6 rounded-3xl shadow-2xl transition-all active:scale-[0.97] flex items-center justify-center gap-4 group"
            >
              START TEST
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </button>
          </div>
        )}

        {/* PHASE 1: DISPLAY */}
        {stage === 'PHASE1_DISPLAY' && (
          <div className="flex flex-col items-center gap-10 animate-in fade-in duration-1000">
            <Timer 
              initialSeconds={TIMES.IMAGE} 
              redAt={3}
              onComplete={() => setStage('PHASE1_BLANK')} 
              label={`Onthoud deze ${phaseOrder[0] === 'objects' ? 'objecten' : 'woorden'}`} 
            />
            {condition && <StimulusGrid type={phaseOrder[0]} condition={condition} />}
          </div>
        )}

        {/* PHASE 1: BLANK */}
        {stage === 'PHASE1_BLANK' && (
          <div className="flex flex-col items-center justify-center py-24 animate-in fade-in duration-500">
            <Timer 
              initialSeconds={TIMES.BLANK} 
              redAt={3}
              onComplete={() => setStage('PHASE1_RECALL')} 
              label="Houd de informatie vast..." 
              color="amber" 
            />
          </div>
        )}

        {/* PHASE 1: RECALL */}
        {stage === 'PHASE1_RECALL' && (
          <div className="space-y-8 animate-in slide-in-from-bottom-12 duration-700">
            <Timer 
              initialSeconds={TIMES.RECALL} 
              redAt={10}
              onComplete={handleFinishPhase1} 
              label="Noteer alle herinneringen" 
              color="emerald" 
            />
            <textarea
              className="w-full h-64 p-10 bg-slate-50 border-4 border-slate-100 rounded-[2.5rem] focus:ring-8 focus:ring-indigo-50 focus:bg-white focus:border-indigo-500 outline-none transition-all text-2xl font-medium text-slate-700 leading-relaxed shadow-inner placeholder:text-slate-300"
              placeholder="Typ hier de items die u zag..."
              value={recall1}
              onChange={(e) => setRecall1(e.target.value)}
              autoFocus
            />
            <button onClick={handleFinishPhase1} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-6 rounded-3xl shadow-xl transition-all active:scale-[0.98]">
              VOLGENDE FASE
            </button>
          </div>
        )}

        {/* PHASE 2: DISPLAY */}
        {stage === 'PHASE2_DISPLAY' && (
          <div className="flex flex-col items-center gap-10 animate-in fade-in duration-1000">
            <Timer 
              initialSeconds={TIMES.IMAGE} 
              redAt={3}
              onComplete={() => setStage('PHASE2_BLANK')} 
              label={`Onthoud deze ${phaseOrder[1] === 'objects' ? 'objecten' : 'woorden'}`} 
              color="purple" 
            />
            {condition && <StimulusGrid type={phaseOrder[1]} condition={condition} />}
          </div>
        )}

        {/* PHASE 2: BLANK */}
        {stage === 'PHASE2_BLANK' && (
          <div className="flex flex-col items-center justify-center py-24 animate-in fade-in duration-500">
            <Timer 
              initialSeconds={TIMES.BLANK} 
              redAt={3}
              onComplete={() => setStage('PHASE2_RECALL')} 
              label="Blijf gefocust..." 
              color="amber" 
            />
          </div>
        )}

        {/* PHASE 2: RECALL */}
        {stage === 'PHASE2_RECALL' && (
          <div className="space-y-8 animate-in slide-in-from-bottom-12 duration-700">
            <Timer 
              initialSeconds={TIMES.RECALL} 
              redAt={10}
              onComplete={handleFinishPhase2} 
              label="Noteer de laatste items" 
              color="emerald" 
            />
            <textarea
              className="w-full h-64 p-10 bg-slate-50 border-4 border-slate-100 rounded-[2.5rem] focus:ring-8 focus:ring-indigo-50 focus:bg-white focus:border-indigo-500 outline-none transition-all text-2xl font-medium text-slate-700 leading-relaxed shadow-inner placeholder:text-slate-300"
              placeholder="Typ hier de items uit de tweede grid..."
              value={recall2}
              onChange={(e) => setRecall2(e.target.value)}
              autoFocus
            />
            <button onClick={handleFinishPhase2} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-6 rounded-3xl shadow-xl transition-all active:scale-[0.98]">
              TEST VOLTOOIEN
            </button>
          </div>
        )}

        {/* FINISHED */}
        {stage === 'FINISHED' && (
          <div className="text-center space-y-12 animate-in fade-in duration-1000">
            <div className="space-y-4">
              <h2 className="text-5xl font-black text-slate-900 tracking-tight">Bedankt voor je deelname! 😊</h2>
              <div className="mt-8 p-10 bg-indigo-50 rounded-[3rem] border-2 border-indigo-100">
                <p className="text-slate-600 text-lg font-medium mb-2 uppercase tracking-widest text-[10px] font-black">Uw Resultaat</p>
                <p className="text-4xl text-slate-900 font-medium">
                  Je hebt <span className="text-indigo-600 font-black">{scoreData.score}</span> van de <span className="text-slate-900 font-black">{scoreData.total}</span> goed.
                </p>
              </div>
            </div>

            <div className="pt-6 flex flex-col items-center gap-6">
              <button 
                onClick={() => window.location.reload()} 
                className="text-indigo-600 font-black hover:text-indigo-800 transition-all flex items-center gap-3 group text-sm"
              >
                <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                   <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                </div>
                OPNIEUW BEGINNEN
              </button>
            </div>
          </div>
        )}
      </div>
      
      <div className="mt-10 flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.5em] text-slate-300">
        <span>Memory Research Lab</span>
        <div className="w-1.5 h-1.5 rounded-full bg-slate-200" />
        <span>V4.0 Native Render Build</span>
      </div>
    </div>
  );
};

export default App;
