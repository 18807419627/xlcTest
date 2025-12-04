import React from 'react';
import { InventorySlot, ItemType } from '../types';
import { ITEM_LABELS } from '../constants';
import { Plus, Package } from 'lucide-react';
import { Ghost, Box, Target, Flame, Sword } from 'lucide-react';

interface InventoryProps {
  slots: InventorySlot[];
  capacity: number;
  selectedIndex: number | null;
  onSelect: (index: number) => void;
  onExpand: () => void;
}

const InventoryIcon = ({ type }: { type: ItemType }) => {
    switch (type) {
        case ItemType.SCARECROW: return <Ghost className="text-yellow-200 fill-yellow-600" />;
        case ItemType.CHEST: return <Box className="text-amber-200 fill-amber-700" />;
        case ItemType.STAKE: return <div className="w-2 h-6 bg-amber-800 border border-amber-300" />;
        case ItemType.TARGET: return <Target className="text-white fill-red-600" />;
        case ItemType.TORCH: return <Flame className="text-yellow-300 fill-orange-600" />;
        case ItemType.WEAPON_RACK: return <Sword className="text-gray-200 fill-gray-500" />;
        default: return <Package size={16} />;
    }
}

const Inventory: React.FC<InventoryProps> = ({ slots, capacity, selectedIndex, onSelect, onExpand }) => {
  return (
    <div className="flex items-center space-x-4 bg-gray-800 p-2 rounded-lg border-2 border-gray-600 shadow-lg">
      <div className="flex space-x-2">
        {/* Render Slots */}
        {Array.from({ length: capacity }).map((_, i) => {
          const slot = slots[i];
          const isSelected = i === selectedIndex;

          return (
            <div
              key={i}
              onClick={() => slot ? onSelect(i) : null}
              className={`
                relative w-14 h-14 rounded border-2 flex items-center justify-center cursor-pointer transition-all
                ${isSelected ? 'border-yellow-400 bg-gray-700 ring-2 ring-yellow-400/50 scale-105' : 'border-gray-600 bg-gray-900 hover:bg-gray-700'}
                ${!slot ? 'cursor-default opacity-50' : ''}
              `}
            >
              {slot && (
                <>
                  <InventoryIcon type={slot.itemType} />
                  <span className="absolute bottom-0 right-1 text-xs font-bold text-white drop-shadow-md">
                    x{slot.count}
                  </span>
                  {/* Tooltip on hover */}
                  <div className="absolute -top-8 bg-black text-white text-[10px] px-2 py-1 rounded opacity-0 hover:opacity-100 whitespace-nowrap z-50 pointer-events-none">
                    {ITEM_LABELS[slot.itemType]}
                  </div>
                </>
              )}
              {!slot && <span className="text-gray-700 text-xs">{i + 1}</span>}
            </div>
          );
        })}
      </div>

      {/* Expand Button */}
      {capacity < 10 && (
        <button
          onClick={onExpand}
          className="flex flex-col items-center justify-center w-14 h-14 bg-blue-900 border-2 border-blue-500 rounded hover:bg-blue-800 active:scale-95 transition-colors group"
          title="Expand Bag (-10s)"
        >
          <Plus className="text-blue-300 group-hover:text-white" size={20} />
          <span className="text-[9px] text-blue-300 leading-none mt-1">-10s</span>
        </button>
      )}
    </div>
  );
};

export default Inventory;
