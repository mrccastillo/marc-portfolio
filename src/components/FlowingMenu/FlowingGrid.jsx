import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';

export default function FlowingGrid({
  children,
  duration = 0.5,
  stretch = 0.6,
  textColor = 'inherit',
  bgColor = 'transparent',
  marqueeBgColor = '#18181b',
  marqueeTextColor = '#fff',
  className = '',
  style
}) {
  const rootRef = useRef(null);
  const contentRef = useRef(null);
  const overlayRef = useRef(null);
  const activeCellRef = useRef(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const content = contentRef.current;
    const overlay = overlayRef.current;
    const first = content.querySelector('[data-flowing-cell]');
    if (!first) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const edges = { top: 0, right: 0, bottom: 0, left: 0 };
    let timeline;
    let width;
    let height;

    const paint = () => {
      overlay.style.clipPath = `inset(${edges.top}px ${width - edges.right}px ${height - edges.bottom}px ${edges.left}px)`;
    };

    const moveTo = (cell, animate = true) => {
      activeCellRef.current = cell;
      const bounds = root.getBoundingClientRect();
      const tile = cell.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const target = {
        top: tile.top - bounds.top,
        right: tile.right - bounds.left,
        bottom: tile.bottom - bounds.top,
        left: tile.left - bounds.left
      };

      timeline?.kill();
      if (!animate || motion.matches) {
        Object.assign(edges, target);
        paint();
        return;
      }

      const leadingX = target.left + target.right > edges.left + edges.right ? 'right' : 'left';
      const leadingY = target.top + target.bottom > edges.top + edges.bottom ? 'bottom' : 'top';
      const trailingX = leadingX === 'right' ? 'left' : 'right';
      const trailingY = leadingY === 'bottom' ? 'top' : 'bottom';

      // The leading edges arrive first, then the trailing edges catch up to the tile.
      timeline = gsap.timeline({ defaults: { ease: 'power3.out' }, onUpdate: paint })
        .to(edges, { [leadingX]: target[leadingX], [leadingY]: target[leadingY], duration: duration * (1 - stretch * 0.25) }, 0)
        .to(edges, { [trailingX]: target[trailingX], [trailingY]: target[trailingY], duration: duration * (1 + stretch * 0.2) }, 0);
    };

    const onPointerOver = event => {
      if (event.pointerType === 'touch') return;
      const cell = event.target.closest?.('[data-flowing-cell]');
      if (cell && cell !== activeCellRef.current && content.contains(cell)) moveTo(cell);
    };
    const remeasure = () => moveTo(content.contains(activeCellRef.current) ? activeCellRef.current : first, false);
    const observer = new ResizeObserver(remeasure);

    remeasure();
    overlay.style.visibility = 'visible';
    observer.observe(root);
    root.addEventListener('pointerover', onPointerOver);
    motion.addEventListener('change', remeasure);

    return () => {
      timeline?.kill();
      observer.disconnect();
      root.removeEventListener('pointerover', onPointerOver);
      motion.removeEventListener('change', remeasure);
    };
  }, [children, duration, stretch]);

  return (
    <div
      ref={rootRef}
      className={`flowing-menu flowing-menu--grid ${className}`.trim()}
      style={{ backgroundColor: bgColor, color: textColor, ...style }}
    >
      <div ref={contentRef}>{children}</div>
      <div
        className="flowing-menu__grid-overlay"
        ref={overlayRef}
        aria-hidden="true"
        style={{ backgroundColor: marqueeBgColor, color: marqueeTextColor }}
      >
        {children}
      </div>
    </div>
  );
}
