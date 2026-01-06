import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Users, Factory, Trophy, Activity, CheckCircle2, Circle, 
  Menu, X, Hammer, Database, Settings, ChevronRight, PlayCircle, Plus, Minus, ArrowRight, Wallet,
  User, UserCheck, BookOpen, Lock, AlertCircle, ExternalLink, Search, Filter, Home, Library, GraduationCap,
  Briefcase, TrendingUp, Target, Award, Cog, Wrench, Star, Cpu, Map as MapIcon, Zap, Info, Banknote, Network, Calculator
} from 'lucide-react';
import { 
  WorkerType, AppState, Capability, CapabilityCategory, TrackType, TeamProfile, CapabilitySelection, WorkerLevel, WorkerSlotDefinition, ExcellenceCertificate, TrackLevel, Objective, NetIncomeSnapshot
} from './types';
import { OBJECTIVES, CAPABILITIES, CERTIFICATES, TRACKS, TEAM_COLORS } from './data';

// --- UTILS & HOOKS ---

const getWorkerLevel = (type: WorkerType): number => {
  switch(type) {
    case 'W1_TECHNICAL': return 1;
    case 'W2_GRADUATED': return 2;
    case 'W3_EXPERT': return 3;
    default: return 0;
  }
};

const getWorkerShortLabel = (type: WorkerType) => {
  switch(type) {
    case 'W1_TECHNICAL': return 'W1';
    case 'W2_GRADUATED': return 'W2';
    case 'W3_EXPERT': return 'W3';
    default: return '?';
  }
};

const getWorkerColor = (type: WorkerType) => {
    switch(type) {
        case 'W1_TECHNICAL': return '#CD7F32'; // Bronze
        case 'W2_GRADUATED': return '#C0C0C0'; // Silver
        case 'W3_EXPERT': return '#FFD700'; // Gold
        default: return '#94a3b8';
    }
};

// Helper to generate starting state logic
const getStartingCapabilitiesState = (): Record<string, CapabilitySelection> => {
  const startingCaps: Record<string, CapabilitySelection> = {};
  CAPABILITIES.filter(c => c.isStartingCapability).forEach(c => {
    const slots: Record<number, WorkerType> = {};
    
    // REQUIREMENT: Production Cell must come with TWO WORKER W1 already assigned.
    if (c.id === 'CAP_START_CELL') {
       slots[0] = 'W1_TECHNICAL';
       slots[1] = 'W1_TECHNICAL';
    } else if (c.workerSlots && c.workerSlots.length > 0) {
       // Explicitly exclude HR from auto-assign logic per request
       if (c.id !== 'DEP_HR_START') {
           // Auto-assign W1 to first slot if available for other starting capabilities/departments
           slots[0] = 'W1_TECHNICAL';
       }
    }
    startingCaps[c.id] = { bought: true, assignedSlots: slots };
  });
  return startingCaps;
};

// Calculate initial workforce provided by the starting state
const getInitialWorkforce = () => {
  const caps = getStartingCapabilitiesState();
  const counts: Record<WorkerType, number> = { 'W1_TECHNICAL': 0, 'W2_GRADUATED': 0, 'W3_EXPERT': 0 };
  Object.values(caps).forEach(c => {
    Object.values(c.assignedSlots).forEach(w => {
      if (w) counts[w as WorkerType]++;
    });
  });
  return counts;
};

const INITIAL_STATE: AppState = {
  team: { name: '', color: '#3b82f6' },
  objectives: {},
  capabilities: {}, 
  certificates: {},
  tracks: { TECHNOLOGY: 0, PEOPLE: 0, OPERATIONS: 0 },
  hiredWorkers: { 'W1_TECHNICAL': 0, 'W2_GRADUATED': 0, 'W3_EXPERT': 0 },
  netIncome: {
    1: { capacityBonus: 0, revenueBonus: 0, maintenanceBonus: 0, received: false },
    2: { capacityBonus: 0, revenueBonus: 0, maintenanceBonus: 0, received: false },
    3: { capacityBonus: 0, revenueBonus: 0, maintenanceBonus: 0, received: false }
  },
  endGameMoney: 0,
  hasSeenWelcome: false,
};

// Helper: Check if a specific capability is "working"
const isCapabilityWorking = (capId: string, state: AppState): boolean => {
  const selection = state.capabilities[capId];
  if (!selection?.bought) return false;
  
  const cap = CAPABILITIES.find(c => c.id === capId);
  if (!cap) return false;

  if (!cap.workerSlots || cap.workerSlots.length === 0) return true;

  // REQUIREMENT: Department should be marked as "working" if at least one worker is assigned.
  if (cap.category === 'DEPARTMENT') {
     return cap.workerSlots.some((slot, idx) => {
        const assigned = selection.assignedSlots?.[idx];
        return assigned && getWorkerLevel(assigned) >= slot.minLevel;
     });
  } 
  
  // Standard: All slots must be filled
  return cap.workerSlots.every((slot, idx) => {
    const assigned = selection.assignedSlots?.[idx];
    return assigned && getWorkerLevel(assigned) >= slot.minLevel;
  });
};

const calculateFactoryStats = (state: AppState) => {
    let vp = 0;
    let mnt = 0;
    let cp = 0;
    
    // Workforce Calculation
    const workersAssigned = { 'W1_TECHNICAL': 0, 'W2_GRADUATED': 0, 'W3_EXPERT': 0 };
    // Start with base workforce from starting config
    const workforceAvailable = getInitialWorkforce();
    
    // Add hired workers
    if (state.hiredWorkers) {
        Object.entries(state.hiredWorkers).forEach(([type, count]) => {
            workforceAvailable[type as WorkerType] += (Number(count) || 0);
        });
    }

    // Iterate capabilities
    Object.keys(state.capabilities).forEach(id => {
      const sel = state.capabilities[id];
      if (!sel.bought) return;
      const cap = CAPABILITIES.find(c => c.id === id);
      if (!cap) return;

      mnt += cap.maintenanceCost;

      // Count Assigned Workers
      if (sel.assignedSlots) {
         Object.values(sel.assignedSlots).forEach(type => {
            if (type && type in workersAssigned) {
                workersAssigned[type as WorkerType]++;
            }
         });
      }

      const isWorking = isCapabilityWorking(id, state);
      if (isWorking) {
        cp += cap.productionCapacity;
        vp += cap.victoryPoints;
      }
    });

    Object.keys(state.certificates).forEach(id => {
      const cert = CERTIFICATES.find(c => c.id === id);
      if (cert) {
        vp += cert.victoryPoints;
        if (cert.maintenanceCost) mnt += cert.maintenanceCost;
      }
    });

    // Objective VP Calculation
    Object.keys(state.objectives).forEach(objId => {
       if (state.objectives[objId]?.pursuing) {
          const obj = OBJECTIVES.find(o => o.id === objId);
          if (obj) {
             if (obj.requiredCertificatesMain) {
                const mainMet = obj.requiredCertificatesMain.every(cId => state.certificates[cId]?.bought);
                if (mainMet && obj.victoryPointsMain) vp += obj.victoryPointsMain;
             }
             if (obj.requiredCertificatesSecondary) {
                const secMet = obj.requiredCertificatesSecondary.every(cId => state.certificates[cId]?.bought);
                if (secMet && obj.victoryPointsSecondary) vp += obj.victoryPointsSecondary;
             }
          }
       }
    });

    // Calculate Track Bonuses (Cumulative up to current level)
    (Object.keys(state.tracks) as TrackType[]).forEach(t => {
       const currentLevel = state.tracks[t];
       const levels = TRACKS[t];
       levels.forEach(lvl => {
          if (lvl.level <= currentLevel) {
             if (lvl.victoryPointsBonus) vp += lvl.victoryPointsBonus;
             if (lvl.maintenanceDiscount) mnt -= lvl.maintenanceDiscount;
             if (lvl.productionCapacityBonus) cp += lvl.productionCapacityBonus;
             
             // Cumulative Worker Supply Changes
             if (lvl.workerChange) {
                if (lvl.workerChange.add) {
                   Object.entries(lvl.workerChange.add).forEach(([type, count]) => {
                      workforceAvailable[type as WorkerType] += (Number(count) || 0);
                   });
                }
                if (lvl.workerChange.remove) {
                   Object.entries(lvl.workerChange.remove).forEach(([type, count]) => {
                      workforceAvailable[type as WorkerType] = Math.max(0, workforceAvailable[type as WorkerType] - (Number(count) || 0));
                   });
                }
             }
          }
       });
    });
    
    // Safety check for negative maintenance
    if (mnt < 0) mnt = 0;
    
    return { vp, mnt, cp, workersAssigned, workforceAvailable };
};

const checkRequirements = (item: Capability | ExcellenceCertificate, state: AppState): { met: boolean; reason?: string } => {
  if (item.requiresCapabilities) {
    for (const reqId of item.requiresCapabilities) {
      const reqCap = CAPABILITIES.find(c => c.id === reqId);
      if (!reqCap) continue;
      
      const selection = state.capabilities[reqId];
      if (!selection?.bought) {
        return { met: false, reason: `Requires ${reqCap.name} (Not bought)` };
      }
    }
  }

  if (item.requiresTrackLevels) {
    for (const [track, level] of Object.entries(item.requiresTrackLevels)) {
      const currentLevel = state.tracks[track as TrackType] || 0;
      if (currentLevel < level) {
        return { met: false, reason: `Requires ${track} Level ${level}` };
      }
    }
  }

  return { met: true };
};

function useGameState() {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('i40bg_app_state_v1');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure capabilities is at least populated with starting ones if empty (migration fix)
        let mergedCapabilities = { ...parsed.capabilities };
        const starting = getStartingCapabilitiesState();
        if (Object.keys(mergedCapabilities).length === 0) {
           mergedCapabilities = starting;
        } else {
           // Ensure all starting caps are present even if deleted by mistake in previous versions
           Object.keys(starting).forEach(k => {
              if (!mergedCapabilities[k]) {
                 mergedCapabilities[k] = starting[k];
              }
           });
        }
        
        // Ensure HR Dept is present (migration fix for new HR dept)
        if (!mergedCapabilities['DEP_HR_START']) {
           const hr = CAPABILITIES.find(c => c.id === 'DEP_HR_START');
           if (hr) {
             const slots: Record<number, WorkerType> = {};
             slots[0] = 'W1_TECHNICAL';
             mergedCapabilities[hr.id] = { bought: true, assignedSlots: slots };
           }
        }

        // Ensure hiredWorkers exists (migration fix)
        const hired = parsed.hiredWorkers || { 'W1_TECHNICAL': 0, 'W2_GRADUATED': 0, 'W3_EXPERT': 0 };
        
        // Ensure netIncome exists (migration fix)
        const netIncome = parsed.netIncome || {
            1: { capacityBonus: 0, revenueBonus: 0, maintenanceBonus: 0, received: false },
            2: { capacityBonus: 0, revenueBonus: 0, maintenanceBonus: 0, received: false },
            3: { capacityBonus: 0, revenueBonus: 0, maintenanceBonus: 0, received: false }
        };

        setState(prev => ({
           ...prev,
           ...parsed,
           capabilities: mergedCapabilities,
           hiredWorkers: hired,
           netIncome: netIncome,
           endGameMoney: parsed.endGameMoney || 0
        }));
      } catch (e) {
        console.error("Failed to load state", e);
        setState(prev => ({ ...prev, capabilities: getStartingCapabilitiesState() }));
      }
    } else {
      // Initialize starting capabilities if no save found
      setState(prev => ({ ...prev, capabilities: getStartingCapabilitiesState() }));
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem('i40bg_app_state_v1', JSON.stringify(state));
    }
  }, [state, loaded]);

  return { state, setState, loaded };
}

const formatMoney = (val: number) => `$${val}`;

const WORKER_TYPES: WorkerType[] = ['W1_TECHNICAL', 'W2_GRADUATED', 'W3_EXPERT'];

// --- COMPONENTS ---

const Tooltip = ({ text }: { text: string }) => (
  <div className="group relative inline-block ml-1">
    <Info size={14} className="text-slate-400 cursor-help" />
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-800 text-white text-xs p-2 rounded shadow-lg z-50 w-48 text-center">
      {text}
      <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800" />
    </div>
  </div>
);

// Interactive Worker Slot (for Capability Cards)
const WorkerSlotIcon = ({ 
  slotDef, 
  assignedType, 
  onClick 
}: { 
  slotDef: WorkerSlotDefinition, 
  assignedType: WorkerType | null,
  onClick?: () => void 
}) => {
  
  // Visual Styles
  const getSlotBackground = (minLevel: WorkerLevel) => {
    if (minLevel === 1) return 'bg-gradient-to-br from-[#CD7F32] via-[#E6AC80] to-[#CD7F32]'; 
    if (minLevel === 2) return 'bg-gradient-to-br from-[#C0C0C0] via-[#E8E8E8] to-[#C0C0C0]'; 
    if (minLevel === 3) return 'bg-gradient-to-br from-[#FFD700] via-[#FCE979] to-[#FFD700]'; 
    return 'bg-slate-200';
  };

  const getWorkerStyle = (type: WorkerType) => {
    switch(type) {
      case 'W1_TECHNICAL': return 'bg-[#CD7F32] text-white border-2 border-white shadow-sm';
      case 'W2_GRADUATED': return 'bg-[#A9A9A9] text-white border-2 border-white shadow-sm';
      case 'W3_EXPERT': return 'bg-[#D4AF37] text-white border-2 border-white shadow-sm';
    }
  };

  return (
    <button 
      onClick={onClick}
      className={`relative w-8 h-8 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-inner ${getSlotBackground(slotDef.minLevel)}`}
      title={assignedType ? `Assigned: ${assignedType}` : `Requires Level ${slotDef.minLevel}+`}
    >
      {assignedType ? (
        <div className={`w-full h-full rounded-full flex items-center justify-center text-[10px] font-bold ${getWorkerStyle(assignedType)}`}>
          {getWorkerShortLabel(assignedType)}
        </div>
      ) : (
        <div className="w-6 h-6 rounded-full bg-black/10 flex items-center justify-center">
          <User size={14} className="text-black/40" />
        </div>
      )}
      {!assignedType && (
        <div className="absolute -bottom-1 -right-1 bg-white text-[8px] font-bold text-slate-600 px-1 rounded-full shadow border border-slate-200">
          {slotDef.minLevel}+
        </div>
      )}
    </button>
  );
};

// Static Worker Indicator (for My Factory view - Dept cards)
const StaticWorkerIndicator = ({ 
  assignedType,
  minLevel
}: { 
  assignedType: WorkerType | null,
  minLevel: WorkerLevel
}) => {
    const color = assignedType ? getWorkerColor(assignedType) : '#e2e8f0';
    
    return (
        <div 
            className="w-4 h-4 rounded-full flex items-center justify-center border border-slate-200 shadow-sm"
            style={{ backgroundColor: assignedType ? color : '#f8fafc' }}
            title={assignedType || `Empty (Min Level ${minLevel})`}
        >
            {!assignedType && (
                <div className="w-1.5 h-0.5 bg-slate-300 rounded-full" />
            )}
        </div>
    );
};

const RequirementBadge = ({ met, text, color }: { met: boolean; text: string; color?: string }) => {
  return (
    <div 
      className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium`}
      style={{ backgroundColor: color ? `${color}20` : undefined, color: color || undefined,
               ...(!color ? { backgroundColor: met ? '#dcfce7' : '#fee2e2', color: met ? '#15803d' : '#b91c1c' } : {})
            }}
    >
      {met ? <CheckCircle2 size={12} /> : <Circle size={12} />}
      <span>{text}</span>
    </div>
  );
};

// --- VIEWS ---

const WelcomeScreen = ({ onStart }: { onStart: (p: TeamProfile) => void }) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState(TEAM_COLORS[1].value);

  return (
    <div className="min-h-screen bg-teal-900 flex flex-col items-center justify-center p-6 text-white relative">
      <div className="max-w-md w-full space-y-8 relative z-10">
        <div className="text-center space-y-2">
          {/* Logo */}
          <div className="mb-6 flex justify-center">
             <img src="/logo.png" alt="I4.0 Board Game" className="w-64 h-auto object-contain" onError={(e) => {
                 e.currentTarget.style.display = 'none';
             }}/>
          </div>
          
          <h1 className="text-4xl font-bold tracking-tight text-white">Industry 4.0</h1>
          <p className="text-teal-200">Board Game Companion App</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-xl space-y-6 border border-slate-200">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Team Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition"
              placeholder="Enter your team name..."
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Team Color</label>
            <div className="flex gap-3 justify-center">
              {TEAM_COLORS.map((c) => (
                <button
                  key={c.name}
                  onClick={() => setColor(c.value)}
                  className={`w-10 h-10 rounded-full border-2 transition ${color === c.value ? 'border-slate-400 scale-110' : 'border-transparent opacity-70 hover:opacity-100'}`}
                  style={{ backgroundColor: c.value }}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          <button
            onClick={() => name && onStart({ name, color })}
            disabled={!name}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2"
          >
            Start Session <ArrowRight size={18} />
          </button>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="absolute bottom-4 left-0 right-0 text-center text-teal-200/60 text-xs z-0 space-y-1">
        <p>
          Designed by Esdras Paravizo
        </p>
        <p>
          <a href="https://bitly.com/bgi40_en" target="_blank" rel="noopener noreferrer" className="hover:text-white transition underline">
            About the Project
          </a>
        </p>
      </footer>
    </div>
  );
};

const HomeView = ({ onNavigate, state }: { onNavigate: (v: any) => void, state: AppState }) => {
   return (
      <div className="max-w-4xl mx-auto py-10">
         <div className="mb-10 text-center">
            <h1 className="text-4xl font-bold text-slate-800 mb-2">Welcome, <span style={{color: state.team.color}}>{state.team.name}</span>!</h1>
            <p className="text-slate-500">Manage your factory operations and strategy from this dashboard.</p>
         </div>

         <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            <button onClick={() => onNavigate('FACTORY')} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-blue-500 hover:shadow-md transition text-left group">
               <div className="w-12 h-12 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 mb-4 group-hover:scale-110 transition">
                  <Factory size={24} />
               </div>
               <h3 className="font-bold text-lg text-slate-800">My Factory</h3>
               <p className="text-sm text-slate-500 mt-1">View board status</p>
            </button>

            <button onClick={() => onNavigate('WORKERS')} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-blue-500 hover:shadow-md transition text-left group">
               <div className="w-12 h-12 rounded-lg bg-slate-50 flex items-center justify-center text-slate-600 mb-4 group-hover:scale-110 transition">
                  <Briefcase size={24} />
               </div>
               <h3 className="font-bold text-lg text-slate-800">Workers</h3>
               <p className="text-sm text-slate-500 mt-1">Manage workforce</p>
            </button>

            <button onClick={() => onNavigate('NET_INCOME')} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-green-500 hover:shadow-md transition text-left group">
               <div className="w-12 h-12 rounded-lg bg-green-50 flex items-center justify-center text-green-600 mb-4 group-hover:scale-110 transition">
                  <Banknote size={24} />
               </div>
               <h3 className="font-bold text-lg text-slate-800">Net Income</h3>
               <p className="text-sm text-slate-500 mt-1">Calculate Revenue & Profit</p>
            </button>

            <button onClick={() => onNavigate('VICTORY')} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-yellow-500 hover:shadow-md transition text-left group">
               <div className="w-12 h-12 rounded-lg bg-yellow-50 flex items-center justify-center text-yellow-600 mb-4 group-hover:scale-110 transition">
                  <Star size={24} />
               </div>
               <h3 className="font-bold text-lg text-slate-800">Victory Points</h3>
               <p className="text-sm text-slate-500 mt-1">Calculate final score</p>
            </button>

            <button onClick={() => onNavigate('OBJ')} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-blue-500 hover:shadow-md transition text-left group">
               <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 mb-4 group-hover:scale-110 transition">
                  <Target size={24} />
               </div>
               <h3 className="font-bold text-lg text-slate-800">Objectives</h3>
               <p className="text-sm text-slate-500 mt-1">Set strategic goals</p>
            </button>

            <button onClick={() => onNavigate('CAP')} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-blue-500 hover:shadow-md transition text-left group">
               <div className="w-12 h-12 rounded-lg bg-green-50 flex items-center justify-center text-green-600 mb-4 group-hover:scale-110 transition">
                  <Hammer size={24} />
               </div>
               <h3 className="font-bold text-lg text-slate-800">Capabilities</h3>
               <p className="text-sm text-slate-500 mt-1">Buy machinery & tech</p>
            </button>

            <button onClick={() => onNavigate('TRACK')} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-blue-500 hover:shadow-md transition text-left group">
               <div className="w-12 h-12 rounded-lg bg-red-50 flex items-center justify-center text-red-600 mb-4 group-hover:scale-110 transition">
                  <TrendingUp size={24} />
               </div>
               <h3 className="font-bold text-lg text-slate-800">Competencies</h3>
               <p className="text-sm text-slate-500 mt-1">Tech, People, Ops</p>
            </button>

            <button onClick={() => onNavigate('CERT')} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-[#0773B4] hover:shadow-md transition text-left group">
               <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition" style={{ backgroundColor: '#DCEAF7', color: '#0773B4' }}>
                  <Award size={24} />
               </div>
               <h3 className="font-bold text-lg text-slate-800">Certificates</h3>
               <p className="text-sm text-slate-500 mt-1">Achieve excellence</p>
            </button>

            <button onClick={() => onNavigate('TECH')} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-indigo-500 hover:shadow-md transition text-left group">
               <div className="w-12 h-12 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 mb-4 group-hover:scale-110 transition">
                  <Network size={24} />
               </div>
               <h3 className="font-bold text-lg text-slate-800">Tech Tree</h3>
               <p className="text-sm text-slate-500 mt-1">Dependencies graph</p>
            </button>
         </div>
      </div>
   )
}

const NetIncomeView = ({ state, setState }: { state: AppState, setState: React.Dispatch<React.SetStateAction<AppState>> }) => {
    // Current Factory Calculation (Live)
    const stats = useMemo(() => calculateFactoryStats(state), [state]);
    
    // Check for Sales Bonus Availability
    const salesBonusAvailable = useMemo(() => {
        const salesCap = state.capabilities['DEP_SALES_START'];
        const sales40Cap = state.capabilities['CAP_SALES_40'];
        
        const isSalesActive = salesCap?.bought && salesCap.assignedSlots && 
            Object.values(salesCap.assignedSlots).filter(w => w).length >= 2;
            
        const isSales40Active = sales40Cap?.bought && sales40Cap.assignedSlots && 
            Object.values(sales40Cap.assignedSlots).filter(w => w).length >= 2;
            
        return isSalesActive || isSales40Active;
    }, [state.capabilities]);

    const handleInputChange = (phase: number, field: string, value: string) => {
        const numVal = parseInt(value) || 0;
        setState(prev => ({
            ...prev,
            netIncome: {
                ...prev.netIncome,
                [phase]: {
                    ...prev.netIncome[phase],
                    [field]: numVal
                }
            }
        }));
    };

    const freezePhase = (phase: number) => {
        if (!window.confirm("Are you sure? This will lock the Net Income calculation for this phase based on the CURRENT factory state. You cannot undo this.")) return;
        
        const phaseData = state.netIncome[phase];
        
        // Calculate Snapshot Values
        const w1Count = Math.max(stats.workforceAvailable['W1_TECHNICAL'], stats.workersAssigned['W1_TECHNICAL']);
        const w2Count = Math.max(stats.workforceAvailable['W2_GRADUATED'], stats.workersAssigned['W2_GRADUATED']);
        const w3Count = Math.max(stats.workforceAvailable['W3_EXPERT'], stats.workersAssigned['W3_EXPERT']);
        
        const snapshot: NetIncomeSnapshot = {
            cc: stats.cp,
            tc: stats.cp + phaseData.capacityBonus,
            r: (stats.cp + phaseData.capacityBonus) * 5,
            tr: ((stats.cp + phaseData.capacityBonus) * 5) + phaseData.revenueBonus,
            sw1: w1Count * 1,
            sw2: w2Count * 2,
            sw3: w3Count * 3,
            ts: (w1Count * 1) + (w2Count * 2) + (w3Count * 3),
            mc: stats.mnt,
            tm: stats.mnt + phaseData.maintenanceBonus,
            ni: (((stats.cp + phaseData.capacityBonus) * 5) + phaseData.revenueBonus) 
                - ((w1Count * 1) + (w2Count * 2) + (w3Count * 3)) 
                - (stats.mnt + phaseData.maintenanceBonus),
            w1Count, w2Count, w3Count
        };

        setState(prev => ({
            ...prev,
            netIncome: {
                ...prev.netIncome,
                [phase]: {
                    ...prev.netIncome[phase],
                    received: true,
                    snapshot
                }
            }
        }));
    };

    const renderColumn = (phase: number) => {
        const data = state.netIncome[phase] || { capacityBonus: 0, revenueBonus: 0, maintenanceBonus: 0, received: false };
        const isFrozen = data.received;
        const snap = data.snapshot;

        // Determine values to show (Snapshot vs Live)
        const vals = isFrozen && snap ? snap : (() => {
            const w1Count = Math.max(stats.workforceAvailable['W1_TECHNICAL'], stats.workersAssigned['W1_TECHNICAL']);
            const w2Count = Math.max(stats.workforceAvailable['W2_GRADUATED'], stats.workersAssigned['W2_GRADUATED']);
            const w3Count = Math.max(stats.workforceAvailable['W3_EXPERT'], stats.workersAssigned['W3_EXPERT']);
            const sw1 = w1Count * 1;
            const sw2 = w2Count * 2;
            const sw3 = w3Count * 3;
            const ts = sw1 + sw2 + sw3;
            const tc = stats.cp + data.capacityBonus;
            const r = tc * 5;
            const tr = r + data.revenueBonus;
            const tm = stats.mnt + data.maintenanceBonus;
            const ni = tr - ts - tm;
            return {
                cc: stats.cp, tc, r, tr, sw1, sw2, sw3, ts, mc: stats.mnt, tm, ni, w1Count, w2Count, w3Count
            };
        })();

        return (
            <div key={phase} className={`flex-1 min-w-[300px] border rounded-xl overflow-hidden shadow-sm flex flex-col ${isFrozen ? 'bg-slate-100 border-slate-300' : 'bg-white border-blue-200'}`}>
                <div className={`p-4 text-center border-b font-bold uppercase tracking-wider flex items-center justify-center gap-2 ${isFrozen ? 'bg-slate-200 text-slate-600' : 'bg-blue-50 text-blue-800'}`}>
                    {isFrozen && <Lock size={14}/>} Phase {phase} {isFrozen && "(Locked)"}
                </div>
                
                <div className="p-4 space-y-6 flex-1 overflow-y-auto">
                    {/* Capacity Section */}
                    <div className={isFrozen ? 'opacity-80' : ''}>
                        <div className="flex items-center gap-2 mb-2 text-green-700 font-bold text-sm uppercase">
                            <Cog size={16} /> Production Capacity
                        </div>
                        <div className="bg-slate-50 p-3 rounded-lg space-y-2 text-sm border border-slate-100 relative">
                            {isFrozen && <div className="absolute top-1 right-1 text-slate-400"><Lock size={10}/></div>}
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500">Base Capacity (CC) <Tooltip text="Sum of all working capabilities + Track bonuses" /></span>
                                <span className="font-mono font-bold">{vals.cc}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500">Bonus/Setback (CB) <Tooltip text="From Event cards or other effects" /></span>
                                {isFrozen ? <span className="font-mono text-slate-600">{data.capacityBonus}</span> : (
                                    <input 
                                        type="number" 
                                        value={data.capacityBonus} 
                                        onChange={(e) => handleInputChange(phase, 'capacityBonus', e.target.value)}
                                        className="w-16 text-right border border-slate-300 rounded px-2 py-0.5 text-sm bg-white text-slate-900 focus:ring-1 focus:ring-blue-500 outline-none"
                                    />
                                )}
                            </div>
                            <div className="flex justify-between items-center pt-2 border-t border-slate-200 text-slate-800 font-bold">
                                <span>Total Capacity (TC) <Tooltip text="Total goods produced in this Phase" /></span>
                                <span className="font-mono text-lg">{vals.tc}</span>
                            </div>
                        </div>
                    </div>

                    {/* Revenue Section */}
                    <div className={isFrozen ? 'opacity-80' : ''}>
                        <div className="flex items-center gap-2 mb-2 text-blue-700 font-bold text-sm uppercase">
                            <Banknote size={16} /> Revenue
                        </div>
                        <div className="bg-slate-50 p-3 rounded-lg space-y-2 text-sm border border-slate-100 relative">
                            {isFrozen && <div className="absolute top-1 right-1 text-slate-400"><Lock size={10}/></div>}
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500">Base Revenue (R) <Tooltip text="TC x $5" /></span>
                                <span className="font-mono font-bold">{formatMoney(vals.r)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500 flex items-center gap-1">
                                    Bonus/Setback (RB) 
                                    <Tooltip text="From Departments (Sales) or Event cards" />
                                    {!isFrozen && salesBonusAvailable && <span className="text-[10px] text-green-600 bg-green-100 px-1 rounded border border-green-200">Sales Bonus Available</span>}
                                </span>
                                {isFrozen ? <span className="font-mono text-slate-600">{formatMoney(data.revenueBonus)}</span> : (
                                    <input 
                                        type="number" 
                                        value={data.revenueBonus} 
                                        onChange={(e) => handleInputChange(phase, 'revenueBonus', e.target.value)}
                                        className="w-16 text-right border border-slate-300 rounded px-2 py-0.5 text-sm bg-white text-slate-900 focus:ring-1 focus:ring-blue-500 outline-none"
                                    />
                                )}
                            </div>
                            <div className="flex justify-between items-center pt-2 border-t border-slate-200 text-blue-700 font-bold">
                                <span>Total Revenue (TR) <Tooltip text="Total revenue secured" /></span>
                                <span className="font-mono text-lg">{formatMoney(vals.tr)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Salary Section */}
                    <div className={isFrozen ? 'opacity-80' : ''}>
                        <div className="flex items-center gap-2 mb-2 text-slate-700 font-bold text-sm uppercase">
                            <Users size={16} /> Salary Costs
                        </div>
                        <div className="bg-slate-50 p-3 rounded-lg space-y-2 text-sm border border-slate-100 relative">
                            {isFrozen && <div className="absolute top-1 right-1 text-slate-400"><Lock size={10}/></div>}
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500 flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-[#CD7F32]"/> Tech (W1) x {vals.w1Count}</span>
                                <span className="font-mono text-red-500">-{formatMoney(vals.sw1)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500 flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-[#C0C0C0]"/> Grad (W2) x {vals.w2Count}</span>
                                <span className="font-mono text-red-500">-{formatMoney(vals.sw2)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500 flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-[#FFD700]"/> Exp (W3) x {vals.w3Count}</span>
                                <span className="font-mono text-red-500">-{formatMoney(vals.sw3)}</span>
                            </div>
                            <div className="flex justify-between items-center pt-2 border-t border-slate-200 text-red-600 font-bold">
                                <span>Total Salary (TS) <Tooltip text="Total cost of workforce" /></span>
                                <span className="font-mono text-lg">-{formatMoney(vals.ts)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Maintenance Section */}
                    <div className={isFrozen ? 'opacity-80' : ''}>
                        <div className="flex items-center gap-2 mb-2 text-orange-700 font-bold text-sm uppercase">
                            <Wrench size={16} /> Maintenance Costs
                        </div>
                        <div className="bg-slate-50 p-3 rounded-lg space-y-2 text-sm border border-slate-100 relative">
                            {isFrozen && <div className="absolute top-1 right-1 text-slate-400"><Lock size={10}/></div>}
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500">Base Maint (MC) <Tooltip text="Caps + Certs - Track Bonuses" /></span>
                                <span className="font-mono font-bold">{formatMoney(vals.mc)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500">Bonus/Setback (MB) <Tooltip text="From Quality/Legal Depts or Events" /></span>
                                {isFrozen ? <span className="font-mono text-slate-600">{formatMoney(data.maintenanceBonus)}</span> : (
                                    <input 
                                        type="number" 
                                        value={data.maintenanceBonus} 
                                        onChange={(e) => handleInputChange(phase, 'maintenanceBonus', e.target.value)}
                                        className="w-16 text-right border border-slate-300 rounded px-2 py-0.5 text-sm bg-white text-slate-900 focus:ring-1 focus:ring-blue-500 outline-none"
                                    />
                                )}
                            </div>
                            <div className="flex justify-between items-center pt-2 border-t border-slate-200 text-red-600 font-bold">
                                <span>Total Maint (TM) <Tooltip text="Total maintenance costs" /></span>
                                <span className="font-mono text-lg">-{formatMoney(vals.tm)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Net Income Result */}
                    <div className={`p-4 rounded-xl text-center border-2 ${vals.ni >= 0 ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'} ${isFrozen ? 'opacity-80' : ''}`}>
                        <div className="text-xs uppercase font-bold opacity-70 mb-1">Net Income (NI)</div>
                        <div className="text-4xl font-black tracking-tight flex items-center justify-center gap-1">
                            {vals.ni >= 0 ? '+' : ''}{formatMoney(vals.ni)}
                        </div>
                        <div className="text-[10px] opacity-60 mt-1">TR - TS - TM</div>
                    </div>
                </div>

                {!isFrozen && (
                    <div className="p-4 border-t bg-slate-50">
                        <button 
                            onClick={() => freezePhase(phase)}
                            className="w-full py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-lg shadow flex items-center justify-center gap-2 transition"
                        >
                            <CheckCircle2 size={18} /> Net Income Received?
                        </button>
                    </div>
                )}
                {isFrozen && (
                    <div className="p-4 border-t bg-slate-200 text-center font-bold text-slate-500 flex items-center justify-center gap-2 shadow-inner">
                        <Lock size={16} /> Money received!
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="h-full flex flex-col pb-20">
            <header className="mb-6">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2"><Banknote className="text-green-600"/> Net Income Calculator</h2>
                <p className="text-slate-500">Calculate your revenue and profit at the end of each phase.</p>
            </header>
            
            <div className="flex-1 overflow-x-auto">
                <div className="flex flex-col md:flex-row gap-6 min-w-max h-full pb-4">
                    {renderColumn(1)}
                    {renderColumn(2)}
                    {renderColumn(3)}
                </div>
            </div>
        </div>
    );
};

const VictoryPointsView = ({ state, setState }: { state: AppState, setState: React.Dispatch<React.SetStateAction<AppState>> }) => {
   // Calculation Logic
   const stats = useMemo(() => calculateFactoryStats(state), [state]);
   const { workersAssigned, workforceAvailable } = stats;

   // 1. Worker VPs
   const w1Count = Math.max(workforceAvailable['W1_TECHNICAL'], workersAssigned['W1_TECHNICAL']);
   const w2Count = Math.max(workforceAvailable['W2_GRADUATED'], workersAssigned['W2_GRADUATED']);
   const w3Count = Math.max(workforceAvailable['W3_EXPERT'], workersAssigned['W3_EXPERT']);

   const vpW1 = Math.floor(w1Count / 3);
   const vpW2 = Math.floor(w2Count / 2);
   const vpW3 = Math.floor(w3Count / 1);

   // 2. Tracks VPs
   const trackLevelsSum = state.tracks.TECHNOLOGY + state.tracks.PEOPLE + state.tracks.OPERATIONS;
   const vpTracksBase = Math.floor(trackLevelsSum / 3);
   // Add Card Bonuses
   let vpTrackBonuses = 0;
   (Object.keys(TRACKS) as TrackType[]).forEach(t => {
      TRACKS[t].forEach(l => {
         if (l.level <= state.tracks[t] && l.victoryPointsBonus) {
            vpTrackBonuses += l.victoryPointsBonus;
         }
      });
   });
   const vpTracksTotal = vpTracksBase + vpTrackBonuses;

   // 3. Money VPs
   const vpMoney = Math.floor((state.endGameMoney || 0) / 13);

   // 4. Department VPs
   let vpDepartments = 0;
   CAPABILITIES.filter(c => c.category === 'DEPARTMENT').forEach(c => {
      // Check if any worker is assigned
      const sel = state.capabilities[c.id];
      if (sel?.bought && sel.assignedSlots && Object.values(sel.assignedSlots).some(w => w)) {
         vpDepartments += c.victoryPoints;
      }
   });

   // 5. Capabilities VPs (Production + ICT)
   let vpCapabilities = 0;
   CAPABILITIES.filter(c => c.category === 'PRODUCTION' || c.category === 'ICT').forEach(c => {
      if (isCapabilityWorking(c.id, state)) {
         vpCapabilities += c.victoryPoints;
      }
   });

   // 6. Certificates VPs
   let vpCertificates = 0;
   CERTIFICATES.forEach(c => {
      if (state.certificates[c.id]?.bought) {
         vpCertificates += c.victoryPoints;
      }
   });

   // 7. Objectives VPs
   let vpObjectives = 0;
   OBJECTIVES.forEach(o => {
      const pursued = state.objectives[o.id]?.pursuing;
      if (!pursued) return;
      
      // Main Req
      let mainMet = true;
      if (o.requiredCertificatesMain) {
         mainMet = o.requiredCertificatesMain.every(cid => state.certificates[cid]?.bought);
      }
      if (mainMet && o.victoryPointsMain) vpObjectives += o.victoryPointsMain;

      // Secondary Req
      let secMet = true;
      if (o.requiredCertificatesSecondary) {
         secMet = o.requiredCertificatesSecondary.every(cid => state.certificates[cid]?.bought);
      }
      if (secMet && o.victoryPointsSecondary) vpObjectives += o.victoryPointsSecondary;
   });

   const totalVP = vpW1 + vpW2 + vpW3 + vpTracksTotal + vpMoney + vpDepartments + vpCapabilities + vpCertificates + vpObjectives;

   const Row = ({ label, calc, score, tooltip }: { label: string, calc: React.ReactNode, score: number, tooltip?: string }) => (
      <div className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0 hover:bg-slate-50 px-2 rounded">
         <div className="flex items-center gap-2">
            <span className="font-medium text-slate-700">{label}</span>
            {tooltip && <Tooltip text={tooltip} />}
         </div>
         <div className="flex items-center gap-4">
            <span className="text-sm text-slate-400 font-mono hidden sm:inline-block">{calc}</span>
            <span className="font-bold text-slate-900 bg-slate-100 px-3 py-1 rounded min-w-[3rem] text-center">{score}</span>
         </div>
      </div>
   );

   return (
      <div className="space-y-6 pb-20">
         <header>
            <div className="flex items-center gap-3">
               <div className="p-2 bg-yellow-100 rounded-lg text-yellow-600"><Star size={28}/></div>
               <div>
                  <h2 className="text-2xl font-bold text-slate-800">Victory Points Calculator</h2>
                  <p className="text-slate-500">Final score tabulation at the end of the game.</p>
               </div>
            </div>
         </header>

         <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4">
               <div>
                  <div className="text-xs font-bold uppercase text-slate-400 mb-1">End Game Money</div>
                  <div className="flex items-center gap-2">
                     <span className="text-slate-500 font-bold">$</span>
                     <input 
                        type="number" 
                        value={state.endGameMoney || ''} 
                        onChange={(e) => setState(prev => ({ ...prev, endGameMoney: parseInt(e.target.value) || 0 }))}
                        className="w-32 px-3 py-2 border border-slate-300 rounded-lg text-lg font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        placeholder="0"
                     />
                  </div>
               </div>
               <div className="bg-yellow-400 text-yellow-900 px-6 py-3 rounded-xl shadow-sm text-center">
                  <div className="text-xs font-bold uppercase opacity-80 mb-1">Total Score</div>
                  <div className="text-4xl font-black">{totalVP}</div>
               </div>
            </div>

            <div className="p-4 sm:p-6">
               <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><Users size={18}/> Workforce</h3>
               <Row label="Technical (W1)" calc={`${w1Count} ÷ 3`} score={vpW1} tooltip="Total W1 workers (assigned or available) divided by 3" />
               <Row label="Graduated (W2)" calc={`${w2Count} ÷ 2`} score={vpW2} tooltip="Total W2 workers (assigned or available) divided by 2" />
               <Row label="Expert (W3)" calc={`${w3Count} ÷ 1`} score={vpW3} tooltip="Total W3 workers (assigned or available) divided by 1" />

               <h3 className="font-bold text-slate-800 mt-8 mb-4 flex items-center gap-2"><TrendingUp size={18}/> Competencies</h3>
               <Row 
                  label="Tracks & Cards" 
                  calc={`(${trackLevelsSum} ÷ 3) + ${vpTrackBonuses}`} 
                  score={vpTracksTotal} 
                  tooltip="Sum of levels advanced on all tracks divided by 3, plus bonus points from specific cards (Lvl 6/9)." 
               />

               <h3 className="font-bold text-slate-800 mt-8 mb-4 flex items-center gap-2"><Wallet size={18}/> Assets & Strategy</h3>
               <Row label="Cash Reserves" calc={`${state.endGameMoney || 0} ÷ 13`} score={vpMoney} tooltip="Total money available divided by 13" />
               <Row label="Departments" calc="Active Depts Sum" score={vpDepartments} tooltip="Sum of VPs from departments with at least 1 worker assigned" />
               <Row label="Capabilities" calc="Working Caps Sum" score={vpCapabilities} tooltip="Sum of VPs from fully working Production & ICT capabilities" />
               <Row label="Certificates" calc="Acquired Certs Sum" score={vpCertificates} tooltip="Sum of VPs from all acquired certificates" />
               <Row label="Objectives" calc="Met Objectives Sum" score={vpObjectives} tooltip="Sum of VPs from objectives where requirements (certificates) are met" />
            </div>
            
            <div className="bg-slate-50 p-4 text-center border-t border-slate-200">
               <div className="inline-flex items-center gap-2 text-slate-500 text-sm">
                  <Calculator size={16} /> All values rounded down
               </div>
            </div>
         </div>
      </div>
   );
};

interface ObjectivesViewProps {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
  onOpenWiki: (id: string, type: 'OBJ' | 'CAP' | 'CERT') => void;
}

const ObjectivesView: React.FC<ObjectivesViewProps> = ({ state, setState, onOpenWiki }) => {
  const toggleObjective = (id: string, field: 'pursuing' | 'achieved') => {
    setState(prev => ({
      ...prev,
      objectives: {
        ...prev.objectives,
        [id]: {
          ...prev.objectives[id],
          [field]: !prev.objectives[id]?.[field]
        }
      }
    }));
  };

  const checkCompletion = (reqCertIds: string[] | undefined) => {
    if (!reqCertIds || reqCertIds.length === 0) return { met: true, missing: [] };
    const missing = reqCertIds.filter(id => !state.certificates[id]?.bought);
    return { met: missing.length === 0, missing };
  };

  return (
    <div className="space-y-6 pb-20">
      <header>
        <div className="flex items-center gap-3">
             <div className="p-2 bg-blue-100 rounded-lg text-blue-600"><Target size={28}/></div>
             <div>
                <h2 className="text-2xl font-bold text-slate-800">Objectives</h2>
                <p className="text-slate-500">Select the strategic goals your company is pursuing.</p>
             </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {OBJECTIVES.map(obj => {
          const status = state.objectives[obj.id] || { pursuing: false, achieved: false };
          const mainCheck = checkCompletion(obj.requiredCertificatesMain);
          const secCheck = checkCompletion(obj.requiredCertificatesSecondary);
          const isFullyAchieved = status.pursuing && mainCheck.met; // Main is mandatory for "Achieved" concept generally

          return (
            <div key={obj.id} className={`p-5 rounded-xl border-2 transition-all ${status.pursuing ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-start gap-2 pr-4">
                  <h3 className="font-bold text-lg">{obj.id.replace('OBJ_','Obj ')}: {obj.name}</h3>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onOpenWiki(obj.id, 'OBJ'); }} 
                    className="text-slate-400 hover:text-blue-600 transition p-0.5 rounded"
                    title="View in Wiki"
                  >
                    <BookOpen size={16} />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1 justify-end shrink-0">
                   {obj.tags.map(t => <span key={t} className="text-[10px] uppercase tracking-wider font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded">{t}</span>)}
                </div>
              </div>
              <p className="text-sm text-slate-600 mb-4 line-clamp-2">{obj.description}</p>
              
              {(obj.victoryPointsMain || obj.victoryPointsSecondary) && (
                <div className="flex flex-col gap-2 text-xs mb-4 bg-white/50 p-2 rounded">
                  {obj.victoryPointsMain && (
                    <div className="flex justify-between items-center">
                       <div>Main VP: <span className="font-bold text-slate-800">{obj.victoryPointsMain}</span></div>
                       {status.pursuing && (
                           mainCheck.met 
                           ? <span className="text-green-600 font-bold flex items-center gap-1"><CheckCircle2 size={12}/> Met</span> 
                           : <span className="text-red-400 italic">Missing Certs</span>
                       )}
                    </div>
                  )}
                  {obj.victoryPointsSecondary && (
                    <div className="flex justify-between items-center">
                       <div>Secondary VP: <span className="font-bold text-slate-800">{obj.victoryPointsSecondary}</span></div>
                       {status.pursuing && (
                           secCheck.met 
                           ? <span className="text-green-600 font-bold flex items-center gap-1"><CheckCircle2 size={12}/> Met</span> 
                           : <span className="text-slate-400 italic">Optional</span>
                       )}
                    </div>
                  )}
                </div>
              )}

              <div className="flex gap-3">
                <button 
                  onClick={() => toggleObjective(obj.id, 'pursuing')}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium border flex items-center justify-center gap-2 transition ${status.pursuing ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`}
                >
                  {status.pursuing ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                  Pursuing
                </button>
              </div>
              
              {/* Auto Achievement Notice */}
              {status.pursuing && mainCheck.met && (
                 <div className="mt-2 text-xs text-center font-bold text-green-600 bg-green-50 py-1 rounded border border-green-100">
                    Objective Achieved (Automated)
                 </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface CapabilityCardProps {
  cap: Capability;
  selection?: CapabilitySelection;
  onToggle: () => void;
  onAssignSlot: (slotIndex: number, type: WorkerType | null) => void;
  reqCheck: { met: boolean; reason?: string };
  isWorking: boolean;
  onOpenWiki: (id: string, type: 'CAP') => void;
}

const CapabilityCard: React.FC<CapabilityCardProps> = ({ 
  cap, 
  selection, 
  onToggle, 
  onAssignSlot,
  reqCheck,
  isWorking,
  onOpenWiki
}) => {
  const [editingSlot, setEditingSlot] = useState<number | null>(null);

  const getStatusLabel = () => {
    if (!selection?.bought) return "Locked";
    if (cap.category === 'DEPARTMENT') {
        const allFilled = cap.workerSlots.every((slot, idx) => {
            const assigned = selection.assignedSlots?.[idx];
            return assigned && getWorkerLevel(assigned) >= slot.minLevel;
        });
        if (allFilled) return "Bonus Active";
        if (isWorking) return "Working";
        return "Stopped";
    }
    return isWorking ? "Working" : "Stopped";
  };
  
  const statusLabel = getStatusLabel();
  const isBonusActive = statusLabel === "Bonus Active";

  const baseClasses = (() => {
    if (selection?.bought) {
      if (cap.customColor) return `border-2 shadow-md bg-white`;
      return `border-blue-500 shadow-md bg-white`;
    }
    const catClasses = {
      'PRODUCTION': 'border-green-200 bg-green-50/50',
      'ICT': 'border-yellow-200 bg-yellow-50/50',
      'DEPARTMENT': 'border-slate-200 bg-slate-50/50',
      'SECTOR': 'border-slate-200 bg-slate-50/50',
    };
    return `${catClasses[cap.category]} opacity-90`;
  })();

  return (
    <div 
      className={`rounded-xl border-2 overflow-visible transition-all relative ${baseClasses}`}
      style={selection?.bought && cap.customColor ? { borderColor: cap.customColor } : {}}
    >
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div>
            <div className="flex gap-1 mb-1">
                 <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-black/5 text-black/50 uppercase">Phase {cap.phaseAvailable}</span>
                 <span 
                    className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded inline-block`}
                    style={cap.customColor ? { backgroundColor: `${cap.customColor}30`, color: '#333' } : {
                        backgroundColor: cap.category === 'PRODUCTION' ? '#dcfce7' : cap.category === 'ICT' ? '#fef9c3' : '#e2e8f0',
                        color: cap.category === 'PRODUCTION' ? '#166534' : cap.category === 'ICT' ? '#854d0e' : '#1e293b'
                    }}
                 >
                 {cap.category === 'DEPARTMENT' ? 'SECTOR' : cap.category}
                </span>
            </div>
            
            <div className="flex items-start gap-1">
              <h3 className="font-bold text-slate-900 leading-tight pr-2">{cap.name}</h3>
              <button 
                onClick={(e) => { e.stopPropagation(); onOpenWiki(cap.id, 'CAP'); }}
                className="text-slate-400 hover:text-blue-600 transition p-0.5"
                title="View in Wiki"
              >
                <BookOpen size={14} />
              </button>
            </div>
          </div>
          <div className="text-right min-w-[3rem]">
             <div className="font-bold text-slate-700">{cap.cost === 0 ? 'Start' : formatMoney(cap.cost)}</div>
             {cap.cost > 0 && <div className="text-xs text-slate-500">Cost</div>}
          </div>
        </div>

        {cap.description && (
          <p className="text-xs text-slate-600 mb-3 italic line-clamp-2">{cap.description}</p>
        )}
        
        {(cap.requiresCapabilitiesText || cap.requiresTracksText) && (
           <div className="mb-3 text-[10px] text-slate-500 bg-slate-50 p-2 rounded border border-slate-100">
             {cap.requiresCapabilitiesText && <div className="mb-1"><span className="font-bold">Requires:</span> {cap.requiresCapabilitiesText}</div>}
             {cap.requiresTracksText && <div><span className="font-bold">Requires:</span> {cap.requiresTracksText}</div>}
           </div>
        )}

        <div className="grid grid-cols-3 gap-2 text-center text-xs mb-4 bg-slate-50 p-2 rounded-lg border border-slate-100">
          <div>
            <div className="font-bold text-slate-800">{cap.victoryPoints}</div>
            <div className="text-slate-500">VP</div>
          </div>
          <div>
            <div className="font-bold text-slate-800">{cap.productionCapacity}</div>
            <div className="text-slate-500">Cap</div>
          </div>
          <div>
            <div className="font-bold text-slate-800">{formatMoney(cap.maintenanceCost)}</div>
            <div className="text-slate-500">Maint</div>
          </div>
        </div>

        {!selection?.bought ? (
          <div>
            <button 
              onClick={onToggle}
              className={`w-full py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 ${
                reqCheck.met 
                  ? 'bg-white border border-slate-300 hover:bg-slate-50 text-slate-700' 
                  : 'bg-slate-100 border border-slate-200 text-slate-400 opacity-75 cursor-not-allowed'
              }`}
            >
              {!reqCheck.met && <Lock size={14} />} Buy Capability
            </button>
            {!reqCheck.met && reqCheck.reason && (
              <div className="mt-2 text-[10px] text-red-500 flex items-center gap-1 justify-center font-medium">
                <AlertCircle size={10} /> {reqCheck.reason}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
               <span className="text-xs font-bold text-slate-500 uppercase">Workers</span>
               <RequirementBadge 
                  met={isWorking} 
                  text={statusLabel} 
                  color={isBonusActive ? cap.customColor : (isWorking ? '#15803d' : undefined)}
               />
            </div>
            
            <div className="flex gap-2 justify-center py-2 bg-slate-50/50 rounded-lg border border-dashed border-slate-300 relative">
               {cap.workerSlots.map((slot, idx) => {
                 const assigned = selection.assignedSlots?.[idx] || null;
                 const isEditing = editingSlot === idx;

                 return (
                   <div key={idx} className="relative group">
                     <WorkerSlotIcon 
                       slotDef={slot}
                       assignedType={assigned}
                       onClick={() => setEditingSlot(isEditing ? null : idx)}
                     />
                     {isEditing && (
                       <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-white rounded-lg shadow-xl border border-slate-200 p-2 z-50 flex flex-col gap-1 w-24 animate-in fade-in zoom-in duration-200">
                         <div className="text-[10px] font-bold text-slate-400 text-center mb-1">Select</div>
                         {WORKER_TYPES.map(type => {
                           const level = getWorkerLevel(type);
                           const allowed = level >= slot.minLevel;
                           return (
                             <button
                               key={type}
                               disabled={!allowed}
                               onClick={() => {
                                 onAssignSlot(idx, type);
                                 setEditingSlot(null);
                               }}
                               className={`text-xs px-2 py-1.5 rounded flex items-center justify-between ${
                                 allowed 
                                   ? 'hover:bg-blue-50 text-slate-700 font-medium' 
                                   : 'opacity-40 cursor-not-allowed bg-slate-50 text-slate-400'
                               } ${assigned === type ? 'bg-blue-100 text-blue-700' : ''}`}
                             >
                               <span>{getWorkerShortLabel(type)}</span>
                               {assigned === type && <CheckCircle2 size={10} />}
                             </button>
                           );
                         })}
                         <div className="h-px bg-slate-100 my-1" />
                         <button 
                           onClick={() => {
                             onAssignSlot(idx, null);
                             setEditingSlot(null);
                           }}
                           className="text-xs px-2 py-1 text-red-500 hover:bg-red-50 rounded"
                         >
                           Clear
                         </button>
                       </div>
                     )}
                     
                     {isEditing && (
                       <div 
                         className="fixed inset-0 z-40 bg-transparent" 
                         onClick={(e) => {
                           e.stopPropagation();
                           setEditingSlot(null);
                         }} 
                       />
                     )}
                   </div>
                 );
               })}
            </div>
            
            {!cap.isStartingCapability && (
               <button 
                  onClick={onToggle}
                  className="w-full text-xs text-red-400 hover:text-red-600 hover:underline mt-1"
                >
                  Sell / Remove
                </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

interface CapabilitiesViewProps {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
  onOpenWiki: (id: string, type: 'CAP') => void;
}

const CapabilitiesView: React.FC<CapabilitiesViewProps> = ({ state, setState, onOpenWiki }) => {
  const [catFilter, setCatFilter] = useState<CapabilityCategory | 'ALL'>('ALL');
  const [phaseFilter, setPhaseFilter] = useState<number | 'ALL'>('ALL');

  const toggleBought = (id: string) => {
    // Check requirements before buying
    const selection = state.capabilities[id];
    const isBuying = !selection?.bought;

    if (isBuying) {
      const cap = CAPABILITIES.find(c => c.id === id);
      if (cap) {
        // REQUIREMENT: Strict enforcement and Warning
        const reqCheck = checkRequirements(cap, state);
        if (!reqCheck.met) {
          alert(`Cannot acquire ${cap.name}.\n\nReason: ${reqCheck.reason}`);
          return;
        }
      }
    }

    setState(prev => {
      const exists = prev.capabilities[id];
      if (exists?.bought) {
        const next = { ...prev.capabilities };
        delete next[id];
        return { ...prev, capabilities: next };
      }
      return {
        ...prev,
        capabilities: {
          ...prev.capabilities,
          [id]: { bought: true, assignedSlots: {} }
        }
      };
    });
  };

  const assignWorkerToSlot = (capId: string, slotIdx: number, type: WorkerType | null) => {
    setState(prev => {
      const capState = prev.capabilities[capId] || { bought: true, assignedSlots: {} };
      const newSlots = { ...capState.assignedSlots };
      
      if (type === null) {
        delete newSlots[slotIdx];
      } else {
        newSlots[slotIdx] = type;
      }

      return {
        ...prev,
        capabilities: {
          ...prev.capabilities,
          [capId]: {
            ...capState,
            assignedSlots: newSlots
          }
        }
      };
    });
  };

  const filtered = CAPABILITIES.filter(c => {
    if (catFilter !== 'ALL' && c.category !== catFilter) return false;
    if (phaseFilter !== 'ALL' && c.phaseAvailable !== phaseFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6 pb-20">
       <header className="flex flex-col gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Capabilities</h2>
          <p className="text-slate-500">Acquire machines and technology.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex gap-2 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {(['ALL', 'PRODUCTION', 'ICT', 'DEPARTMENT'] as const).map(f => (
              <button
                key={f}
                onClick={() => setCatFilter(f)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition whitespace-nowrap ${catFilter === f ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {f === 'DEPARTMENT' ? 'SECTOR' : f}
              </button>
            ))}
          </div>
          
          <div className="flex gap-2 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {(['ALL', 1, 2, 3] as const).map(p => (
              <button
                key={p}
                onClick={() => setPhaseFilter(p)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition whitespace-nowrap ${phaseFilter === p ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {p === 'ALL' ? 'All Phases' : `Phase ${p}`}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(cap => (
          <CapabilityCard 
            key={cap.id} 
            cap={cap} 
            selection={state.capabilities[cap.id]}
            onToggle={() => toggleBought(cap.id)}
            onAssignSlot={(idx, type) => assignWorkerToSlot(cap.id, idx, type)}
            reqCheck={checkRequirements(cap, state)}
            isWorking={isCapabilityWorking(cap.id, state)}
            onOpenWiki={onOpenWiki}
          />
        ))}
      </div>
    </div>
  );
};

const TracksView = ({ state, setState, onOpenWiki }: { state: AppState, setState: React.Dispatch<React.SetStateAction<AppState>>, onOpenWiki: (id: string, type: 'COMP') => void }) => {
  const updateLevel = (track: TrackType, level: number) => {
    setState(prev => ({
      ...prev,
      tracks: {
        ...prev.tracks,
        [track]: level
      }
    }));
  };

  return (
    <div className="space-y-6 pb-20">
      <header>
        <div className="flex items-center gap-3">
             <div className="p-2 bg-red-100 rounded-lg text-red-600"><TrendingUp size={28}/></div>
             <div>
                <h2 className="text-2xl font-bold text-slate-800">Competencies Tracks</h2>
                <p className="text-slate-500">Develop organizational maturity.</p>
             </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {(Object.keys(TRACKS) as TrackType[]).map(trackType => {
           const levels = TRACKS[trackType];
           const current = state.tracks[trackType] || 0;
           const colors = {
             'TECHNOLOGY': 'bg-red-800',
             'PEOPLE': 'bg-blue-900',
             'OPERATIONS': 'bg-green-900'
           };
           
           return (
             <div key={trackType} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className={`${colors[trackType]} p-4 text-white`}>
                  <h3 className="font-bold">{trackType}</h3>
                  <div className="text-xs opacity-80 mt-1">Current Level: {current}</div>
                </div>
                <div className="p-4 flex flex-col-reverse gap-2">
                  {levels.map(lvl => {
                    const isActive = current === lvl.level;
                    const isPast = current > lvl.level;
                    return (
                      <button
                        key={lvl.level}
                        onClick={() => updateLevel(trackType, lvl.level)}
                        className={`w-full flex flex-col p-2 rounded-lg text-sm transition ${
                          isActive ? 'bg-slate-800 text-white shadow-lg scale-105 z-10' :
                          isPast ? 'bg-slate-100 text-slate-400' : 'bg-white border border-slate-100 hover:bg-slate-50 text-slate-600'
                        }`}
                      >
                         <div className="flex justify-between w-full mb-1">
                            <span className="font-bold w-6 text-left">{lvl.level}</span>
                            <span className="text-xs opacity-70 whitespace-nowrap">{formatMoney(lvl.cost)}</span>
                         </div>
                         
                         {lvl.courseTitle && (
                            <div 
                              className="text-xs font-bold text-blue-500 hover:underline mb-1 cursor-pointer text-left w-full"
                              onClick={(e) => { e.stopPropagation(); onOpenWiki(`${trackType}_${lvl.level}`, 'COMP'); }}
                            >
                               <BookOpen size={10} className="inline mr-1"/>
                               {lvl.courseTitle}
                            </div>
                         )}
                         
                         {lvl.benefits !== '-' && (
                           <div className="text-xs text-left w-full">
                             <span className="font-bold opacity-70">Benefit:</span> {lvl.benefits}
                           </div>
                         )}
                      </button>
                    );
                  })}
                </div>
             </div>
           );
        })}
      </div>
    </div>
  );
};

const WorkersView = ({ state, setState }: { state: AppState, setState: React.Dispatch<React.SetStateAction<AppState>> }) => {
    const updateHired = (type: WorkerType, delta: number) => {
        setState(prev => ({
            ...prev,
            hiredWorkers: {
                ...prev.hiredWorkers,
                [type]: Math.max(0, (prev.hiredWorkers?.[type] || 0) + delta)
            }
        }));
    };

    return (
        <div className="space-y-6 pb-20">
            <header>
                <div className="flex items-center gap-3">
                     <div className="p-2 bg-slate-100 rounded-lg text-slate-600"><Briefcase size={28}/></div>
                     <div>
                        <h2 className="text-2xl font-bold text-slate-800">Workers</h2>
                        <p className="text-slate-500">Hire new workers to increase your workforce supply.</p>
                     </div>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {WORKER_TYPES.map(type => {
                    const count = state.hiredWorkers?.[type] || 0;
                    const level = getWorkerLevel(type);
                    return (
                        <div key={type} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col items-center">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg mb-4`} 
                                 style={{ backgroundColor: getWorkerColor(type), color: level === 2 ? '#333' : '#fff' }}>
                                {getWorkerShortLabel(type)}
                            </div>
                            <h3 className="font-bold text-slate-800 mb-1">Level {level} Worker</h3>
                            <div className="text-xs text-slate-500 mb-6 uppercase tracking-wider">{type.split('_')[1]}</div>
                            
                            <div className="flex items-center gap-6">
                                <button 
                                    onClick={() => updateHired(type, -1)}
                                    className="w-10 h-10 rounded-full border-2 border-slate-200 flex items-center justify-center text-slate-400 hover:text-red-500 hover:border-red-500 transition"
                                >
                                    <Minus size={20} />
                                </button>
                                <span className="text-3xl font-bold text-slate-900 w-8 text-center">{count}</span>
                                <button 
                                    onClick={() => updateHired(type, 1)}
                                    className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-500 shadow-md transition"
                                >
                                    <Plus size={20} />
                                </button>
                            </div>
                            <p className="text-xs text-slate-400 mt-6 text-center">Added to Supply Pool</p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

type GraphNode = {
  id: string;
  type: 'CAPABILITY' | 'CERTIFICATE';
  data: any;
  layer: number;
  row: number;
  x: number;
  y: number;
  status: 'acquired' | 'available' | 'locked';
};

const TechTreeView = ({ state, onOpenWiki }: { state: AppState, onOpenWiki: (id: string, type: 'CAP' | 'CERT') => void }) => {
  const [hoveredEdge, setHoveredEdge] = useState<{source: string, target: string} | null>(null);

  // Constants for Node Geometry
  const NODE_W = 176; 
  const NODE_H = 96;  
  
  // Grid Spacing
  const COL_WIDTH = 240; 
  const ROW_HEIGHT = 120;
  const OFFSET_X = 50;
  const OFFSET_Y = 100; // Increased Y offset for watermarks

  // Compute Layout (Memoized)
  const computedLayout = useMemo(() => {
    const allNodes: GraphNode[] = [];
    const nodeIdMap = new Map<string, GraphNode>();
    
    // Create base nodes
    const createNode = (id: string, type: 'CAPABILITY' | 'CERTIFICATE', data: any) => {
       const node: GraphNode = { id, type, data, layer: 0, row: 0, x: 0, y: 0, status: 'locked' };
       allNodes.push(node);
       nodeIdMap.set(id, node);
       return node;
    };

    CAPABILITIES.forEach(c => createNode(c.id, 'CAPABILITY', c));
    CERTIFICATES.forEach(c => createNode(c.id, 'CERTIFICATE', c));

    // --- Compaction & Grouping Logic ---
    const groups: GraphNode[][] = [[], [], [], []]; // 0: Start, 1: P1, 2: P2, 3: Cert
    
    allNodes.forEach(n => {
        if (n.type === 'CERTIFICATE') {
            groups[3].push(n);
        } else {
            const cap = n.data as Capability;
            if (cap.isStartingCapability) groups[0].push(n);
            else if (cap.phaseAvailable === 1) groups[1].push(n);
            else if (cap.phaseAvailable === 2) groups[2].push(n);
            else groups[2].push(n); 
        }
    });

    // Topological Depth Calculation within phases to ensure correct edge direction
    // For Phase 1, base depth = 1.
    // For Phase 2, base depth = (max depth of P1) + 1.
    // Heuristic: Use req count for relative depth within phase.
    
    // Assign Sequential Compact Layers
    let currentCompactLayer = 0;
    
    const bounds = {
        start: { min: 0, max: 0 },
        p1: { min: 0, max: 0 },
        p2: { min: 0, max: 0 },
        cert: { min: 0, max: 0 }
    };

    const processGroup = (groupNodes: GraphNode[], groupIndex: number) => {
        if (groupNodes.length === 0) return;
        
        // Bucket nodes by relative depth
        const buckets: GraphNode[][] = [];
        
        groupNodes.forEach(n => {
            let depth = 0;
            // Simple heuristic based on requirements count for relative depth inside the phase
            if (n.type === 'CERTIFICATE') {
                depth = 0; // Certs all in one column unless they have inter-dependencies (none in data)
            } else {
                const c = n.data as Capability;
                if (!c.isStartingCapability) {
                    // Count only requirements that are effectively in the same phase or lower?
                    // Just count all reqs. P2 items have more reqs -> higher relative depth if we counted globally.
                    // But here we just want relative distribution.
                    // Normalized depth:
                    const reqCount = (c.requiresCapabilities?.length || 0) + (Object.keys(c.requiresTrackLevels || {}).length);
                    depth = reqCount;
                }
            }
            if (!buckets[depth]) buckets[depth] = [];
            buckets[depth].push(n);
        });

        // Flatten buckets to assign layers, skipping empty ones
        const startLayer = currentCompactLayer;
        buckets.forEach(bucket => {
            if (bucket && bucket.length > 0) {
                bucket.forEach(n => { n.layer = currentCompactLayer; });
                currentCompactLayer++;
            }
        });
        
        // Save bounds
        const endLayer = Math.max(startLayer, currentCompactLayer - 1);
        if (groupIndex === 0) bounds.start = { min: startLayer, max: endLayer };
        else if (groupIndex === 1) bounds.p1 = { min: startLayer, max: endLayer };
        else if (groupIndex === 2) bounds.p2 = { min: startLayer, max: endLayer };
        else if (groupIndex === 3) bounds.cert = { min: startLayer, max: endLayer };
    };

    processGroup(groups[0], 0);
    processGroup(groups[1], 1);
    processGroup(groups[2], 2);
    processGroup(groups[3], 3);

    // Sort Rows within layers for clean layout
    const layers: GraphNode[][] = [];
    allNodes.forEach(n => {
       if(!layers[n.layer]) layers[n.layer] = [];
       layers[n.layer].push(n);
    });

    layers.forEach(layerNodes => {
       if(!layerNodes) return;
       layerNodes.sort((a, b) => {
          // Weight: Prod=1, ICT=2, Dept=3, Cert=4
          const getWeight = (n: GraphNode) => {
             if (n.type === 'CERTIFICATE') return 4;
             const c = n.data as Capability;
             if (c.category === 'PRODUCTION') return 1;
             if (c.category === 'ICT') return 2;
             return 3;
          };
          return getWeight(a) - getWeight(b);
       });
       layerNodes.forEach((n, idx) => { n.row = idx; });
    });

    // Compute Coordinates
    allNodes.forEach(n => {
       n.x = n.layer * COL_WIDTH + OFFSET_X;
       n.y = n.row * ROW_HEIGHT + OFFSET_Y;
    });

    // Compute Edges
    const edges: {source: string, target: string}[] = [];
    const addEdge = (src: string, tgt: string) => {
       if(nodeIdMap.has(src) && nodeIdMap.has(tgt)) {
          edges.push({ source: src, target: tgt });
       }
    };

    CAPABILITIES.forEach(c => c.requiresCapabilities?.forEach(req => addEdge(req, c.id)));
    CERTIFICATES.forEach(c => c.requiresCapabilities?.forEach(req => addEdge(req, c.id)));

    const width = (currentCompactLayer) * COL_WIDTH + OFFSET_X; 
    const height = (Math.max(...layers.map(l => l?.length || 0)) * ROW_HEIGHT) + OFFSET_Y * 2;

    return { nodes: allNodes, edges, width, height, bounds };
  }, []);

  // Compute Live Status
  const { nodesWithStatus, posById } = useMemo(() => {
     const posMap = new Map<string, GraphNode>();
     const processedNodes = computedLayout.nodes.map(n => {
        let status: 'locked' | 'acquired' | 'available' = 'locked';
        if (n.type === 'CAPABILITY') {
           const cap = n.data as Capability;
           if (state.capabilities[cap.id]?.bought) status = 'acquired';
           else if (checkRequirements(cap, state).met) status = 'available';
        } else if (n.type === 'CERTIFICATE') {
           const cert = n.data as ExcellenceCertificate;
           if (state.certificates[cert.id]?.bought) status = 'acquired';
           else if (checkRequirements(cert, state).met) status = 'available';
        }
        const nodeWithStatus = { ...n, status };
        posMap.set(n.id, nodeWithStatus);
        return nodeWithStatus;
     });
     return { nodesWithStatus: processedNodes, posById: posMap };
  }, [computedLayout, state]);

  // Style Helpers
  const getNodeStyle = (n: GraphNode) => {
      if (n.type === 'CERTIFICATE') return { 
          borderColor: '#0773B4', 
          icon: <Award size={16} style={{ color: '#0773B4' }} />
      };
      const c = n.data as Capability;
      if (c.category === 'PRODUCTION') return {
          borderColor: '#22c55e', 
          icon: <Cog size={16} className="text-green-600" />
      };
      if (c.category === 'ICT') return {
          borderColor: '#eab308', 
          icon: <Cpu size={16} className="text-yellow-600" />
      };
      return {
          borderColor: '#94a3b8', 
          icon: <Briefcase size={16} className="text-slate-500" />
      };
  };

  const getSeparatorX = (layerIdx: number) => {
     return layerIdx * COL_WIDTH + OFFSET_X + NODE_W + (COL_WIDTH - NODE_W) / 2;
  };

  const { bounds } = computedLayout;

  return (
    <div className="h-full overflow-auto bg-slate-50 rounded-xl border border-slate-200 shadow-inner relative" style={{ minHeight: '600px' }}>
       {/* Legend - Absolute Positioning */}
       <div className="absolute top-4 left-4 bg-white/90 backdrop-blur p-3 rounded-lg border shadow z-20 pointer-events-none">
        <h2 className="font-bold text-slate-800 flex items-center gap-2"><MapIcon size={18}/> Tech Tree</h2>
        <div className="flex flex-col gap-2 text-xs mt-2">
          <div className="flex items-center gap-2"><div className="w-3 h-3 bg-blue-500 rounded-sm"></div> Acquired</div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 bg-white border-2 border-blue-400 rounded-sm"></div> Available</div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 bg-slate-100 border border-slate-300 rounded-sm"></div> Locked</div>
        </div>
      </div>

      <div className="relative" style={{ width: computedLayout.width, height: computedLayout.height }}>
         {/* Background Layer: Separators & Watermarks */}
         <div className="absolute inset-0 pointer-events-none">
            {/* Start / P1 Separator */}
            <div className="absolute top-0 bottom-0 border-r border-slate-300 border-dashed" 
                 style={{ left: getSeparatorX(bounds.start.max) }} />
            
            {/* P1 / P2 Separator */}
            <div className="absolute top-0 bottom-0 border-r border-slate-300 border-dashed" 
                 style={{ left: getSeparatorX(bounds.p1.max) }} />
            
            {/* P2 / Cert Separator */}
            <div className="absolute top-0 bottom-0 border-r border-slate-300 border-dashed" 
                 style={{ left: getSeparatorX(bounds.p2.max) }} />

            {/* Phase 1 Watermark */}
            {bounds.p1.max >= bounds.p1.min && (
                <div className="absolute top-8 font-black text-6xl text-slate-100 tracking-tighter select-none z-0"
                     style={{ 
                         left: (bounds.p1.min * COL_WIDTH + OFFSET_X), 
                         width: ((bounds.p1.max - bounds.p1.min + 1) * COL_WIDTH),
                         textAlign: 'center'
                     }}>
                    PHASE 1
                </div>
            )}

            {/* Phase 2 Watermark */}
            {bounds.p2.max >= bounds.p2.min && (
                <div className="absolute top-8 font-black text-6xl text-slate-100 tracking-tighter select-none z-0"
                     style={{ 
                         left: (bounds.p2.min * COL_WIDTH + OFFSET_X), 
                         width: ((bounds.p2.max - bounds.p2.min + 1) * COL_WIDTH),
                         textAlign: 'center'
                     }}>
                    PHASE 2
                </div>
            )}
         </div>

         {/* Edges Layer */}
         <svg className="absolute inset-0 pointer-events-none" width={computedLayout.width} height={computedLayout.height}>
            {computedLayout.edges.map((e, i) => {
               const src = posById.get(e.source);
               const tgt = posById.get(e.target);
               if (!src || !tgt) return null;

               // Correct edge coords: Source Right -> Target Left
               const x1 = src.x + NODE_W;
               const y1 = src.y + NODE_H / 2;
               const x2 = tgt.x;
               const y2 = tgt.y + NODE_H / 2;

               const dx = Math.max(40, (x2 - x1) * 0.5);
               const pathD = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
               
               const isHovered = hoveredEdge && hoveredEdge.source === e.source && hoveredEdge.target === e.target;
               const color = isHovered ? "#3b82f6" : "#cbd5e1"; 

               return (
                  <g key={i}>
                     <path 
                      d={pathD} 
                      stroke="transparent" 
                      strokeWidth="20" 
                      fill="none" 
                      className="pointer-events-auto cursor-pointer"
                      onMouseEnter={() => setHoveredEdge({source: e.source, target: e.target})}
                      onMouseLeave={() => setHoveredEdge(null)}
                    />
                    <path 
                      d={pathD} 
                      stroke={color} 
                      strokeWidth={isHovered ? 3 : 2} 
                      fill="none" 
                      markerEnd="url(#arrowhead)"
                    />
                  </g>
               );
            })}
             <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                  <polygon points="0 0, 10 3.5, 0 7" fill="#cbd5e1" />
                </marker>
             </defs>
         </svg>

         {/* Nodes Layer */}
         {nodesWithStatus.map(node => {
            const { borderColor, icon } = getNodeStyle(node);
            const isAcquired = node.status === 'acquired';
            const isAvailable = node.status === 'available';
            const isEdgeHovered = hoveredEdge && (hoveredEdge.source === node.id || hoveredEdge.target === node.id);

            let bgClass = 'bg-slate-100 text-slate-400 opacity-90'; // Locked
            if (isAcquired) {
                if (node.type === 'CERTIFICATE') bgClass = 'bg-[#F0F9FF] text-[#0773B4] shadow-md';
                else bgClass = 'bg-blue-100 text-blue-900 shadow-md';
            } else if (isAvailable) {
                bgClass = 'bg-white text-slate-800 shadow-sm hover:scale-105 cursor-pointer';
            }

            if (isEdgeHovered) bgClass += ' ring-2 ring-blue-400 scale-105 z-10';

            return (
               <div 
                 key={node.id}
                 className={`absolute p-2 rounded-lg border-2 flex flex-col transition-all z-10 ${bgClass}`}
                 style={{ 
                    left: node.x, 
                    top: node.y, 
                    width: NODE_W, 
                    height: NODE_H,
                    borderColor: isAcquired ? (node.type === 'CERTIFICATE' ? '#0773B4' : '#3b82f6') : (isAvailable ? '#60a5fa' : borderColor)
                 }}
               >
                  <div 
                    className="absolute inset-0 rounded-lg border-2 pointer-events-none" 
                    style={{ borderColor: borderColor, opacity: isAcquired || isAvailable ? 1 : 0.4 }} 
                  />

                  <div className="flex justify-between items-start mb-1 relative z-10">
                     <div className="flex items-center gap-1">
                        {icon}
                        <span className="text-[9px] font-bold uppercase tracking-wider opacity-60">
                            {node.type === 'CERTIFICATE' ? 'Cert' : (node.data as Capability).category.substring(0,4)}
                        </span>
                     </div>
                     <button 
                        onClick={(e) => { e.stopPropagation(); onOpenWiki(node.id, node.type === 'CERTIFICATE' ? 'CERT' : 'CAP'); }}
                        className="p-1 -mt-1 -mr-1 rounded-full hover:bg-black/10 text-current opacity-50 hover:opacity-100 transition"
                        title="Wiki"
                     >
                        <BookOpen size={12} />
                     </button>
                  </div>
                  
                  <div className="text-[11px] font-bold leading-tight line-clamp-2 px-1 relative z-10 flex-1 flex items-center justify-center text-center">
                     {node.data.name}
                  </div>

                  <div className="flex justify-center mt-1 relative z-10">
                     {isAcquired && <CheckCircle2 size={14} className="text-current" />}
                     {node.status === 'locked' && <Lock size={12} className="opacity-50" />}
                     {isAvailable && <Zap size={12} className="text-yellow-500 fill-yellow-500" />}
                  </div>
               </div>
            );
         })}
      </div>
    </div>
  );
};

interface CertificatesViewProps {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
  onOpenWiki: (id: string, type: 'CERT') => void;
}

const CertificatesView: React.FC<CertificatesViewProps> = ({ state, setState, onOpenWiki }) => {
  const toggleCert = (id: string) => {
    const isBuying = !state.certificates[id]?.bought;
    
    if (isBuying) {
       const cert = CERTIFICATES.find(c => c.id === id);
       if (cert) {
         const reqCheck = checkRequirements(cert, state);
         if (!reqCheck.met) {
            alert(`Cannot acquire ${cert.name}.\n\nReason: ${reqCheck.reason}`);
            return;
         }
       }
    }

    setState(prev => {
      const exists = prev.certificates[id];
      if (exists) {
        const next = { ...prev.certificates };
        delete next[id];
        return { ...prev, certificates: next };
      }
      return { ...prev, certificates: { ...prev.certificates, [id]: { bought: true } } };
    });
  };

  return (
    <div className="space-y-6 pb-20">
      <header>
        <div className="flex items-center gap-3">
             <div className="p-2 bg-[#F0F9FF] rounded-lg text-[#0773B4]"><Award size={28}/></div>
             <div>
                <h2 className="text-2xl font-bold text-slate-800">Excellence Certificates</h2>
                <p className="text-slate-500">Achieve recognition for your I4.0 progress.</p>
             </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {CERTIFICATES.map(cert => {
          const isBought = state.certificates[cert.id]?.bought;
          const reqCheck = checkRequirements(cert, state);

          return (
            <div key={cert.id} className={`relative p-6 rounded-xl border-2 transition ${isBought ? 'bg-[#F0F9FF] border-[#0773B4]' : 'bg-white border-slate-200'}`}>
              <div className="absolute top-4 right-4 flex items-center gap-2">
                 <button 
                  onClick={(e) => { e.stopPropagation(); onOpenWiki(cert.id, 'CERT'); }} 
                  className="text-slate-300 hover:text-[#0773B4] transition p-1"
                  title="View in Wiki"
                 >
                    <BookOpen size={20} />
                 </button>
                 <Award size={24} className={isBought ? 'text-[#0773B4]' : 'text-slate-200'} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 pr-12">{cert.name}</h3>
              <div className="mt-4 space-y-2 text-sm text-slate-600">
                <div className="flex justify-between">
                  <span>Cost</span>
                  <span className="font-bold">{formatMoney(cert.cost)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Victory Points</span>
                  <span className="font-bold">{cert.victoryPoints}</span>
                </div>
              </div>
              
              {(cert.requiresCapabilitiesText || cert.requiresTracksText) && (
                 <div className="mt-3 text-xs bg-slate-50 p-2 rounded text-slate-500">
                    {cert.requiresCapabilitiesText && <div className="mb-1"><span className="font-bold">Req:</span> {cert.requiresCapabilitiesText}</div>}
                    {cert.requiresTracksText && <div><span className="font-bold">Req:</span> {cert.requiresTracksText}</div>}
                 </div>
              )}

              {isBought ? (
                <button
                  onClick={() => toggleCert(cert.id)}
                  className="w-full mt-6 py-2 rounded-lg font-bold text-sm bg-[#0773B4] text-white transition hover:bg-sky-700"
                >
                  Acquired
                </button>
              ) : (
                <div>
                  <button
                    onClick={() => toggleCert(cert.id)}
                    className={`w-full mt-6 py-2 rounded-lg font-bold text-sm transition flex items-center justify-center gap-2 ${
                      reqCheck.met 
                        ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' 
                        : 'bg-slate-50 text-slate-400 opacity-75 cursor-not-allowed'
                    }`}
                  >
                    {!reqCheck.met && <Lock size={14} />} Acquire Certificate
                  </button>
                   {!reqCheck.met && reqCheck.reason && (
                    <div className="mt-2 text-[10px] text-red-500 flex items-center gap-1 justify-center font-medium">
                      <AlertCircle size={10} /> {reqCheck.reason}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface WikiTarget {
  id: string;
  type: 'OBJ' | 'CAP' | 'CERT' | 'COMP';
}

const WikiView = ({ initialTarget }: { initialTarget: WikiTarget | null }) => {
  const [tab, setTab] = useState<'OBJ' | 'CAP' | 'CERT' | 'COMP'>('CAP');
  const [searchTerm, setSearchTerm] = useState('');
  const [phaseFilter, setPhaseFilter] = useState<number | 'ALL'>('ALL');

  // Handle deep linking from other views
  useEffect(() => {
    if (initialTarget) {
      setTab(initialTarget.type);
      const item = 
        initialTarget.type === 'CAP' ? CAPABILITIES.find(c => c.id === initialTarget.id) :
        initialTarget.type === 'CERT' ? CERTIFICATES.find(c => c.id === initialTarget.id) :
        initialTarget.type === 'OBJ' ? OBJECTIVES.find(o => o.id === initialTarget.id) :
        null;
      
      if (item) {
        setSearchTerm(item.name);
      } else if (initialTarget.type === 'COMP') {
         // Special handling for courses which don't have global IDs
         const parts = initialTarget.id.split('_');
         if (parts.length === 2) {
            const track = parts[0] as TrackType;
            const level = parseInt(parts[1]);
            const trackLevels = TRACKS[track] as TrackLevel[];
            const course = trackLevels?.find(l => l.level === level);
            if (course?.courseTitle) setSearchTerm(course.courseTitle);
         }
      }
    }
  }, [initialTarget]);

  // Handle filtering
  const filteredCapabilities = useMemo(() => {
    return CAPABILITIES.filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPhase = phaseFilter === 'ALL' || c.phaseAvailable === phaseFilter;
      return matchesSearch && matchesPhase;
    });
  }, [searchTerm, phaseFilter]);

  const filteredCertificates = useMemo(() => {
    return CERTIFICATES.filter(c => {
       return c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.id.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [searchTerm]);

  const filteredObjectives = useMemo(() => {
    return OBJECTIVES.filter(o => {
       return o.name.toLowerCase().includes(searchTerm.toLowerCase()) || o.id.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [searchTerm]);

  const filteredCompetencies = useMemo((): TrackLevel[] => {
     const allCourses = (Object.values(TRACKS) as TrackLevel[][]).flat().filter(l => l.courseTitle);
     return allCourses.filter(c => c.courseTitle!.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [searchTerm]);

  const renderContent = () => {
    switch(tab) {
      case 'CAP':
        if (filteredCapabilities.length === 0) return <div className="text-slate-400 italic py-10 text-center">No capabilities found matching filters.</div>;
        return filteredCapabilities.map(c => (
           <div key={c.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
             <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-start">
               <div>
                  <h3 className="font-bold text-slate-900">{c.name}</h3>
                  <span className="text-xs uppercase font-bold text-slate-500">{c.category} &bull; Phase {c.phaseAvailable}</span>
               </div>
               <span className="text-xs px-2 py-1 rounded bg-slate-200 font-mono">{c.id}</span>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-[30%_70%] divide-y md:divide-y-0 md:divide-x border-slate-100">
               {/* Game Info */}
               <div className="p-4 space-y-3 text-sm bg-slate-50/30">
                  <h4 className="text-xs font-bold text-slate-400 uppercase">Game Stats</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex justify-between"><span>Cost:</span> <span className="font-mono font-bold">{formatMoney(c.cost)}</span></div>
                    <div className="flex justify-between"><span>Maint:</span> <span className="font-mono font-bold">{formatMoney(c.maintenanceCost)}</span></div>
                    <div className="flex justify-between"><span>CP:</span> <span className="font-mono font-bold">{c.productionCapacity}</span></div>
                    <div className="flex justify-between"><span>VP:</span> <span className="font-mono font-bold">{c.victoryPoints}</span></div>
                  </div>
                  {c.workerSlots && c.workerSlots.length > 0 && (
                     <div>
                       <div className="text-slate-500 text-xs mb-1">Workers Required:</div>
                       <div className="flex gap-1 flex-wrap">
                         {c.workerSlots.map((s, i) => (
                           <div key={i} className="text-xs bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">Level {s.minLevel}+</div>
                         ))}
                       </div>
                     </div>
                  )}
                  {(c.requiresCapabilitiesText || c.requiresTracksText) && (
                     <div className="text-xs bg-red-50 text-red-700 p-2 rounded">
                        {c.requiresCapabilitiesText && <div>Req Cap: {c.requiresCapabilitiesText}</div>}
                        {c.requiresTracksText && <div>Req Track: {c.requiresTracksText}</div>}
                     </div>
                  )}
               </div>
               
               {/* Lore/Wiki */}
               <div className="p-4 space-y-3 text-sm">
                  <h4 className="text-xs font-bold text-slate-400 uppercase">Description & Lore</h4>
                  <p className="text-slate-700">{c.description || "No detailed description available in the database."}</p>
                  
                  {c.realLifeApplication && (
                    <div>
                       <div className="font-bold text-slate-800 text-xs mb-1">Real-life Application</div>
                       <p className="text-slate-600 italic">{c.realLifeApplication}</p>
                    </div>
                  )}
                  {(!c.realLifeApplication) && <p className="text-slate-400 text-xs italic">Real-life application content coming soon.</p>}

                  {c.resources && c.resources.length > 0 && (
                    <div>
                       <div className="font-bold text-slate-800 text-xs mb-1">Further Resources</div>
                       <ul className="list-disc pl-4 space-y-1">
                         {c.resources.map((r, i) => (
                           <li key={i}><a href={r.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex items-center gap-1">{r.label} <ExternalLink size={10}/></a></li>
                         ))}
                       </ul>
                    </div>
                  )}
               </div>
             </div>
           </div>
        ));
      
      case 'CERT':
        if (filteredCertificates.length === 0) return <div className="text-slate-400 italic py-10 text-center">No certificates found matching filters.</div>;
        return filteredCertificates.map(c => (
           <div key={c.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
             <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-start">
               <div>
                  <h3 className="font-bold text-slate-900">{c.name}</h3>
                  <span className="text-xs uppercase font-bold text-[#0773B4]">Certificate</span>
               </div>
               <span className="text-xs px-2 py-1 rounded bg-slate-200 font-mono">{c.id}</span>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-[30%_70%] divide-y md:divide-y-0 md:divide-x border-slate-100">
               {/* Game Info */}
               <div className="p-4 space-y-3 text-sm bg-slate-50/30">
                  <h4 className="text-xs font-bold text-slate-400 uppercase">Game Stats</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex justify-between"><span>Cost:</span> <span className="font-mono font-bold">{formatMoney(c.cost)}</span></div>
                    <div className="flex justify-between"><span>VP:</span> <span className="font-mono font-bold">{c.victoryPoints}</span></div>
                    {c.maintenanceCost && <div className="flex justify-between"><span>Maint:</span> <span className="font-mono font-bold">{formatMoney(c.maintenanceCost)}</span></div>}
                  </div>
                  {(c.requiresCapabilitiesText || c.requiresTracksText) && (
                     <div className="text-xs bg-red-50 text-red-700 p-2 rounded">
                        {c.requiresCapabilitiesText && <div>Req Cap: {c.requiresCapabilitiesText}</div>}
                        {c.requiresTracksText && <div>Req Track: {c.requiresTracksText}</div>}
                     </div>
                  )}
               </div>
               
               {/* Lore/Wiki */}
               <div className="p-4 space-y-3 text-sm">
                  <h4 className="text-xs font-bold text-slate-400 uppercase">Description & Lore</h4>
                  <p className="text-slate-700">{c.description || "Achieving this certificate demonstrates a commitment to Industry 4.0 excellence in this specific domain."}</p>
                  
                  {c.realLifeApplication && (
                    <div>
                       <div className="font-bold text-slate-800 text-xs mb-1">Real-life Application</div>
                       <p className="text-slate-600 italic">{c.realLifeApplication}</p>
                    </div>
                  )}
               </div>
             </div>
           </div>
        ));

      case 'OBJ':
        if (filteredObjectives.length === 0) return <div className="text-slate-400 italic py-10 text-center">No objectives found matching filters.</div>;
        return filteredObjectives.map(o => (
           <div key={o.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
             <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-start">
               <div>
                  <h3 className="font-bold text-slate-900">{o.name}</h3>
                  <div className="flex gap-2 mt-1">
                     {o.tags.map(t => <span key={t} className="text-[10px] uppercase tracking-wider font-bold text-slate-500 bg-slate-200 px-2 py-0.5 rounded">{t}</span>)}
                  </div>
               </div>
               <span className="text-xs px-2 py-1 rounded bg-slate-200 font-mono">{o.id}</span>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-[30%_70%] divide-y md:divide-y-0 md:divide-x border-slate-100">
               {/* Game Info */}
               <div className="p-4 space-y-3 text-sm bg-slate-50/30">
                  <h4 className="text-xs font-bold text-slate-400 uppercase">Game Stats</h4>
                  <div className="space-y-1">
                    {o.victoryPointsMain && <div>Main Objective VP: <span className="font-bold">{o.victoryPointsMain}</span></div>}
                    {o.victoryPointsSecondary && <div>Secondary Objective VP: <span className="font-bold">{o.victoryPointsSecondary}</span></div>}
                  </div>
               </div>
               
               {/* Lore/Wiki */}
               <div className="p-4 space-y-3 text-sm">
                  <h4 className="text-xs font-bold text-slate-400 uppercase">Description & Lore</h4>
                  <p className="text-slate-700">{o.description}</p>
                  
                  {o.realLifeApplication && (
                    <div>
                       <div className="font-bold text-slate-800 text-xs mb-1">Real-life Application</div>
                       <p className="text-slate-600 italic">{o.realLifeApplication}</p>
                    </div>
                  )}
               </div>
             </div>
           </div>
        ));

      case 'COMP':
        if (filteredCompetencies.length === 0) return <div className="text-slate-400 italic py-10 text-center">No competencies found matching filters.</div>;
        return filteredCompetencies.map((c, i) => (
           <div key={i} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
             <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-start">
               <div>
                  <h3 className="font-bold text-slate-900">{c.courseTitle}</h3>
                  <span className="text-xs uppercase font-bold text-slate-500">{c.track} &bull; Level {c.level}</span>
               </div>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-[30%_70%] divide-y md:divide-y-0 md:divide-x border-slate-100">
               {/* Game Info */}
               <div className="p-4 space-y-3 text-sm bg-slate-50/30">
                  <h4 className="text-xs font-bold text-slate-400 uppercase">Game Stats</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between"><span>Unlock Cost:</span> <span className="font-mono font-bold">{formatMoney(c.cost)}</span></div>
                    {c.victoryPointsBonus && <div className="flex justify-between"><span>VP Bonus:</span> <span className="font-mono font-bold">{c.victoryPointsBonus}</span></div>}
                    {c.productionCapacityBonus && <div className="flex justify-between"><span>CP Bonus:</span> <span className="font-mono font-bold">{c.productionCapacityBonus}</span></div>}
                    {c.maintenanceDiscount && <div className="flex justify-between"><span>Maint Discount:</span> <span className="font-mono font-bold">{formatMoney(c.maintenanceDiscount)}</span></div>}
                  </div>
               </div>
               
               {/* Lore/Wiki */}
               <div className="p-4 space-y-3 text-sm">
                  <h4 className="text-xs font-bold text-slate-400 uppercase">Description & Lore</h4>
                  <p className="text-slate-700">{c.wikiDescription || c.benefits}</p>
               </div>
             </div>
           </div>
        ));
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Knowledge Base</h2>
           <p className="text-slate-500">Wiki and Reference for Industry 4.0 concepts.</p>
        </div>
        
        {/* Search & Filter Bar */}
        <div className="flex flex-col md:flex-row gap-2">
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                 type="text" 
                 placeholder="Search Wiki..." 
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
                 className="pl-9 pr-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full md:w-64"
              />
           </div>
           
           {tab === 'CAP' && (
             <div className="flex items-center gap-2 bg-white border border-slate-300 rounded-lg px-3 py-2">
                <Filter size={14} className="text-slate-400" />
                <select 
                   value={phaseFilter} 
                   onChange={(e) => setPhaseFilter(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))}
                   className="text-sm bg-transparent outline-none text-slate-700 font-medium"
                >
                   <option value="ALL">All Phases</option>
                   <option value={1}>Phase 1</option>
                   <option value={2}>Phase 2</option>
                   <option value={3}>Phase 3</option>
                </select>
             </div>
           )}
        </div>
      </header>

      <div className="flex gap-2 border-b border-slate-200 mb-6 overflow-x-auto">
         {(['CAP', 'CERT', 'OBJ', 'COMP'] as const).map(t => (
            <button
               key={t}
               onClick={() => { setTab(t); setSearchTerm(''); }}
               className={`px-4 py-2 text-sm font-bold border-b-2 transition whitespace-nowrap ${tab === t ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              {t === 'CAP' ? 'Capabilities' : t === 'CERT' ? 'Certificates' : t === 'OBJ' ? 'Objectives' : 'Competencies'}
            </button>
         ))}
      </div>

      <div className="space-y-4">
        {renderContent()}
      </div>
    </div>
  );
};

const MyFactoryView = ({ state, setState }: { state: AppState, setState: React.Dispatch<React.SetStateAction<AppState>> }) => {
  const boughtCapabilities = CAPABILITIES.filter(c => state.capabilities[c.id]?.bought);
  const boughtCertificates = CERTIFICATES.filter(c => state.certificates[c.id]?.bought);
  const activeObjectives = OBJECTIVES.filter(o => state.objectives[o.id]?.pursuing);

  const getDepartmentCaps = (dept: CapabilityCategory) => boughtCapabilities.filter(c => c.category === dept);

  // Logic to find unlocked courses/tools
  const unlockedCourses = useMemo(() => {
     const courses: TrackLevel[] = [];
     (Object.keys(TRACKS) as TrackType[]).forEach(t => {
        const currentLevel = state.tracks[t];
        const trackLevels = TRACKS[t];
        trackLevels.forEach(lvl => {
           if (lvl.level <= currentLevel && lvl.isCourseOrTool) {
              courses.push(lvl);
           }
        });
     });
     return courses;
  }, [state.tracks]);

  // Handler for Support/Department worker assignment
  const assignWorkerToSlot = (capId: string, slotIdx: number, type: WorkerType | null) => {
    setState(prev => {
      const capState = prev.capabilities[capId] || { bought: true, assignedSlots: {} };
      const newSlots = { ...capState.assignedSlots };
      
      if (type === null) {
        delete newSlots[slotIdx];
      } else {
        newSlots[slotIdx] = type;
      }

      return {
        ...prev,
        capabilities: {
          ...prev.capabilities,
          [capId]: {
            ...capState,
            assignedSlots: newSlots
          }
        }
      };
    });
  };

  return (
    <div className="h-full flex flex-col gap-4 pb-20">
      <header className="flex justify-between items-center px-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">My Factory</h2>
          <p className="text-slate-500">Overview of your current configuration.</p>
        </div>
      </header>
      
      {/* Lanes Container - Horizontal Scroll on Desktop */}
      <div className="flex-1 overflow-x-auto">
        <div className="flex flex-col md:flex-row gap-4 min-w-[320px] md:min-w-max h-full">
          
          {/* Objectives & Certificates Lane */}
          <div className="w-full md:w-72 flex flex-col gap-4 h-full">
             <div className="bg-slate-100 rounded-xl p-3 flex flex-col gap-3 flex-1 overflow-y-auto max-h-[50%]">
                <h3 className="font-bold text-slate-600 text-sm uppercase tracking-wider sticky top-0 bg-slate-100 py-2 z-10 flex items-center gap-2">
                    <Target size={16}/> Objectives
                </h3>
                {activeObjectives.length === 0 && <div className="text-xs text-slate-400 text-center italic mt-4">No active objectives</div>}
                {activeObjectives.map(o => (
                  <div key={o.id} className="bg-white p-3 rounded shadow-sm border-l-4 border-blue-500 shrink-0">
                     <div className="text-sm font-bold">{o.name}</div>
                     {state.objectives[o.id]?.achieved && <div className="text-xs text-green-600 font-bold mt-1 flex items-center gap-1"><CheckCircle2 size={10}/> Achieved</div>}
                  </div>
                ))}
             </div>
             
             {/* Updated Certificate Lane Style */}
             <div className="rounded-xl p-3 overflow-y-auto border border-blue-100 flex-1 max-h-[50%]" style={{ backgroundColor: '#DCEAF7' }}>
                 <h3 className="font-bold text-sm uppercase tracking-wider mb-2 sticky top-0 z-10 flex items-center gap-2" style={{ backgroundColor: '#DCEAF7', color: '#0773B4' }}>
                     <Award size={16}/> Certificates
                 </h3>
                 {boughtCertificates.map(c => (
                    <div key={c.id} className="bg-white p-2 rounded shadow-sm mb-2 text-sm font-medium flex items-center gap-2 shrink-0">
                      <Award size={14} className="text-[#0773B4]" /> <span style={{ color: '#0773B4' }}>{c.name}</span>
                    </div>
                 ))}
                 {boughtCertificates.length === 0 && <div className="text-xs italic" style={{ color: '#0773B4', opacity: 0.6 }}>No certificates</div>}
              </div>
          </div>

          {/* Production Lane */}
          <div className="w-full md:w-80 bg-green-50 rounded-xl p-3 flex flex-col gap-3 h-full overflow-y-auto border border-green-100">
            <h3 className="font-bold text-green-700 text-sm uppercase tracking-wider sticky top-0 bg-green-50 py-2 z-10 flex items-center gap-2">
                <Cog size={16} /> Production Floor
            </h3>
            {getDepartmentCaps('PRODUCTION').length === 0 && <div className="text-xs text-green-700/50 text-center italic mt-10">Empty Production Floor</div>}
            {getDepartmentCaps('PRODUCTION').map(c => {
               const assigned = state.capabilities[c.id]?.assignedSlots || {};
               return (
                <div key={c.id} className="bg-white p-3 rounded shadow-sm border-l-4 border-green-500 relative shrink-0">
                   <div className="text-sm font-bold pr-16">{c.name}</div>
                   <div className="flex gap-1 mt-2">
                     {c.workerSlots.map((slot, idx) => {
                       const hasWorker = !!assigned[idx];
                       return (
                          <div 
                            key={idx} 
                            className={`w-3 h-3 rounded-full border border-slate-100 ${hasWorker ? 'bg-green-500' : 'bg-red-100'}`}
                            title={hasWorker ? 'Staffed' : 'Empty'}
                          />
                       );
                     })}
                   </div>
                   {c.productionCapacity > 0 && <div className="absolute top-2 right-2 text-xs font-bold text-green-600">CP: {c.productionCapacity}</div>}
                </div>
               );
            })}
          </div>

          {/* ICT Lane */}
          <div className="w-full md:w-72 bg-yellow-50 rounded-xl p-3 flex flex-col gap-3 h-full overflow-y-auto border border-yellow-100">
            <h3 className="font-bold text-yellow-700 text-sm uppercase tracking-wider sticky top-0 bg-yellow-50 py-2 z-10 flex items-center gap-2">
                <Cpu size={16} /> ICT Dept
            </h3>
             {getDepartmentCaps('ICT').length === 0 && <div className="text-xs text-yellow-700/50 text-center italic mt-10">No ICT capabilities</div>}
             {getDepartmentCaps('ICT').map(c => {
               const assigned = state.capabilities[c.id]?.assignedSlots || {};
               return (
                <div key={c.id} className="bg-white p-3 rounded shadow-sm border-l-4 border-yellow-500 relative shrink-0">
                   <div className="text-sm font-bold pr-16">{c.name}</div>
                   <div className="flex gap-1 mt-2">
                       {c.workerSlots.map((slot, idx) => {
                         const hasWorker = !!assigned[idx];
                         return (
                            <div 
                              key={idx} 
                              className={`w-3 h-3 rounded-full border border-slate-100 ${hasWorker ? 'bg-yellow-500' : 'bg-red-100'}`}
                              title={hasWorker ? 'Staffed' : 'Empty'}
                            />
                         );
                       })}
                     </div>
                     {c.productionCapacity > 0 && <div className="absolute top-2 right-2 text-xs font-bold text-yellow-600">CP: {c.productionCapacity}</div>}
                </div>
               );
             })}
          </div>

           {/* Support & Competencies Column */}
           <div className="w-full md:w-72 flex flex-col gap-4 h-full">
              <div className="flex-1 bg-slate-100 rounded-xl p-3 overflow-y-auto max-h-[50%]">
                 <h3 className="font-bold text-slate-600 text-sm uppercase tracking-wider mb-2 sticky top-0 bg-slate-100 z-10 flex items-center gap-2">
                    <Briefcase size={16} /> Support
                 </h3>
                 {getDepartmentCaps('DEPARTMENT').map(c => {
                    const assigned = state.capabilities[c.id]?.assignedSlots || {};
                    return (
                      <div 
                        key={c.id} 
                        className="bg-white p-2 rounded shadow-sm mb-2 text-sm font-medium border-l-4 shrink-0 relative"
                        style={{ borderLeftColor: c.customColor || '#94a3b8' }}
                      >
                        <div className="mb-2">{c.name}</div>
                        <div className="flex gap-1 justify-end">
                           {c.workerSlots.map((slot, idx) => (
                              <StaticWorkerIndicator 
                                  key={idx}
                                  minLevel={slot.minLevel}
                                  assignedType={assigned[idx] || null}
                              />
                           ))}
                        </div>
                      </div>
                    );
                 })}
                 {getDepartmentCaps('DEPARTMENT').length === 0 && <div className="text-xs text-slate-400 italic">No departments</div>}
              </div>
              
              <div className="flex-1 rounded-xl p-3 overflow-y-auto border max-h-[50%]" style={{ backgroundColor: '#EE633E15', borderColor: '#EE633E30' }}>
                 <h3 className="font-bold text-sm uppercase tracking-wider mb-2 sticky top-0 z-10 flex items-center gap-2" style={{ color: '#EE633E', backgroundColor: '#FFF0ED' }}>
                     <TrendingUp size={16}/> Competencies
                 </h3>
                 {unlockedCourses.length === 0 && <div className="text-xs opacity-50 italic" style={{ color: '#EE633E' }}>No competencies</div>}
                 {unlockedCourses.map((c, i) => (
                   <div key={i} className="bg-white p-2 rounded shadow-sm mb-2 border-l-4 shrink-0" style={{ borderLeftColor: '#EE633E' }}>
                      <div className="text-[9px] font-bold text-slate-400 mb-0.5">{c.track} - LVL {c.level}</div>
                      <div className="text-sm font-bold text-slate-800">{c.courseTitle || c.benefits.split('\n')[0]}</div>
                   </div>
                 ))}
              </div>
           </div>

        </div>
      </div>
    </div>
  );
};

const SummaryPanel = ({ state }: { state: AppState }) => {
  const [isOpen, setIsOpen] = useState(false);
  const stats = useMemo(() => calculateFactoryStats(state), [state]);

  const renderWorkerStat = (label: string, assigned: number, total: number, colorClass: string) => (
    <div className="flex justify-between items-center group relative cursor-help">
      <span className="text-xs font-bold text-slate-600 uppercase border-b border-dashed border-slate-300">{label}</span>
      <span className={`font-mono font-bold text-sm bg-white px-2 py-0.5 rounded border ${assigned > total ? 'text-red-600 border-red-300 bg-red-50' : 'text-slate-700'}`}>
        {assigned} <span className="text-slate-400 mx-1">/</span> {total}
      </span>
      <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block bg-slate-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap z-50">
        Assigned / Available
      </div>
    </div>
  );

  return (
    <>
      <div className={`fixed bottom-20 right-4 z-40 transition-transform duration-300 ${isOpen ? 'translate-x-[150%]' : 'translate-x-0'}`}>
         <button 
           onClick={() => setIsOpen(true)}
           className="bg-slate-900 text-white p-3 rounded-full shadow-lg hover:scale-110 transition flex items-center gap-2"
         >
           <Activity size={20} />
           <span className="font-bold text-sm pr-1">Stats</span>
         </button>
      </div>

      <div className={`fixed inset-y-0 right-0 w-80 bg-white shadow-2xl transform transition duration-300 z-50 p-6 flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'} overflow-y-auto`}>
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-xl font-bold">Factory Summary</h2>
          <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-slate-100 rounded">
            <X size={24} />
          </button>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
             <div className="text-slate-500 text-sm mb-1">Production Capacity</div>
             <div className="text-3xl font-bold text-slate-800 flex items-center gap-2">
               <Cog className="text-green-500" /> {stats.cp}
             </div>
             <div className="text-xs text-slate-400 mt-2">Only working capabilities count.</div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
             <div className="text-slate-500 text-sm mb-1">Total Maintenance</div>
             <div className="text-3xl font-bold text-slate-800 flex items-center gap-2">
               <Wrench className="text-red-500" /> {formatMoney(stats.mnt)}
             </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
             <div className="text-slate-500 text-sm mb-1">Est. Victory Points</div>
             <div className="text-3xl font-bold text-slate-800 flex items-center gap-2">
               <Star className="text-yellow-500" /> {stats.vp}
             </div>
             <div className="text-xs text-slate-400 mt-2">Includes Certificates & Working Caps & Objectives.</div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
             <div className="text-slate-500 text-sm mb-3 flex items-center justify-between">
                <span>Workforce Supply</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">Assigned / Avail</span>
             </div>
             <div className="space-y-3">
               {renderWorkerStat('W1 Technical', stats.workersAssigned['W1_TECHNICAL'], stats.workforceAvailable['W1_TECHNICAL'], 'bg-orange-100')}
               {renderWorkerStat('W2 Graduated', stats.workersAssigned['W2_GRADUATED'], stats.workforceAvailable['W2_GRADUATED'], 'bg-slate-200')}
               {renderWorkerStat('W3 Expert', stats.workersAssigned['W3_EXPERT'], stats.workforceAvailable['W3_EXPERT'], 'bg-yellow-100')}
             </div>
             { (stats.workersAssigned['W1_TECHNICAL'] > stats.workforceAvailable['W1_TECHNICAL'] || 
                stats.workersAssigned['W2_GRADUATED'] > stats.workforceAvailable['W2_GRADUATED'] ||
                stats.workersAssigned['W3_EXPERT'] > stats.workforceAvailable['W3_EXPERT']) && (
                <div className="mt-3 text-xs text-red-500 flex items-center gap-1 font-bold bg-red-50 p-2 rounded">
                   <AlertCircle size={14} /> Overstaffed! Check supply.
                </div>
             )}
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
             <div className="text-slate-500 text-sm mb-2">Competencies Tracks</div>
             <div className="grid grid-cols-3 gap-2">
                <div className="bg-red-800 text-white p-2 rounded-lg text-center">
                   <div className="text-[9px] uppercase opacity-70 mb-1">Tech</div>
                   <div className="font-bold text-lg">{state.tracks.TECHNOLOGY}</div>
                </div>
                <div className="bg-blue-900 text-white p-2 rounded-lg text-center">
                   <div className="text-[9px] uppercase opacity-70 mb-1">People</div>
                   <div className="font-bold text-lg">{state.tracks.PEOPLE}</div>
                </div>
                <div className="bg-green-900 text-white p-2 rounded-lg text-center">
                   <div className="text-[9px] uppercase opacity-70 mb-1">Ops</div>
                   <div className="font-bold text-lg">{state.tracks.OPERATIONS}</div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </>
  );
};

const NavItem = ({ 
  active, 
  icon: Icon, 
  label, 
  onClick 
}: { 
  active: boolean, 
  icon: React.ElementType, 
  label: string, 
  onClick: () => void 
}) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center justify-center py-2 px-1 w-full md:w-auto md:px-4 md:py-3 md:flex-row md:justify-start md:gap-3 rounded-lg transition
      ${active ? 'text-blue-600 bg-blue-50' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}
    `}
  >
    <Icon size={24} strokeWidth={active ? 2.5 : 2} />
    <span className="text-[10px] md:text-sm font-medium mt-1 md:mt-0">{label}</span>
  </button>
);

export default function App() {
  const { state, setState, loaded } = useGameState();
  const [view, setView] = useState<'WELCOME' | 'HOME' | 'OBJ' | 'CAP' | 'TRACK' | 'CERT' | 'TECH' | 'FACTORY' | 'WIKI' | 'WORKERS' | 'NET_INCOME' | 'VICTORY'>('WELCOME');
  const [wikiTarget, setWikiTarget] = useState<WikiTarget | null>(null);

  useEffect(() => {
    if (loaded && state.hasSeenWelcome) {
      if (view === 'WELCOME') setView('HOME'); 
    }
  }, [loaded, state.hasSeenWelcome]);

  const handleStart = (team: TeamProfile) => {
    setState(prev => ({ ...prev, team, hasSeenWelcome: true }));
    setView('HOME');
  };

  const handleOpenWiki = (id: string, type: 'OBJ' | 'CAP' | 'CERT' | 'COMP') => {
    setWikiTarget({ id, type });
    setView('WIKI');
  };

  if (!loaded) return null;

  if (!state.hasSeenWelcome) {
    return <WelcomeScreen onStart={handleStart} />;
  }

  const renderView = () => {
    switch(view) {
      case 'HOME': return <HomeView onNavigate={setView} state={state} />;
      case 'OBJ': return <ObjectivesView state={state} setState={setState} onOpenWiki={handleOpenWiki} />;
      case 'CAP': return <CapabilitiesView state={state} setState={setState} onOpenWiki={handleOpenWiki} />;
      case 'TRACK': return <TracksView state={state} setState={setState} onOpenWiki={handleOpenWiki} />;
      case 'CERT': return <CertificatesView state={state} setState={setState} onOpenWiki={handleOpenWiki} />;
      case 'TECH': return <TechTreeView state={state} onOpenWiki={handleOpenWiki} />;
      case 'FACTORY': return <MyFactoryView state={state} setState={setState} />;
      case 'WORKERS': return <WorkersView state={state} setState={setState} />;
      case 'NET_INCOME': return <NetIncomeView state={state} setState={setState} />;
      case 'VICTORY': return <VictoryPointsView state={state} setState={setState} />;
      case 'WIKI': return <WikiView initialTarget={wikiTarget} />;
      default: return <HomeView onNavigate={setView} state={state} />;
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-slate-50 text-slate-900 font-sans">
      <nav className="bg-white border-r border-slate-200 hidden md:flex flex-col w-64 p-4 z-20 shadow-sm">
        <div className="mb-8 px-2">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: state.team.color }} />
            <h1 className="font-bold text-lg truncate">{state.team.name}</h1>
          </div>
          <p className="text-xs text-slate-500">I4.0 Board Game</p>
        </div>
        
        <div className="space-y-1 flex-1">
          <NavItem active={view === 'HOME'} onClick={() => setView('HOME')} icon={Home} label="Home" />
          <NavItem active={view === 'FACTORY'} onClick={() => setView('FACTORY')} icon={Factory} label="My Factory" />
          <NavItem active={view === 'WORKERS'} onClick={() => setView('WORKERS')} icon={Briefcase} label="Workers" />
          <NavItem active={view === 'NET_INCOME'} onClick={() => setView('NET_INCOME')} icon={Banknote} label="Net Income" />
          <NavItem active={view === 'VICTORY'} onClick={() => setView('VICTORY')} icon={Star} label="Victory Points" />
          <NavItem active={view === 'OBJ'} onClick={() => setView('OBJ')} icon={Target} label="Objectives" />
          <NavItem active={view === 'CAP'} onClick={() => setView('CAP')} icon={Hammer} label="Capabilities" />
          <NavItem active={view === 'TRACK'} onClick={() => setView('TRACK')} icon={TrendingUp} label="Competencies" />
          <NavItem active={view === 'CERT'} onClick={() => setView('CERT')} icon={Award} label="Certificates" />
          <NavItem active={view === 'TECH'} onClick={() => setView('TECH')} icon={Network} label="Tech Tree" />
          <NavItem active={view === 'WIKI'} onClick={() => setView('WIKI')} icon={BookOpen} label="Wiki" />
        </div>
        
        <div className="pt-4 border-t border-slate-100">
           <button onClick={() => setState({ ...INITIAL_STATE, capabilities: getStartingCapabilitiesState() })} className="flex items-center gap-2 text-xs text-red-500 hover:text-red-700 px-4">
             <Settings size={14} /> Reset Session
           </button>
        </div>
      </nav>

      <main className="flex-1 overflow-auto relative">
        <div className="p-4 md:p-8 max-w-7xl mx-auto h-full">
           {renderView()}
        </div>
      </main>

      <div className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 p-2 flex justify-between z-30">
          <NavItem active={view === 'HOME'} onClick={() => setView('HOME')} icon={Home} label="Home" />
          <NavItem active={view === 'FACTORY'} onClick={() => setView('FACTORY')} icon={Factory} label="Fact" />
          <NavItem active={view === 'NET_INCOME'} onClick={() => setView('NET_INCOME')} icon={Banknote} label="Income" />
          <button 
             onClick={() => {
                if (view === 'TRACK') setView('CERT');
                else if (view === 'CERT') setView('TECH');
                else if (view === 'TECH') setView('WIKI');
                else if (view === 'WIKI') setView('WORKERS');
                else if (view === 'WORKERS') setView('VICTORY');
                else if (view === 'VICTORY') setView('OBJ');
                else if (view === 'OBJ') setView('TRACK');
                else setView('TRACK');
             }}
             className={`flex flex-col items-center justify-center py-2 px-1 w-full rounded-lg transition ${['TRACK', 'CERT', 'TECH', 'WIKI', 'OBJ', 'WORKERS', 'VICTORY'].includes(view) ? 'text-blue-600' : 'text-slate-500'}`}
          >
            <Menu size={24} />
            <span className="text-[10px] mt-1">More</span>
          </button>
      </div>

      <SummaryPanel state={state} />
    </div>
  );
}