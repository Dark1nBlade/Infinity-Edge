import React, { useEffect, useRef } from 'react';
import cytoscape from 'cytoscape';
import canvas from 'cytoscape-canvas';
import svg from 'cytoscape-svg';
import { graphStyles } from '../data/graphStyles';

if (typeof cytoscape.prototype.canvas !== 'function') {
  canvas(cytoscape);
}
if (typeof cytoscape.prototype.svg !== 'function') {
  svg(cytoscape);
}

const FluxMatrix = ({ elements, layout, onNodeSelect, onEdgeSelect, setCy }) => {
  const ref = useRef(null);
  const cyRef = useRef(null);
  const animIdRef = useRef(null);

  useEffect(() => {
    if (!ref.current) return;

    const cy = cytoscape({
      container: ref.current,
      elements: elements,
      style: graphStyles,
      layout: { name: 'grid' },
      zoom: 1,
      pan: { x: 0, y: 0 },
      minZoom: 0.1,
      maxZoom: 3,
    });

    cyRef.current = cy;
    window.cy = cy;
    if (setCy) setCy(cy);

    cy.on('tap', 'node', (evt) => onNodeSelect(evt.target.data()));
    cy.on('tap', 'edge', (evt) => onEdgeSelect(evt.target.data()));
    cy.on('tap', (evt) => {
      if (evt.target === cy) {
        onNodeSelect(null);
        onEdgeSelect(null);
      }
    });

    if (cy.canvas) {
      const topLayer = cy.canvas({ zIndex: 1 });
      const ctx = topLayer.getContext();
      let particles = [];
      let lastTime = 0;

      const animate = (time) => {
        if (!ctx) return;
        if (time - lastTime > 400) {
          cy.edges().forEach(edge => {
            if (Math.random() > 0.8) {
              try {
                const sourceEndpoint = edge.sourceEndpoint();
                const targetEndpoint = edge.targetEndpoint();
                if (sourceEndpoint && targetEndpoint) {
                  particles.push({
                    edge,
                    progress: 0,
                    speed: 0.005 + Math.random() * 0.01,
                    color: edge.style('line-color')
                  });
                }
              } catch(e) {}
            }
          });
          lastTime = time;
        }
        topLayer.clear(ctx);
        particles = particles.filter(p => {
          p.progress += p.speed;
          if (p.progress >= 1) return false;
          try {
            const sourcePos = p.edge.sourceEndpoint();
            const targetPos = p.edge.targetEndpoint();
            const x = sourcePos.x + (targetPos.x - sourcePos.x) * p.progress;
            const y = sourcePos.y + (targetPos.y - sourcePos.y) * p.progress;
            ctx.fillStyle = p.color;
            ctx.shadowBlur = 4;
            ctx.shadowColor = p.color;
            ctx.beginPath();
            ctx.arc(x, y, 2.5, 0, Math.PI * 2);
            ctx.fill();
            return true;
          } catch (e) { return false; }
        });
        animIdRef.current = requestAnimationFrame(animate);
      };
      animIdRef.current = requestAnimationFrame(animate);
    }

    return () => {
      if (animIdRef.current) cancelAnimationFrame(animIdRef.current);
      cy.destroy();
    };
  }, []);

  useEffect(() => {
    if (cyRef.current) {
      const safeLayout = layout.name === 'cose' ? { name: 'breadthfirst', animate: true } : layout;
      try {
        cyRef.current.layout(safeLayout).run();
      } catch (e) {
        console.warn("Layout failed:", e);
      }
    }
  }, [layout.name]);

  useEffect(() => {
    if (cyRef.current) {
      cyRef.current.json({ elements });
    }
  }, [elements]);

  return <div ref={ref} className="w-full h-full bg-slate-900" />;
};

export default FluxMatrix;
