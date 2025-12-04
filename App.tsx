import React, { useState, useEffect, useRef } from 'react';
import { 
  Pause, BookOpen, Clock, Star, User
} from 'lucide-react';

import { 
  GameStatus, ItemType, MapItem, InventorySlot, ActiveAction 
} from './types';
import { 
  GAME_DURATION, INITIAL_INVENTORY_SLOTS, MAX_INVENTORY_SLOTS_LIMIT, 
  EXPAND_COST_SECONDS, SCORES, ACTION_DURATIONS, RECYCLE_REWARDS, 
  GOALS, INITIAL_MAP_ITEMS, getZone, ITEM_LABELS, PLAYER_SPEED, INTERACTION_RANGE
} from './constants';

import GameMap from './components/GameMap';
import Inventory from './components/Inventory';
import { ManualModal, ShopModal, ResultModal } from './components/Modals';

const App: React.FC = () => {
  // Game State
  const [status, setStatus] = useState<GameStatus>(GameStatus.INIT);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [score, setScore] = useState(0);
  
  // Entity State
  const [mapItems, setMapItems] = useState<MapItem[]>([]); 
  const [inventory, setInventory] = useState<(InventorySlot | null)[]>([]);
  const [capacity, setCapacity] = useState(INITIAL_INVENTORY_SLOTS);
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(null);
  
  // Player State
  const [playerPos, setPlayerPos] = useState({ x: 50, y: 50 });

  // Interaction State
  const [activeAction, setActiveAction] = useState<ActiveAction | null>(null);
  const [showManual, setShowManual] = useState(true);
  const [showShop, setShowShop] = useState(false);
  const [logs, setLogs] = useState<string[]>(["Welcome recruit! Check the manual."]);

  // Refs
  const actionTimeoutRef = useRef<number | null>(null);
  const keysPressed = useRef<Record<string, boolean>>({});
  const lastFrameTime = useRef<number>(0);
  const animationFrameRef = useRef<number | null>(null);

  // --- Initialization ---
  useEffect(() => {
    resetGame();
    
    // Bind Key Events
    const handleKeyDown = (e: KeyboardEvent) => { keysPressed.current[e.key.toLowerCase()] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keysPressed.current[e.key.toLowerCase()] = false; };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const resetGame = () => {
    setStatus(GameStatus.INIT);
    setTimeLeft(GAME_DURATION);
    setScore(0);
    setMapItems([...INITIAL_MAP_ITEMS]); 
    // Initialize inventory with nulls
    setInventory(new Array(INITIAL_INVENTORY_SLOTS).fill(null));
    setCapacity(INITIAL_INVENTORY_SLOTS);
    setSelectedSlotIndex(null);
    setActiveAction(null);
    setShowManual(true);
    setShowShop(false);
    setPlayerPos({ x: 50, y: 50 });
    setLogs(["System initialized. Waiting for start command..."]);
  };

  const addLog = (msg: string) => {
    setLogs(prev => [msg, ...prev].slice(0, 3));
  };

  // --- Game Loop (Timer) ---
  useEffect(() => {
    let interval: number | undefined;
    if (status === GameStatus.PLAYING && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft((prev) => {
            if (prev <= 1) {
                endGame();
                return 0;
            }
            return prev - 1;
        });
      }, 1000) as unknown as number;
    }
    return () => clearInterval(interval);
  }, [status, timeLeft]);

  // --- Player Movement Loop ---
  useEffect(() => {
      const loop = (time: number) => {
          if (status === GameStatus.PLAYING) {
              const deltaSeconds = (time - lastFrameTime.current) / 1000;
              lastFrameTime.current = time;
              
              if (deltaSeconds < 0.2) { // Cap lag spikes
                  const keys = keysPressed.current;
                  let dx = 0;
                  let dy = 0;
                  
                  if (keys['w'] || keys['arrowup']) dy -= 1;
                  if (keys['s'] || keys['arrowdown']) dy += 1;
                  if (keys['a'] || keys['arrowleft']) dx -= 1;
                  if (keys['d'] || keys['arrowright']) dx += 1;
                  
                  if (dx !== 0 || dy !== 0) {
                      // Normalize vector
                      const length = Math.sqrt(dx * dx + dy * dy);
                      dx /= length;
                      dy /= length;
                      
                      setPlayerPos(prev => {
                          const nextX = Math.max(2, Math.min(98, prev.x + dx * PLAYER_SPEED * deltaSeconds));
                          const nextY = Math.max(2, Math.min(98, prev.y + dy * PLAYER_SPEED * deltaSeconds));
                          return { x: nextX, y: nextY };
                      });
                  }
              }
          } else {
              lastFrameTime.current = time;
          }
          animationFrameRef.current = requestAnimationFrame(loop);
      };
      
      animationFrameRef.current = requestAnimationFrame(loop);
      return () => {
          if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      }
  }, [status]);


  // --- Action Logic ---

  const startAction = (action: ActiveAction) => {
    if (activeAction) return; // Busy
    setActiveAction(action);

    const timeoutId = window.setTimeout(() => {
      completeAction(action);
    }, action.duration);
    
    actionTimeoutRef.current = timeoutId as unknown as number;
  };

  const cancelAction = () => {
    if (actionTimeoutRef.current) {
      clearTimeout(actionTimeoutRef.current);
      actionTimeoutRef.current = null;
    }
    setActiveAction(null);
  };

  const completeAction = (action: ActiveAction) => {
    setActiveAction(null);
    actionTimeoutRef.current = null;

    // Apply Effects
    switch (action.type) {
      case 'CLEAN':
      case 'WATER':
        if (action.targetId) {
            setMapItems(prev => prev.filter(i => i.id !== action.targetId));
            setScore(s => s + SCORES.CLEAN);
            addLog(action.type === 'CLEAN' ? "Ground Cleaned! +5" : "Plant Watered! +5");
        }
        break;

      case 'RECYCLE':
        if (action.targetId) {
            const item = mapItems.find(i => i.id === action.targetId);
            if (item && RECYCLE_REWARDS[item.type]) {
                const rewardType = RECYCLE_REWARDS[item.type]!;
                addToInventory(rewardType);
                setMapItems(prev => prev.filter(i => i.id !== action.targetId));
                setScore(s => s + SCORES.RECYCLE);
                addLog(`Recycled: Obtained ${ITEM_LABELS[rewardType]} +5`);
            }
        }
        break;

      case 'PLACE':
        if (selectedSlotIndex !== null && action.targetPosition) {
             const slot = inventory[selectedSlotIndex];
             if (slot) {
                 const newMapItem: MapItem = {
                     id: `placed_${Date.now()}`,
                     type: slot.itemType,
                     x: action.targetPosition.x,
                     y: action.targetPosition.y,
                     zone: getZone(action.targetPosition.x, action.targetPosition.y),
                     isPlaced: true
                 };
                 setMapItems(prev => [...prev, newMapItem]);
                 removeFromInventory(selectedSlotIndex);
                 addLog(`Placed ${ITEM_LABELS[slot.itemType]}`);
             }
        }
        break;
      
      case 'EXPAND_BAG':
          setCapacity(prev => Math.min(prev + 2, MAX_INVENTORY_SLOTS_LIMIT));
          // Expand array
          setInventory(prev => [...prev, null, null]);
          addLog("Inventory Expanded! Capacity +2");
          break;
    }
  };

  // --- Inventory Management ---

  const addToInventory = (type: ItemType) => {
    setInventory(prev => {
        const newInv = [...prev];
        // 1. Try stack
        for (let i = 0; i < newInv.length; i++) {
            if (newInv[i] && newInv[i]!.itemType === type && newInv[i]!.count < 5) {
                newInv[i] = { ...newInv[i]!, count: newInv[i]!.count + 1 };
                return newInv;
            }
        }
        // 2. Try empty slot
        for (let i = 0; i < newInv.length; i++) {
            if (newInv[i] === null) {
                newInv[i] = { itemType: type, count: 1 };
                return newInv;
            }
        }
        addLog("Inventory Full! Item lost.");
        return newInv;
    });
  };

  const removeFromInventory = (index: number) => {
      setInventory(prev => {
          const newInv = [...prev];
          if (newInv[index]) {
              if (newInv[index]!.count > 1) {
                  newInv[index] = { ...newInv[index]!, count: newInv[index]!.count - 1 };
              } else {
                  newInv[index] = null;
                  setSelectedSlotIndex(null); // Deselect if empty
              }
          }
          return newInv;
      });
  };

  const handleExpandBag = () => {
    if (capacity >= MAX_INVENTORY_SLOTS_LIMIT) return;
    if (timeLeft <= EXPAND_COST_SECONDS) {
        addLog("Not enough time to expand!");
        return;
    }
    
    if (window.confirm(`Expand backpack?\nCost: ${EXPAND_COST_SECONDS} seconds.`)) {
        setTimeLeft(t => t - EXPAND_COST_SECONDS);
        startAction({
            type: 'EXPAND_BAG',
            startTime: Date.now(),
            duration: 500 // Quick animation
        });
    }
  };

  // --- User Interactions ---

  // Helper to check range
  const isInRange = (targetX: number, targetY: number) => {
      const dist = Math.sqrt(Math.pow(playerPos.x - targetX, 2) + Math.pow(playerPos.y - targetY, 2));
      return dist <= INTERACTION_RANGE;
  };

  const handleMapClick = (x: number, y: number, item?: MapItem) => {
    if (status !== GameStatus.PLAYING) return;
    if (activeAction) return; // Busy

    // Check Range
    if (!isInRange(x, y)) {
        addLog("Too far! Move closer (WASD).");
        // Flash log or shake effect could go here
        return;
    }

    // 1. Interacting with existing item
    if (item) {
        // Cannot place items on top of other items
        if (selectedSlotIndex !== null) {
            addLog("Space occupied!");
            return;
        }

        if (item.type === ItemType.DIRT) {
            startAction({ type: 'CLEAN', targetId: item.id, startTime: Date.now(), duration: ACTION_DURATIONS.CLEAN });
        } else if (item.type === ItemType.WITHERED_GRASS) {
            startAction({ type: 'WATER', targetId: item.id, startTime: Date.now(), duration: ACTION_DURATIONS.WATER });
        } else if (item.type === ItemType.BROKEN_SCARECROW || item.type === ItemType.BROKEN_CHEST || item.type === ItemType.BROKEN_STAKE) {
            startAction({ type: 'RECYCLE', targetId: item.id, startTime: Date.now(), duration: ACTION_DURATIONS.RECYCLE });
        }
        return;
    }

    // 2. Placing Item on empty space
    if (selectedSlotIndex !== null) {
        const slot = inventory[selectedSlotIndex];
        if (slot) {
            startAction({ 
                type: 'PLACE', 
                startTime: Date.now(), 
                duration: ACTION_DURATIONS.PLACE,
                targetPosition: { x, y }
            });
        }
    }
  };

  // --- End Game & Scoring ---

  const endGame = () => {
      setStatus(GameStatus.ENDED);
      cancelAction();
  };

  const calculateFinalScore = () => {
      let placementScore = 0;
      let cleanScore = score; // Already accumulated
      
      // Calculate placement
      const placedItems = mapItems.filter(i => i.isPlaced);
      
      // Check for errors (wrong zone)
      let correctCount = 0;
      let wrongCount = 0;

      // Create a copy of goals to track fulfillment
      const pendingGoals = JSON.parse(JSON.stringify(GOALS)) as typeof GOALS;

      placedItems.forEach(item => {
          const zoneGoal = pendingGoals.find(g => g.zone === item.zone);
          let isCorrect = false;

          if (zoneGoal) {
              const req = zoneGoal.requirements.find(r => r.itemType === item.type);
              if (req && req.count > 0) {
                  req.count--;
                  isCorrect = true;
                  correctCount++;
              }
          }

          if (!isCorrect) {
              wrongCount++;
          }
      });

      placementScore = (correctCount * SCORES.PLACE_CORRECT) + (wrongCount * SCORES.PLACE_WRONG);
      
      const total = cleanScore + placementScore;
      
      let grade = 'D';
      if (total >= 200) grade = 'S';
      else if (total >= 150) grade = 'A';
      else if (total >= 100) grade = 'B';
      else if (total >= 50) grade = 'C';

      return {
          clean: cleanScore, // This includes recycle in current state logic
          recycle: 0, // Merged for now
          placement: placementScore,
          total,
          grade
      };
  };

  // --- Render ---

  return (
    <div className="flex flex-col h-screen w-full bg-stone-900 overflow-hidden font-sans">
      
      {/* HEADER */}
      <header className="flex justify-between items-center p-4 bg-stone-800 border-b-4 border-stone-700 shadow-md z-10">
        <div className="flex items-center space-x-6">
            <div className="flex items-center text-yellow-400">
                <Clock className="mr-2" />
                <span className="text-2xl font-bold pixel-font w-20">{timeLeft}s</span>
            </div>
            <div className="flex items-center text-green-400">
                <Star className="mr-2" />
                <span className="text-2xl font-bold pixel-font">SCORE: {score}</span>
            </div>
        </div>
        
        <div className="flex space-x-4">
            <button 
                onClick={() => {
                    if (status === GameStatus.PLAYING) setStatus(GameStatus.PAUSED);
                    setShowManual(true);
                }}
                className="bg-stone-600 hover:bg-stone-500 text-white p-2 rounded flex items-center"
            >
                <BookOpen size={20} className="mr-2"/> Manual
            </button>
            <button 
                onClick={endGame}
                className="bg-red-900 hover:bg-red-800 text-red-100 px-3 py-1 rounded text-sm font-bold border border-red-700"
            >
                FINISH EARLY
            </button>
        </div>
      </header>

      {/* GAME AREA */}
      <main className="flex-1 relative">
          <GameMap 
            items={mapItems} 
            playerPos={playerPos}
            activeAction={activeAction} 
            onMapClick={handleMapClick}
            onDepotClick={() => {
                // Also check range for depot
                if (isInRange(50, 50)) {
                    if (status === GameStatus.PLAYING) setShowShop(true);
                } else {
                    addLog("Too far from Depot!");
                }
            }}
          />

          {/* Pause Overlay */}
          {status === GameStatus.PAUSED && !showManual && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-40">
                  <button 
                    onClick={() => setStatus(GameStatus.PLAYING)}
                    className="bg-blue-600 text-white p-6 rounded-full shadow-lg animate-pulse"
                  >
                      <Pause size={48} fill="currentColor" />
                  </button>
              </div>
          )}
      </main>

      {/* BOTTOM BAR */}
      <footer className="bg-stone-900 border-t-4 border-stone-700 p-4 z-10">
         <div className="max-w-4xl mx-auto flex items-center justify-between">
             
             {/* LOGS */}
             <div className="w-1/4 h-16 bg-black border border-stone-600 rounded p-2 overflow-hidden text-xs font-mono text-green-400 opacity-80">
                 {logs.map((log, i) => (
                     <div key={i} className="truncate">{`> ${log}`}</div>
                 ))}
             </div>

             {/* INVENTORY */}
             <Inventory 
                slots={inventory}
                capacity={capacity}
                selectedIndex={selectedSlotIndex}
                onSelect={(idx) => setSelectedSlotIndex(idx === selectedSlotIndex ? null : idx)}
                onExpand={handleExpandBag}
             />

             {/* HELP TEXT */}
             <div className="w-1/4 text-right text-stone-500 text-xs">
                 <p className="flex items-center justify-end font-bold text-white mb-1"><User size={12} className="mr-1"/> WASD to Move</p>
                 <p>L-Click: Interact/Place</p>
                 <p>Move close to interact</p>
             </div>
         </div>
      </footer>

      {/* MODALS */}
      <ManualModal 
        isOpen={showManual} 
        onClose={() => {
            setShowManual(false);
            if (status === GameStatus.PAUSED) setStatus(GameStatus.PLAYING);
        }} 
        goals={GOALS}
        gameStatus={status}
        onStart={() => {
            setShowManual(false);
            setStatus(GameStatus.PLAYING);
        }}
      />

      <ShopModal 
        isOpen={showShop}
        onClose={() => setShowShop(false)}
        inventoryFull={!inventory.some(slot => slot === null || slot.count < 5)}
        onTakeItem={(type) => {
            addToInventory(type);
        }}
      />

      <ResultModal 
        isOpen={status === GameStatus.ENDED}
        scores={calculateFinalScore()}
        onRestart={resetGame}
      />

    </div>
  );
};

export default App;