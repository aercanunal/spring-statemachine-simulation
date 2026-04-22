import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

interface SMNodeData {
  label: string;
  type: 'state' | 'initial' | 'final' | 'choice' | 'junction';
  isActive?: boolean;
}

const StateMachineNode = ({ data }: { data: SMNodeData }) => {
  const isActive = data.isActive;

  if (data.type === 'initial') {
    return (
      <div className="flex items-center justify-center relative">
        <div className={`w-6 h-6 rounded-full ${isActive ? 'bg-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.6)]' : 'bg-slate-700'}`}></div>
        <Handle type="source" position={Position.Bottom} className="opacity-0" />
      </div>
    );
  }

  if (data.type === 'final') {
    return (
      <div className="flex items-center justify-center relative">
        <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${isActive ? 'border-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.6)] bg-sky-400/10' : 'border-slate-700 bg-slate-800/50'}`}>
          <div className={`w-4 h-4 rounded-full ${isActive ? 'bg-sky-400' : 'bg-slate-700'}`}></div>
        </div>
        <Handle type="target" position={Position.Top} className="opacity-0" />
      </div>
    );
  }

  if (data.type === 'choice' || data.type === 'junction') {
    return (
      <div className="flex items-center justify-center relative">
        <div className={`w-8 h-8 transform rotate-45 border-2 ${isActive ? 'border-sky-400 bg-sky-400/10 shadow-[0_0_20px_rgba(56,189,248,0.6)]' : 'border-slate-400/20 bg-slate-800/70 backdrop-blur-sm'}`}></div>
        <Handle type="target" position={Position.Top} className="opacity-0" />
        <Handle type="source" position={Position.Bottom} className="opacity-0" />
        <Handle type="source" position={Position.Left} className="opacity-0" />
        <Handle type="source" position={Position.Right} className="opacity-0" />
      </div>
    );
  }

  // Default state node
  return (
    <div className={`px-5 py-3 min-w-[120px] text-center rounded-xl border transition-all duration-300 flex flex-col items-center justify-center ${isActive ? 'border-sky-400 bg-sky-400/10 shadow-[0_0_20px_rgba(56,189,248,0.3)] text-slate-100 scale-105' : 'border-slate-400/20 bg-slate-800/70 backdrop-blur-sm text-slate-200'}`}>
      <Handle type="target" position={Position.Top} className="w-2 h-2 rounded-full !bg-slate-600 !border-slate-800" />
      {isActive && <span className="text-[10px] text-sky-400 font-bold uppercase tracking-widest mb-1">● Active</span>}
      <div className="font-semibold text-sm tracking-tight">
        {data.label}
      </div>
      <Handle type="source" position={Position.Bottom} className="w-2 h-2 rounded-full !bg-slate-600 !border-slate-800" />
    </div>
  );
};

export const smNodeTypes = {
  smNode: memo(StateMachineNode),
};
