export interface SMNode {
  id: string;
  name: string;
  type: 'state' | 'initial' | 'final' | 'choice' | 'junction';
}

export interface SMEdge {
  id: string;
  source: string;
  target: string;
  event: string;
}

export function parseXMI(xmlString: string) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlString, 'text/xml');
  const nodes: SMNode[] = [];
  const edges: SMEdge[] = [];

  const vertices = Array.from(doc.querySelectorAll('subvertex'));
  vertices.forEach(v => {
    const id = v.getAttribute('xmi:id');
    const name = v.getAttribute('name') || '';
    const typeStr = v.getAttribute('xmi:type');
    let type: SMNode['type'] = 'state';

    if (typeStr === 'uml:Pseudostate') {
      const kind = v.getAttribute('kind');
      if (kind === 'initial' || !kind) type = 'initial';
      else if (kind === 'choice') type = 'choice';
      else if (kind === 'junction') type = 'junction';
    } else if (typeStr === 'uml:FinalState') {
      type = 'final';
    }

    if (id) nodes.push({ id, name, type });
  });

  const transitions = Array.from(doc.querySelectorAll('transition'));
  transitions.forEach(t => {
    const id = t.getAttribute('xmi:id') || Math.random().toString();
    const source = t.getAttribute('source');
    const target = t.getAttribute('target');
    let name = t.getAttribute('name') || '';

    // Papyrus can store the event name in different ways, checking for trigger
    const trigger = t.querySelector('trigger');
    if (trigger) {
      const triggerName = trigger.getAttribute('name');
      if (triggerName) name = triggerName;
    }

    if (source && target) {
      edges.push({ id, source, target, event: name });
    }
  });

  return { nodes, edges };
}
