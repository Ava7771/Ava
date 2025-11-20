import React from 'react';
import { PlayerStats } from '../types';
import SanityGraph from './SanityGraph';
import { Heart, Brain, Backpack, MapPin } from 'lucide-react';

interface StatsPanelProps {
  stats: PlayerStats;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-zinc-900/80 border-t md:border-t-0 md:border-l border-zinc-800 md:w-80 flex-shrink-0 overflow-y-auto">
      
      {/* Health */}
      <div className="col-span-1 md:col-span-2">
        <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2 text-blood-500">
                <Heart size={18} />
                <span className="font-bold tracking-widest text-sm">VITALS</span>
            </div>
            <span className="text-zinc-400 text-xs">{stats.health}%</span>
        </div>
        <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
            <div 
                className="h-full bg-blood-700 transition-all duration-500" 
                style={{ width: `${Math.max(0, stats.health)}%` }}
            />
        </div>
      </div>

      {/* Sanity */}
      <div className="col-span-1 md:col-span-2 mt-2">
        <div className="flex items-center gap-2 text-emerald-600 mb-1">
            <Brain size={18} />
            <span className="font-bold tracking-widest text-sm">SANITY</span>
        </div>
        <SanityGraph sanity={stats.sanity} />
      </div>

      {/* Location */}
      <div className="col-span-1 md:col-span-2 mt-4 p-3 bg-zinc-950 border border-zinc-800 rounded">
        <div className="flex items-center gap-2 text-zinc-400 mb-1">
            <MapPin size={16} />
            <span className="text-xs uppercase">Current Location</span>
        </div>
        <div className="text-zinc-100 font-serif italic">
            {stats.location}
        </div>
      </div>

      {/* Inventory */}
      <div className="col-span-1 md:col-span-2 mt-2">
         <div className="flex items-center gap-2 text-amber-600 mb-2">
            <Backpack size={18} />
            <span className="font-bold tracking-widest text-sm">INVENTORY</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
            {stats.inventory.length === 0 ? (
                <div className="col-span-2 text-zinc-600 text-xs italic p-2 text-center">Empty</div>
            ) : (
                stats.inventory.map((item, idx) => (
                    <div key={idx} className="bg-zinc-950 border border-zinc-800 p-2 rounded text-xs text-zinc-300 text-center">
                        {item}
                    </div>
                ))
            )}
        </div>
      </div>
    </div>
  );
};

export default StatsPanel;