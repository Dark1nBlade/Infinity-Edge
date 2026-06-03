import React, { useEffect, useRef } from 'react';
import CytoscapeComponent from 'react-cytoscapejs';
import cytoscape from 'cytoscape';
import canvas from 'cytoscape-canvas';
import svg from 'cytoscape-svg';
import { graphStyles } from '../data/graphStyles';

// Simple check and registration
if (typeof cytoscape.prototype.canvas !== 'function') {
  canvas(cytoscape);
}
if (typeof cytoscape.prototype.svg !== 'function') {
  svg(cytoscape);
}

const FluxMatrix = ({ elements, layout, onNodeSelect, onEdgeSelect, setCy }) => {
  const cyRef = useRef(null);
  const animIdRef = useRef(null);

  useEffect(() => {
    if (cyRef.current) {
      const cy = cyRef.current;
      cy.layout(layout).run();

      const handleTapNode = (evt) => onNodeSelect(evt.target.data());
      const handleTapEdge = (evt) => onEdgeSelect(evt.target.data());
      const handleTapCanvas = (evt) => {
        if (evt.target === cy) {
          onNodeSelect(null);
          onEdgeSelect(null);
        }
      };

      cy.on('tap', 'node', handleTapNode);
      cy.on('tap', 'edge', handleTapEdge);
      cy.on('tap', handleTapCanvas);

      // Flux Animation (Particles)
      let bottomLayer, topLayer, ctx;
      try {
        if (cy.canvas) {
          bottomLayer = cy.canvas({ zIndex: -1 });
          topLayer = cy.canvas({ zIndex: 1 });
          ctx = topLayer.getContext();
        }
      } catch (e) {
        console.error("Canvas extension failed:", e);
      }

      let particles = [];

      const createParticle = (edge) => {
        try {
          const sourceEndpoint = edge.sourceEndpoint();
          const targetEndpoint = edge.targetEndpoint();
          return {
            edge,
            progress: 0,
            speed: 0.005 + Math.random() * 0.01,
            color: edge.style('line-color')
          };
        } catch (e) {
          return null;
        }
      };

      let lastTime = 0;
      const animate = (time) => {
        if (!ctx) return;

        if (time - lastTime > 400) {
          cy.edges().forEach(edge => {
            if (Math.random() > 0.8) {
              const p = createParticle(edge);
              if (p) particles.push(p);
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
          } catch (e) {
            return false;
          }

          return true;
        });

        animIdRef.current = requestAnimationFrame(animate);
      };

      if (ctx) {
        animIdRef.current = requestAnimationFrame(animate);
      }

      // Keyboard shortcuts
      const handleKeyDown = (e) => {
        if (e.code === 'Space') {
          cy.userPanningEnabled(true);
        }
      };

      window.addEventListener('keydown', handleKeyDown);

      return () => {
        if (animIdRef.current) cancelAnimationFrame(animIdRef.current);
        window.removeEventListener('keydown', handleKeyDown);
        cy.off('tap', 'node', handleTapNode);
        cy.off('tap', 'edge', handleTapEdge);
        cy.off('tap', handleTapCanvas);
      };
    }
  }, [layout, onNodeSelect, onEdgeSelect, elements]);

  return (
    <div className="w-full h-full bg-slate-900 overflow-hidden relative">
      <CytoscapeComponent
        elements={CytoscapeComponent.normalizeElements(elements)}
        style={{ width: '100%', height: '100%' }}
        stylesheet={graphStyles}
        cy={(cy) => {
          cyRef.current = cy;
          if(setCy) setCy(cy);
        }}
        zoom={1}
        pan={{ x: 0, y: 0 }}
        minZoom={0.1}
        maxZoom={3}
      />
    </div>
  );
};

export default FluxMatrix;
