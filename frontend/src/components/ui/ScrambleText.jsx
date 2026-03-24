import { useEffect, useState, useRef } from 'react';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*!><[]{}';

export default function ScrambleText({ 
  text, 
  className, 
  delay = 0,
  glitchInterval = 4000,
  style = {}
}) {
  const [displayed, setDisplayed] = useState(
    () => text.split('').map(() => 
      CHARS[Math.floor(Math.random() * CHARS.length)]
    ).join('')
  );
  const [isGlitching, setIsGlitching] = useState(false);
  const intervalRef = useRef(null);

  // SCRAMBLE EFFECT on mount
  useEffect(() => {
    let iteration = 0;
    let timeout;
    
    timeout = setTimeout(() => {
      const interval = setInterval(() => {
        setDisplayed(
          text.split('').map((char, i) => {
            if (char === ' ') return ' ';
            if (i < iteration) return text[i];
            return CHARS[Math.floor(Math.random() * CHARS.length)];
          }).join('')
        );
        
        if (iteration >= text.length) {
          clearInterval(interval);
          setDisplayed(text);
        }
        
        iteration += 0.5;
      }, 40);
      
      return () => clearInterval(interval);
    }, delay);
    
    return () => clearTimeout(timeout);
  }, [text, delay]);

  useEffect(() => {
    // Stop glitching after 15 seconds of uptime
    const stopTimer = setTimeout(() => {
      clearInterval(intervalRef.current);
      setDisplayed(text);
      setIsGlitching(false);
    }, 15000);

    const triggerGlitch = () => {
      setIsGlitching(true);
      
      let glitchCount = 0;
      const glitchIntervalLocal = setInterval(() => {
        setDisplayed(
          text.split('').map((char, i) => {
            if (char === ' ') return ' ';
            if (Math.random() > 0.7) {
              return CHARS[Math.floor(Math.random() * CHARS.length)];
            }
            return char;
          }).join('')
        );
        
        glitchCount++;
        if (glitchCount > 6) {
          clearInterval(glitchIntervalLocal);
          setDisplayed(text);
          setIsGlitching(false);
        }
      }, 60);
    };

    intervalRef.current = setInterval(
      triggerGlitch, 
      glitchInterval + Math.random() * 2000
    );
    
    return () => {
      clearInterval(intervalRef.current);
      clearTimeout(stopTimer);
    };
  }, [text, glitchInterval]);

  return (
    <span
      className={className}
      style={{
        position: 'relative',
        display: 'inline-block',
        ...style
      }}
    >
      {/* Main text */}
      <span style={{ position: 'relative', zIndex: 1 }}>
        {displayed}
      </span>

      {/* Glitch layers - only visible during glitch */}
      {isGlitching && (
        <>
          {/* Red channel shift */}
          <span
            style={{
              position: 'absolute',
              top: 0,
              left: '2px',
              color: '#ff3b3b',
              opacity: 0.7,
              zIndex: 0,
              mixBlendMode: 'screen',
              clipPath: `inset(${Math.random() * 100}% 0 ${Math.random() * 50}% 0)`,
            }}
            aria-hidden
          >
            {displayed}
          </span>

          {/* Cyan channel shift */}
          <span
            style={{
              position: 'absolute',
              top: 0,
              left: '-2px',
              color: '#00e5c8',
              opacity: 0.7,
              zIndex: 0,
              mixBlendMode: 'screen',
              clipPath: `inset(${Math.random() * 50}% 0 ${Math.random() * 100}% 0)`,
            }}
            aria-hidden
          >
            {displayed}
          </span>
        </>
      )}
    </span>
  );
}
