import React, { useRef } from 'react';
import { 
  Sprout, Ghost, Box, Trash2, Droplet, MapPin, 
  Target, Flame, Sword, Archive, LayoutGrid, HardHat
} from 'lucide-react';
import { ActiveAction, ItemType, MapItem, ZoneType } from '../types';
import { ITEM_LABELS, INTERACTION_RANGE } from '../constants';

interface GameMapProps {
  items: MapItem[];
  playerPos: { x: number, y: number };
  activeAction: ActiveAction | null;
  onMapClick: (x: number, y: number, item?: MapItem) => void;
  onDepotClick: () => void;
}

// Icon mapper
const getItemIcon = (type: ItemType, isPlaced: boolean = false) => {
  const className = `w-8 h-8 ${isPlaced ? 'text-white drop-shadow-md' : 'text-gray-200'}`;
  
  switch (type) {
    case ItemType.DIRT: return <div className="w-10 h-10 bg-amber-800/80 rounded-full blur-sm" />;
    case ItemType.WITHERED_GRASS: return <Sprout className="w-8 h-8 text-yellow-600" />;
    case ItemType.BROKEN_SCARECROW: return <Ghost className="w-8 h-8 text-gray-400 rotate-12" />;
    case ItemType.BROKEN_CHEST: return <Archive className="w-8 h-8 text-gray-400 -rotate-6" />;
    case ItemType.BROKEN_STAKE: return <div className="w-2 h-8 bg-gray-500 rotate-45 rounded" />;
    
    case ItemType.SCARECROW: return <Ghost className={`${className} fill-yellow-500 text-black`} />;
    case ItemType.CHEST: return <Box className={`${className} fill-amber-600`} />;
    case ItemType.STAKE: return <div className="w-3 h-10 bg-amber-900 border-2 border-amber-950 rounded shadow-lg" />;
    case ItemType.TARGET: return <Target className={`${className} fill-red-500 text-white`} />;
    case ItemType.TORCH: return <Flame className={`${className} fill-orange-500 text-yellow-300`} />;
    case ItemType.WEAPON_RACK: return <Sword className={`${className} fill-gray-300`} />;
    default: return <div className="w-6 h-6 bg-red-500" />;
  }
};

const GameMap: React.FC<GameMapProps> = ({ items, playerPos, activeAction, onMapClick, onDepotClick }) => {
  const mapRef = useRef<HTMLDivElement>(null);

  const handleClick = (e: React.MouseEvent) => {
    if (!mapRef.current) return;
    const rect = mapRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    // Check if clicked on supply depot (Hardcoded position center-ish)
    // Depot is at 50,50 (Center point)
    const distToCenter = Math.sqrt(Math.pow(x - 50, 2) + Math.pow(y - 50, 2));
    if (distToCenter < 5) {
        onDepotClick();
        return;
    }

    onMapClick(x, y);
  };

  const handleItemClick = (e: React.MouseEvent, item: MapItem) => {
    e.stopPropagation();
    onMapClick(item.x, item.y, item);
  };

  return (
    <div 
      ref={mapRef}
      onClick={handleClick}
      className="relative w-full h-full bg-stone-800 overflow-hidden cursor-crosshair select-none shadow-inner border-4 border-stone-900"
    >
      {/* Zones Background */}
      <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 opacity-30 pointer-events-none">
        <div className="bg-green-700 border-r-2 border-b-2 border-stone-900 flex items-start justify-start p-2">
            <span className="text-xs font-bold text-green-200 pixel-font">GRASS ZONE</span>
        </div>
        <div className="bg-amber-900 border-b-2 border-stone-900 flex items-start justify-end p-2">
            <span className="text-xs font-bold text-amber-200 pixel-font">TRAINING ZONE</span>
        </div>
        <div className="bg-slate-700 border-r-2 border-stone-900 flex items-end justify-start p-2">
            <span className="text-xs font-bold text-slate-200 pixel-font">ENTRANCE ZONE</span>
        </div>
        <div className="bg-stone-600 flex items-end justify-end p-2">
            <span className="text-xs font-bold text-stone-300 pixel-font">WEAPON ZONE</span>
        </div>
      </div>

      {/* Supply Depot */}
      <div 
        className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-blue-600 border-4 border-blue-800 rounded-lg flex items-center justify-center shadow-2xl z-20 cursor-pointer hover:scale-105 transition-transform"
        onClick={(e) => { e.stopPropagation(); onDepotClick(); }}
      >
        <div className="text-center text-white">
            <LayoutGrid size={24} className="mx-auto"/>
            <div className="text-[0.6rem] font-bold mt-1">DEPOT</div>
        </div>
      </div>

      {/* Player Character */}
      <div
        className="absolute transform -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none transition-all duration-75"
        style={{ left: `${playerPos.x}%`, top: `${playerPos.y}%` }}
      >
        <div className="relative">
             {/* Character Icon */}
             <div className="w-10 h-10 bg-yellow-400 rounded-full border-2 border-black flex items-center justify-center shadow-xl">
                 <HardHat className="text-black w-6 h-6" />
             </div>
             {/* Range Indicator Ring */}
             <div 
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border border-white/30 rounded-full bg-white/5 pointer-events-none"
                style={{ 
                    width: `${INTERACTION_RANGE * 2}vw`, // Rough approximation using viewport width unit for responsiveness relative to screen
                    height: `${INTERACTION_RANGE * 2}vw`,
                    maxWidth: `${INTERACTION_RANGE * 20}px`, // Fallback/constraint
                    maxHeight: `${INTERACTION_RANGE * 20}px`
                }}
             />
        </div>
      </div>

      {/* Items */}
      {items.map((item) => (
        <div
          key={item.id}
          className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-110
            ${activeAction?.targetId === item.id ? 'animate-pulse' : ''}
          `}
          style={{ left: `${item.x}%`, top: `${item.y}%`, zIndex: 10 }}
          onClick={(e) => handleItemClick(e, item)}
        >
          {getItemIcon(item.type, item.isPlaced)}
          
          {/* Label on Hover */}
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-black/70 text-white text-[10px] px-1 rounded opacity-0 hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
            {ITEM_LABELS[item.type]}
          </div>

          {/* Action Progress Bar */}
          {activeAction?.targetId === item.id && (
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-10 h-2 bg-gray-700 rounded-full overflow-hidden border border-white">
               <div 
                 className="h-full bg-yellow-400 origin-left animate-progress"
                 style={{ 
                    width: '100%',
                    animationDuration: `${activeAction.duration}ms`,
                    animationName: 'progressWidth',
                    animationTimingFunction: 'linear'
                 }}
               />
            </div>
          )}
        </div>
      ))}

      {/* Placement Progress Bar (No specific target ID, just location) */}
      {activeAction?.type === 'PLACE' && activeAction.targetPosition && (
          <div 
            className="absolute transform -translate-x-1/2 -translate-y-1/2 z-30"
            style={{ left: `${activeAction.targetPosition.x}%`, top: `${activeAction.targetPosition.y}%` }}
          >
             <div className="w-12 h-12 border-2 border-dashed border-white rounded-full animate-spin mb-2 opacity-50"></div>
             <div className="w-12 h-2 bg-gray-700 rounded-full overflow-hidden border border-white">
               <div 
                 className="h-full bg-green-500 origin-left"
                 style={{ 
                    width: '100%',
                    animation: `progressWidth ${activeAction.duration}ms linear forwards`
                 }}
               />
            </div>
          </div>
      )}

      {/* Animations CSS injection */}
      <style>{`
        @keyframes progressWidth {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default GameMap;