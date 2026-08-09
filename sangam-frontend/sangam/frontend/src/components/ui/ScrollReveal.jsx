import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function ScrollReveal({ children, className = '', delay = 0, direction = 'up' }) {
  const [isVisible, setIsVisible] = useState(false);
  const domRef = useRef();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    const currentRef = domRef.current;
    if (currentRef) observer.observe(currentRef);

    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, [reducedMotion]);

  const getDirectionStyles = () => {
    if (reducedMotion) return { transform: 'none', opacity: 1 };
    if (isVisible) return { transform: 'translate(0, 0)', opacity: 1 };

    switch (direction) {
      case 'up': return { transform: 'translateY(40px)', opacity: 0 };
      case 'down': return { transform: 'translateY(-40px)', opacity: 0 };
      case 'left': return { transform: 'translateX(40px)', opacity: 0 };
      case 'right': return { transform: 'translateX(-40px)', opacity: 0 };
      default: return { transform: 'translateY(40px)', opacity: 0 };
    }
  };

  return (
    <div
      ref={domRef}
      className={className}
      style={{
        ...getDirectionStyles(),
        transition: reducedMotion ? 'none' : `transform 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`
      }}
    >
      {children}
    </div>
  );
}

export default ScrollReveal;
