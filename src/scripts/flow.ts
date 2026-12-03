const SVG_NS = 'http://www.w3.org/2000/svg';

type Point = { x: number; y: number };

/**
 * Draws a curved connector from every node to the core of each `[data-flow]`
 * diagram, with a light pulse running along it. The connectors are redrawn on
 * resize, since the grid switches between a horizontal and a vertical layout.
 */
export function initFlow(): void {
  document.querySelectorAll<HTMLElement>('[data-flow]').forEach((flow) => {
    const grid = flow.querySelector<HTMLElement>('.flow__grid');
    const svg = flow.querySelector<SVGSVGElement>('.flow__lines');
    const core = flow.querySelector<HTMLElement>('[data-flow-core]');
    const nodes = flow.querySelectorAll<HTMLElement>('[data-flow-node]');

    if (!grid || !svg || !core || nodes.length === 0) return;

    const group = document.createElementNS(SVG_NS, 'g');
    svg.appendChild(group);

    const draw = (): void => {
      const origin = grid.getBoundingClientRect();
      const axis = getComputedStyle(grid)
        .getPropertyValue('--flow-axis')
        .trim();
      const coreBox = relativeBox(core, origin);

      svg.setAttribute('viewBox', `0 0 ${origin.width} ${origin.height}`);
      group.replaceChildren();

      nodes.forEach((node, index) => {
        const box = relativeBox(node, origin);
        const [from, to] = endpoints(box, coreBox, axis === 'y' ? 'y' : 'x');
        const d = curve(from, to, axis === 'y' ? 'y' : 'x');

        [
          path(d, 'flow__path'),
          path(d, 'flow__pulse', index),
          dot(from),
          dot(to),
        ].forEach((element) => group.appendChild(element));
      });
    };

    new ResizeObserver(draw).observe(grid);
    document.fonts?.ready.then(draw);
  });
}

function relativeBox(element: HTMLElement, origin: DOMRect): DOMRect {
  const box = element.getBoundingClientRect();
  return new DOMRect(box.x - origin.x, box.y - origin.y, box.width, box.height);
}

function endpoints(node: DOMRect, core: DOMRect, axis: 'x' | 'y'): Point[] {
  if (axis === 'x') {
    const leftSide = node.x + node.width / 2 < core.x + core.width / 2;
    return [
      { x: leftSide ? node.right : node.left, y: node.y + node.height / 2 },
      { x: leftSide ? core.left : core.right, y: core.y + core.height / 2 },
    ];
  }

  const above = node.y + node.height / 2 < core.y + core.height / 2;
  return [
    { x: node.x + node.width / 2, y: above ? node.bottom : node.top },
    { x: core.x + core.width / 2, y: above ? core.top : core.bottom },
  ];
}

function curve(from: Point, to: Point, axis: 'x' | 'y'): string {
  if (axis === 'x') {
    const mid = (to.x - from.x) / 2;
    return `M${from.x},${from.y} C${from.x + mid},${from.y} ${to.x - mid},${to.y} ${to.x},${to.y}`;
  }

  const mid = (to.y - from.y) / 2;
  return `M${from.x},${from.y} C${from.x},${from.y + mid} ${to.x},${to.y - mid} ${to.x},${to.y}`;
}

function path(d: string, className: string, index?: number): SVGPathElement {
  const element = document.createElementNS(SVG_NS, 'path');
  element.setAttribute('d', d);
  element.setAttribute('class', className);
  element.setAttribute('pathLength', '100');

  if (index !== undefined) {
    element.setAttribute('filter', 'url(#flow-glow)');
    // Pulses leave in pairs, so the core receives two at a time.
    element.style.animationDelay = `${(index % 2) * -0.25}s`;
  }

  return element;
}

function dot({ x, y }: Point): SVGCircleElement {
  const element = document.createElementNS(SVG_NS, 'circle');
  element.setAttribute('cx', String(x));
  element.setAttribute('cy', String(y));
  element.setAttribute('r', '3');
  element.setAttribute('class', 'flow__dot');
  return element;
}
