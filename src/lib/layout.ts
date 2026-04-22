import dagre from 'dagre';
import { Node, Edge } from '@xyflow/react';
import { SMNode, SMEdge } from './parseXMI';

export function getLayoutedElements(
  smNodes: SMNode[],
  smEdges: SMEdge[],
  direction = 'TB'
) {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  // Increase spacing for better readability
  dagreGraph.setGraph({ rankdir: direction, ranksep: 100, nodesep: 100 });

  smNodes.forEach((node) => {
    // Estimating dimensions based on type and content
    let width = 150;
    let height = 50;

    if (node.type === 'initial' || node.type === 'final' || node.type === 'choice' || node.type === 'junction') {
      width = 40;
      height = 40;
    } else {
      // rough dynamic width
      width = Math.max(100, node.name.length * 10 + 40);
    }

    dagreGraph.setNode(node.id, { width, height });
  });

  smEdges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const newNodes: Node[] = smNodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      id: node.id,
      type: 'smNode',
      targetPosition: direction === 'LR' ? 'left' as any : 'top' as any,
      sourcePosition: direction === 'LR' ? 'right' as any : 'bottom' as any,
      position: {
        x: nodeWithPosition.x - nodeWithPosition.width / 2,
        y: nodeWithPosition.y - nodeWithPosition.height / 2,
      },
      data: {
        label: node.name,
        type: node.type,
      },
      style: { opacity: 1 } // Ensure they are visible
    };
  });

  const newEdges: Edge[] = smEdges.map((edge) => {
    return {
      id: edge.id,
      source: edge.source,
      target: edge.target,
      label: edge.event,
      type: 'smoothstep',
      animated: false, // Default false, simulator will animate
    };
  });

  return { nodes: newNodes, edges: newEdges };
}
