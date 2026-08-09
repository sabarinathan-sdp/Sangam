import React, { useEffect, useState, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const easeOutExpo = (x) => {
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
};

export function AnimatedCounter({ value, duration = 1000, decimals = 1, prefix = '', suffix = '' }) {
  const [count, setCount] = useState(0);
  const reducedMotion = useReducedMotion();
  const startTimeRef = useRef(null);
  const requestRef = useRef(null);

  useEffect(() => {
    if (reducedMotion) {
      setCount(value);
      return;
    }

    const animate = (time) => {
      if (!startTimeRef.current) startTimeRef.current = time;
      const progress = time - startTimeRef.current;
      const percent = Math.min(progress / duration, 1);
      
      const easedProgress = easeOutExpo(percent);
      setCount(easedProgress * value);

      if (percent < 1) {
        requestRef.current = requestAnimationFrame(animate);
      } else {
        setCount(value);
      }
    };

    startTimeRef.current = null;
    requestRef.current = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(requestRef.current);
  }, [value, duration, reducedMotion]);

  return (
    <span>
      {prefix}{count.toFixed(decimals)}{suffix}
    </span>
  );
}

export default AnimatedCounter;
