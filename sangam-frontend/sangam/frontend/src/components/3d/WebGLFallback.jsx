import React from 'react';

export function WebGLFallback() {
  const particles = Array.from({ length: 20 });

  return (
    <div className="webgl-fallback-container absolute inset-0 overflow-hidden bg-slate-900">
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a1628] to-[#050a12]" />
      
      {particles.map((_, i) => {
        const size = Math.random() * 6 + 2;
        const left = Math.random() * 100;
        const top = Math.random() * 100;
        const animationDuration = Math.random() * 10 + 10;
        const animationDelay = Math.random() * 5;

        return (
          <div
            key={i}
            className="css-particle absolute rounded-full bg-[#22c55e] shadow-[0_0_10px_#22c55e]"
            style={{
              width: `${size}px`,
              height: `${size}px`,
              left: `${left}%`,
              top: `${top}%`,
              opacity: Math.random() * 0.5 + 0.1,
              animation: `float-particle ${animationDuration}s ease-in-out ${animationDelay}s infinite alternate`
            }}
          />
        );
      })}
      
      <style>{`
        @keyframes float-particle {
          0% { transform: translateY(0) translateX(0); }
          100% { transform: translateY(-50px) translateX(20px); }
        }
      `}</style>
    </div>
  );
}

export default WebGLFallback;
