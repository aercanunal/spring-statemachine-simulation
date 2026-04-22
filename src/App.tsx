import { useState, useCallback, useEffect, useMemo } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Play, Pause, SkipForward, SkipBack, Upload, FileJson, Code, Info } from 'lucide-react';
import { parseXMI } from './lib/parseXMI';
import { getLayoutedElements } from './lib/layout';
import { smNodeTypes } from './components/SMNode';
import { DEFAULT_XMI, DEFAULT_LOG_JSON, JAVA_LISTENER_CODE } from './lib/constants';

interface LogEntry {
  timestamp: string;
  user: string;
  event: string;
  sourceState: string;
  targetState: string;
}

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  
  const [xmiInput, setXmiInput] = useState<string>(DEFAULT_XMI);
  const [logInput, setLogInput] = useState<string>(DEFAULT_LOG_JSON);
  
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [simIndex, setSimIndex] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [showDocs, setShowDocs] = useState<boolean>(false);

  // Parse XMI and Layout
  const updateGraph = useCallback((xml: string) => {
    try {
      const { nodes: parsedNodes, edges: parsedEdges } = parseXMI(xml);
      const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(parsedNodes, parsedEdges);
      setNodes(layoutedNodes);
      setEdges(layoutedEdges);
    } catch (err) {
      console.error("Failed to parse XMI", err);
    }
  }, [setNodes, setEdges]);

  // Load defaults
  useEffect(() => {
    updateGraph(xmiInput);
    try {
      const parsedLogs = JSON.parse(logInput);
      setLogs(parsedLogs);
    } catch {
      setLogs([]);
    }
  }, []);

  const handleXMIUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setXmiInput(content);
      updateGraph(content);
      setSimIndex(-1);
    };
    reader.readAsText(file);
  };

  const handleLogUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setLogInput(content);
      try {
        setLogs(JSON.parse(content));
        setSimIndex(-1);
      } catch(err) {
        alert("Invalid JSON format for logs.");
      }
    };
    reader.readAsText(file);
  };

  // Simulation playback effect
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isPlaying && simIndex < logs.length - 1) {
      interval = setInterval(() => {
        setSimIndex(prev => prev + 1);
      }, 1500); // Step every 1.5s
    } else if (isPlaying && simIndex >= logs.length - 1) {
      setIsPlaying(false);
    }
    return () => clearInterval(interval);
  }, [isPlaying, simIndex, logs.length]);

  // Update Node/Edge styles based on simulation state
  const { currentNodes, currentEdges } = useMemo(() => {
    if (simIndex < 0 || !logs.length) {
      // Reset state
      return {
        currentNodes: nodes.map(n => ({ ...n, data: { ...n.data, isActive: false } })),
        currentEdges: edges.map(e => ({ 
          ...e, 
          animated: false, 
          style: { stroke: '#334155', strokeWidth: 2 } 
        }))
      };
    }

    const currentLog = logs[simIndex];
    
    // Determine active path
    let sourceNodeId = '';
    let targetNodeId = '';

    const newNodes = nodes.map(n => {
      if (n.data.label === currentLog.sourceState) sourceNodeId = n.id;
      if (n.data.label === currentLog.targetState) targetNodeId = n.id;

      const isActive = n.data.label === currentLog.targetState;
      return { ...n, data: { ...n.data, isActive } };
    });

    const newEdges = edges.map(e => {
      const isCurrentTransition = e.source === sourceNodeId && e.target === targetNodeId && e.label === currentLog.event;
      return {
        ...e,
        animated: isCurrentTransition,
        style: { 
          stroke: isCurrentTransition ? '#38bdf8' : '#334155', 
          strokeWidth: isCurrentTransition ? 3 : 2 
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isCurrentTransition ? '#38bdf8' : '#334155',
        }
      };
    });

    return { currentNodes: newNodes, currentEdges: newEdges };
  }, [nodes, edges, simIndex, logs]);

  const activeLog = simIndex >= 0 && simIndex < logs.length ? logs[simIndex] : null;

  return (
    <div className="h-screen w-full flex bg-slate-950 font-sans text-slate-200 overflow-hidden">
      
      {/* Sidebar Controls */}
      <div className="w-80 border-r border-slate-800 flex flex-col shrink-0 bg-slate-900/30 z-10 overflow-hidden">
        <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-sky-500 rounded-md flex items-center justify-center font-bold text-slate-900">SM</div>
             <h1 className="text-lg font-semibold tracking-tight text-slate-200">State Machine <span className="text-slate-500 font-normal">Sim</span></h1>
          </div>
          <button 
            onClick={() => setShowDocs(true)}
            className="p-1.5 hover:bg-slate-800 rounded-md text-slate-500 transition-colors"
            title="Documentation"
          >
            <Info className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 flex-1 overflow-y-auto space-y-6">
          
          {/* File Uploads */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Papyrus XMI File</label>
              <label className="cursor-pointer flex items-center justify-center gap-2 w-full border border-slate-800 border-dashed rounded-lg p-3 hover:border-sky-500/50 hover:bg-slate-800/50 transition-colors bg-slate-900/50 text-slate-400 text-sm">
                <Upload className="w-4 h-4" />
                <span>Upload XMI</span>
                <input type="file" accept=".xml,.xmi" className="hidden" onChange={handleXMIUpload} />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Execution Logs (JSON)</label>
              <label className="cursor-pointer flex items-center justify-center gap-2 w-full border border-slate-800 border-dashed rounded-lg p-3 hover:border-sky-500/50 hover:bg-slate-800/50 transition-colors bg-slate-900/50 text-slate-400 text-sm">
                <FileJson className="w-4 h-4" />
                <span>Upload Logs</span>
                <input type="file" accept=".json" className="hidden" onChange={handleLogUpload} />
              </label>
            </div>
          </div>

          <hr className="border-slate-800/50" />

          {/* Simulation Controls */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Simulation</label>
            
            <div className="flex gap-2 justify-center mb-4">
              <button 
                onClick={() => setSimIndex(prev => Math.max(-1, prev - 1))}
                disabled={simIndex < 0}
                className="p-2 rounded hover:bg-slate-800 disabled:opacity-50 text-slate-400 hover:text-slate-200 transition-colors"
                title="Previous step"
              >
                <SkipBack className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                disabled={logs.length === 0 || simIndex >= logs.length - 1}
                className="p-2 rounded-full bg-slate-200 text-slate-900 hover:bg-white disabled:opacity-50 disabled:bg-slate-700 disabled:text-slate-500 transition-colors shadow-sm"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
              </button>
              <button 
                onClick={() => setSimIndex(prev => Math.min(logs.length - 1, prev + 1))}
                disabled={simIndex >= logs.length - 1}
                className="p-2 rounded hover:bg-slate-800 disabled:opacity-50 text-slate-400 hover:text-slate-200 transition-colors"
                title="Next step"
              >
                <SkipForward className="w-5 h-5" />
              </button>
            </div>

            <div className="flex justify-between text-xs text-slate-500 mb-2 font-medium">
              <span>Step: {simIndex >= 0 ? simIndex + 1 : 0} / {logs.length}</span>
            </div>

            {/* Scrubber */}
            <input 
              type="range" 
              min="-1" 
              max={logs.length > 0 ? logs.length - 1 : 0} 
              value={simIndex} 
              onChange={(e) => setSimIndex(parseInt(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
              disabled={logs.length === 0}
            />
          </div>

          {/* Current Event Info */}
          {activeLog && (
            <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700 mt-4 text-sm animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex justify-between text-[10px] font-mono text-slate-500 mb-2 border-b border-slate-700/50 pb-2">
                <span>{new Date(activeLog.timestamp).toLocaleTimeString()}</span>
                <span>{activeLog.user}</span>
              </div>
              <div className="space-y-1">
                <div className="text-sm font-medium text-sky-400 font-mono mb-1">{activeLog.event}</div>
                <div className="text-[11px] text-slate-400">
                  Transition: {activeLog.sourceState} <span className="mx-1 text-slate-500">→</span> <span className="font-semibold text-slate-300">{activeLog.targetState}</span>
                </div>
              </div>
            </div>
          )}
          
          {simIndex === -1 && logs.length > 0 && (
             <div className="bg-sky-900/20 text-sky-400 p-3 rounded-lg text-sm text-center font-medium border border-sky-800/50">
               Ready to simulate {logs.length} transitions. Press play.
             </div>
          )}
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 relative bg-[radial-gradient(#1e293b_1px,transparent_1px)] bg-[size:24px_24px]">
        <ReactFlow
          nodes={currentNodes}
          edges={currentEdges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={smNodeTypes}
          fitView
          minZoom={0.2}
          className="[&_.react-flow__pane]:!bg-transparent"
        >
          <Background color="transparent" />
          <Controls className="!bg-slate-900 !border-slate-800 [&>button]:!border-b-slate-800 [&>button]:!bg-slate-900 [&>button>svg]:!fill-slate-400 hover:[&>button]:!bg-slate-800" />
        </ReactFlow>
      </div>

      {/* Documentation Modal */}
      {showDocs && (
        <div className="fixed inset-0 bg-slate-950/80 z-50 flex items-center justify-center p-6 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-800">
            <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
              <h2 className="text-lg font-bold text-slate-200 flex items-center gap-2">
                <Code className="w-5 h-5 text-sky-400" />
                Integration Guide
              </h2>
              <button 
                onClick={() => setShowDocs(false)}
                className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200 transition-colors border border-transparent"
              >
                ✕
              </button>
            </div>
            <div className="p-6 overflow-y-auto font-sans leading-relaxed text-slate-300">
              <h3 className="font-semibold text-lg text-slate-200 mb-2">Required Log Format (JSON)</h3>
              <p className="mb-4 text-sm text-slate-400">
                Upload a JSON array containing execution logs. The simulator uses <code className="font-mono text-sky-400">sourceState</code>, <code className="font-mono text-sky-400">targetState</code>, and <code className="font-mono text-sky-400">event</code> to animate the state machine graph over time.
              </p>
              <pre className="bg-slate-950 text-slate-300 p-4 rounded-xl overflow-x-auto text-sm mb-8 shadow-inner border border-slate-800/50 font-mono">
{`[
  {
    "timestamp": "2026-04-22T10:00:00Z",
    "user": "developer_john",
    "event": "E_SUBMIT",
    "sourceState": "CREATED",
    "targetState": "PENDING"
  }
]`}
              </pre>

              <h3 className="font-semibold text-lg text-slate-200 mb-2">Spring State Machine Listener</h3>
              <p className="mb-4 text-sm text-slate-400">
                You can capture these logs automatically in your Spring Boot backend by extending <code className="font-mono text-sky-400">StateMachineListenerAdapter</code>.
                Whenever a <code className="font-mono text-sky-400">transitionEnded</code> event fires, capture the nodes and output them as JSON to a file, database, or ELK stack.
              </p>
              <pre className="bg-slate-950 text-slate-300 p-4 rounded-xl overflow-x-auto text-sm shadow-inner border border-slate-800/50 font-mono">
                <code className="text-emerald-400">import</code> org.springframework.statemachine.listener.StateMachineListenerAdapter;{'\n'}
                <code className="text-emerald-400">import</code> org.springframework.statemachine.state.State;{'\n'}
                <code className="text-emerald-400">import</code> org.springframework.statemachine.transition.Transition;{'\n'}
                <code className="text-emerald-400">import</code> org.springframework.messaging.Message;{'\n'}
                {JAVA_LISTENER_CODE.split('\n').filter((_, i) => i > 3).join('\n')}
              </pre>
            </div>
            <div className="p-4 border-t border-slate-800 bg-slate-900/50 flex justify-end">
              <button 
                onClick={() => setShowDocs(false)}
                className="px-4 py-2 bg-slate-200 text-slate-900 rounded-lg font-semibold hover:bg-white transition shadow-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

