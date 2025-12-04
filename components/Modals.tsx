import React from 'react';
import { GameGoal, GameStatus, ItemType, ZoneType } from '../types';
import { ITEM_LABELS, SHOP_ITEMS } from '../constants';
import { X, Play, RefreshCw, Trophy } from 'lucide-react';

// --- Manual / Goal Modal ---
export const ManualModal: React.FC<{ 
    isOpen: boolean, 
    onClose: () => void, 
    goals: GameGoal[],
    gameStatus: GameStatus,
    onStart: () => void
}> = ({ isOpen, onClose, goals, gameStatus, onStart }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center backdrop-blur-sm">
            <div className="bg-stone-100 text-stone-900 p-6 rounded-lg max-w-2xl w-full shadow-2xl border-4 border-stone-400">
                <h2 className="text-2xl font-bold mb-6 text-center border-b-2 border-stone-300 pb-4 pixel-font">
                    FIELD MANUAL
                </h2>
                
                <div className="grid grid-cols-2 gap-4 mb-8">
                    {goals.map((goal, idx) => (
                        <div key={idx} className="bg-white p-4 rounded border border-stone-300 shadow-sm relative overflow-hidden">
                            <div className={`absolute top-0 left-0 w-2 h-full 
                                ${goal.zone === ZoneType.GRASS ? 'bg-green-500' : 
                                  goal.zone === ZoneType.TRAINING ? 'bg-amber-700' :
                                  goal.zone === ZoneType.ENTRANCE ? 'bg-slate-500' : 'bg-stone-800'}`} 
                            />
                            <h3 className="font-bold ml-4 mb-2 text-sm uppercase text-gray-500">{goal.zone} ZONE</h3>
                            <ul className="ml-4 space-y-2">
                                {goal.requirements.map((req, rIdx) => (
                                    <li key={rIdx} className="text-sm flex items-center justify-between">
                                        <span>{ITEM_LABELS[req.itemType]}</span>
                                        <span className="font-mono bg-stone-200 px-2 rounded">x{req.count}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="flex justify-center">
                    {gameStatus === GameStatus.INIT ? (
                        <button 
                            onClick={onStart}
                            className="bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-8 rounded shadow-lg flex items-center text-xl transition-transform hover:scale-105"
                        >
                            <Play className="mr-2" /> START WORK
                        </button>
                    ) : (
                        <button 
                            onClick={onClose} // Just close overlay if paused
                            className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-6 rounded shadow flex items-center"
                        >
                            RESUME
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- Shop / Depot Modal ---
export const ShopModal: React.FC<{
    isOpen: boolean,
    onClose: () => void,
    onTakeItem: (type: ItemType) => void,
    inventoryFull: boolean
}> = ({ isOpen, onClose, onTakeItem, inventoryFull }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
             <div className="absolute inset-0 bg-black/50" onClick={onClose} />
             <div className="bg-slate-800 text-white p-6 rounded-lg w-96 relative shadow-2xl border border-slate-600 z-10">
                <button onClick={onClose} className="absolute top-2 right-2 text-gray-400 hover:text-white">
                    <X />
                </button>
                <h3 className="text-xl font-bold mb-4 flex items-center">
                    <span className="mr-2">📦</span> SUPPLY DEPOT
                </h3>
                
                {inventoryFull && (
                    <div className="bg-red-500/20 text-red-200 p-2 text-xs rounded mb-4 border border-red-500/50">
                        Backpack is full! Make space first.
                    </div>
                )}

                <div className="space-y-2">
                    {SHOP_ITEMS.map((item) => (
                        <button
                            key={item}
                            disabled={inventoryFull}
                            onClick={() => onTakeItem(item)}
                            className="w-full bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed p-3 rounded flex items-center justify-between transition-colors"
                        >
                            <span>{ITEM_LABELS[item]}</span>
                            <span className="text-green-400 text-xs font-bold">FREE</span>
                        </button>
                    ))}
                </div>
             </div>
        </div>
    );
};

// --- Result Modal ---
interface ScoreDetail {
    clean: number;
    recycle: number;
    placement: number;
    total: number;
    grade: string;
}

export const ResultModal: React.FC<{
    isOpen: boolean,
    scores: ScoreDetail,
    onRestart: () => void
}> = ({ isOpen, scores, onRestart }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/90 z-[60] flex items-center justify-center backdrop-blur">
            <div className="bg-white text-gray-900 p-8 rounded-xl max-w-md w-full shadow-2xl border-4 border-yellow-500 animate-in fade-in zoom-in duration-300">
                <div className="text-center mb-6">
                    <h2 className="text-3xl font-black text-gray-800 uppercase pixel-font tracking-tighter">Mission Report</h2>
                    <div className={`text-6xl font-black mt-4 pixel-font
                        ${scores.grade === 'S' ? 'text-yellow-500' : 
                          scores.grade === 'A' ? 'text-purple-500' :
                          scores.grade === 'B' ? 'text-blue-500' : 'text-gray-500'}
                    `}>
                        {scores.grade}
                    </div>
                    <div className="text-gray-500 text-sm mt-1 font-bold">GRADE</div>
                </div>

                <div className="space-y-3 mb-8 bg-gray-100 p-4 rounded-lg font-mono text-sm">
                    <div className="flex justify-between">
                        <span>Cleaning/Watering:</span>
                        <span className="font-bold text-green-600">+{scores.clean}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Recycling:</span>
                        <span className="font-bold text-blue-600">+{scores.recycle}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-300 pb-2">
                        <span>Placement:</span>
                        <span className="font-bold text-orange-600">{scores.placement > 0 ? '+' : ''}{scores.placement}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold pt-1">
                        <span>TOTAL SCORE:</span>
                        <span>{scores.total}</span>
                    </div>
                </div>

                <button 
                    onClick={onRestart}
                    className="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-4 rounded shadow-lg flex items-center justify-center text-lg transition-transform hover:-translate-y-1"
                >
                    <RefreshCw className="mr-2" /> PLAY AGAIN
                </button>
            </div>
        </div>
    );
};