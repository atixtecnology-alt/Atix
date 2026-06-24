import { useEffect, useRef } from 'react';

interface PageTransitionProps {
  children: React.ReactNode;
}

export function PageTransition({ children }: PageTransitionProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    node.classList.remove('page-transition-entered');
    requestAnimationFrame(() => {
      node.classList.add('page-transition-entered');
    });
  }, [children]);

  return (
    <div ref={containerRef} className="page-transition">
      {children}
    </div>
  );
}
