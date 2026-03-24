import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { SparklesCore } from '../components/ui/SparklesCore';

const BOOT_LINES = [
  { text: '> INITIALIZING CRYMEX v2.0...', color: '#00e5c8', bold: false },
  { text: '> CONNECTING SENTINEL NETWORK...', color: '#00e5c8', bold: false },
  { text: '> LOADING CRIME DATABASE...', color: '#00e5c8', bold: false },
  { text: '> ACCESS GRANTED', color: '#00ff88', bold: true }
];

const BootScreen = ({ onComplete }) => {
  const [bootFading, setBootFading] = useState(false);
  const [currentLine, setCurrentLine] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [showCursor, setShowCursor] = useState(true);

  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setShowCursor(s => !s);
    }, 500);
    return () => clearInterval(cursorInterval);
  }, []);

  useEffect(() => {
    if (currentLine >= BOOT_LINES.length) {
      const waitTimer = setTimeout(() => {
        setBootFading(true);
        setTimeout(() => onComplete(), 300);
      }, 300);
      return () => clearTimeout(waitTimer);
    }

    const targetText = BOOT_LINES[currentLine].text;
    let index = 0;
    
    const startTyping = setTimeout(() => {
      const typeInterval = setInterval(() => {
        if (index <= targetText.length) {
          setCurrentText(targetText.slice(0, index));
          index++;
        } else {
          clearInterval(typeInterval);
          setTimeout(() => {
            setCurrentLine(curr => curr + 1);
            setCurrentText('');
          }, 200);
        }
      }, 12);
      return () => clearInterval(typeInterval);
    }, currentLine === 0 ? 0 : 200);

    return () => clearTimeout(startTyping);
  }, [currentLine, onComplete]);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 50, backgroundColor: '#000000',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      opacity: bootFading ? 0 : 1, transition: 'opacity 0.3s ease'
    }}>
      <div style={{ fontFamily: 'monospace', fontSize: '14px', maxWidth: '400px', width: '100%', padding: '0 40px' }}>
        {BOOT_LINES.slice(0, currentLine).map((line, i) => (
          <div key={i} style={{ color: line.color, marginBottom: '8px', fontWeight: line.bold ? 'bold' : 'normal' }}>{line.text}</div>
        ))}
        {currentLine < BOOT_LINES.length && (
          <div style={{ color: BOOT_LINES[currentLine].color, marginBottom: '8px', fontWeight: BOOT_LINES[currentLine].bold ? 'bold' : 'normal' }}>
            {currentText}{showCursor ? '_' : ' '}
          </div>
        )}
      </div>
    </div>
  );
};

const CinematicTransition = ({ onComplete }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      style={{
        position: 'fixed', inset: 0, background: '#000', zIndex: 40,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', gap: '20px'
      }}
      exit={{ opacity: 0 }}
    >
      {/* Logo reveal */}
      <motion.div
        initial={{ scale: 0.3, opacity: 0, filter: 'blur(20px)' }}
        animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        style={{ fontSize: '80px', fontWeight: '900', letterSpacing: '-1px' }}
      >
        <span style={{ color: '#00e5c8' }}>C</span>
        <span style={{ color: '#ffffff' }}>ryme</span>
        <span style={{ color: '#ff5c7a' }}>X</span>
      </motion.div>

      {/* Glow line */}
      <motion.div
        initial={{ scaleX: 0, originX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 1.2, duration: 0.6, ease: 'easeInOut' }}
        style={{
          width: '100%', maxWidth: '800px', height: '1px',
          background: 'linear-gradient(90deg, transparent, #00e5c8, white, #00e5c8, transparent)',
          boxShadow: '0 0 20px #00e5c8, 0 0 40px rgba(0,229,200,0.5)',
        }}
      />

      {/* Flash overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.8, 0] }}
        transition={{ delay: 2.0, duration: 0.4 }}
        style={{
          position: 'fixed', inset: 0, background: 'rgba(0,229,200,0.08)', pointerEvents: 'none'
        }}
      />
    </motion.div>
  );
};


const Login = () => {
  const [phase, setPhase] = useState(() => {
    const bootPlayed = sessionStorage.getItem('crymex_boot_played');
    return bootPlayed ? 'main' : 'boot';
  }); // 'boot' | 'cinematic' | 'main'
  const [hoveredPublic, setHoveredPublic] = useState(false);
  const [hoveredGovt, setHoveredGovt] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <style>{`
        @keyframes linePulse {
          0%, 100% { opacity: 0.4; box-shadow: 0 0 8px rgba(0,229,200,0.3); }
          50% { opacity: 1; box-shadow: 0 0 15px rgba(0,229,200,0.8), 0 0 30px rgba(0,229,200,0.4), 0 0 60px rgba(0,229,200,0.2); }
        }
      `}</style>
      
      <AnimatePresence>
        {phase === 'boot' && <BootScreen key="boot" onComplete={() => {
          sessionStorage.setItem('crymex_boot_played', 'true');
          setTimeout(() => setPhase('cinematic'), 200);
        }} />}
        {phase === 'cinematic' && <CinematicTransition key="cinematic" onComplete={() => setPhase('main')} />}
      </AnimatePresence>

      {phase === 'main' && (
        <div style={{
          width: '100vw', height: '100vh', backgroundColor: '#000000',
          display: 'flex', flexDirection: 'row', position: 'relative', overflow: 'hidden',
          fontFamily: 'sans-serif'
        }}>
          
          {/* Sparkles (Bottom 55% only) */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '55vh', zIndex: 1 }}>
            <SparklesCore
              background="transparent"
              particleColor="#ffffff"
              particleDensity={120}
              speed={0.8}
              minSize={0.4}
              maxSize={1.8}
              className="w-full h-full"
            />
          </div>

          {/* Dark Fade Overlay on top of sparkles */}
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0, height: '55vh', zIndex: 2, pointerEvents: 'none',
            background: 'linear-gradient(180deg, #000000 0%, rgba(0,0,0,0.6) 30%, rgba(0,0,0,0) 60%)'
          }} />

          {/* CENTER CRYMEX LOGO */}
          <div style={{
            position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 30,
            pointerEvents: 'none'
          }}>
            <motion.div
              initial={{ opacity: 0, y: -60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5, type: 'spring' }}
              style={{ textAlign: 'center' }}
            >
              <div style={{ fontSize: '52px', fontWeight: '800', letterSpacing: '-1px', display: 'block', lineHeight: 1 }}>
                <span style={{ color: '#00e5c8' }}>C</span>
                <span style={{ color: '#ffffff' }}>ryme</span>
                <span style={{ color: '#ff5c7a' }}>X</span>
              </div>
              
              <div style={{ fontSize: '10px', letterSpacing: '5px', color: 'rgba(255,255,255,0.25)', fontFamily: 'monospace', marginTop: '6px', display: 'block' }}>
                URBAN CRIME INTELLIGENCE PLATFORM
              </div>

              {/* Glowing Line underneath */}
              <motion.div
                initial={{ opacity: 0, scaleX: 0 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ delay: 0.6, duration: 0.8 }}
                style={{
                  width: '280px', height: '1px', margin: '10px auto 0',
                  background: 'linear-gradient(90deg, transparent, rgba(0,229,200,0.9) 30%, rgba(255,255,255,1) 50%, rgba(0,229,200,0.9) 70%, transparent)',
                  animation: 'linePulse 2.5s ease-in-out infinite',
                  transformOrigin: 'center'
                }}
              />
            </motion.div>
          </div>

          {/* CORNER DECORATIONS */}
          <div style={{ position: 'fixed', top: '20px', left: '20px', width: '16px', height: '16px', borderTop: '1px solid rgba(0,229,200,0.15)', borderLeft: '1px solid rgba(0,229,200,0.15)', zIndex: 10 }} />
          <div style={{ position: 'fixed', bottom: '20px', left: '20px', width: '16px', height: '16px', borderBottom: '1px solid rgba(0,229,200,0.15)', borderLeft: '1px solid rgba(0,229,200,0.15)', zIndex: 10 }} />
          <div style={{ position: 'fixed', top: '20px', right: '20px', width: '16px', height: '16px', borderTop: '1px solid rgba(255,92,122,0.15)', borderRight: '1px solid rgba(255,92,122,0.15)', zIndex: 10 }} />
          <div style={{ position: 'fixed', bottom: '20px', right: '20px', width: '16px', height: '16px', borderBottom: '1px solid rgba(255,92,122,0.15)', borderRight: '1px solid rgba(255,92,122,0.15)', zIndex: 10 }} />

          {/* LEFT HALF */}
          <motion.div
            initial={{ clipPath: 'inset(0 100% 0 0)' }}
            animate={{ clipPath: 'inset(0 0% 0 0)' }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            onMouseEnter={() => setHoveredPublic(true)}
            onMouseLeave={() => setHoveredPublic(false)}
            onClick={() => navigate('/login/public')}
            style={{
              width: '50%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', position: 'relative', zIndex: 10
            }}
          >
            <div style={{ fontSize: '10px', letterSpacing: '6px', color: 'rgba(0,229,200,0.4)', fontFamily: 'monospace', marginBottom: '16px' }}>CITIZEN ACCESS</div>
            
            <div style={{
              width: '52px', height: '52px', borderRadius: '50%', border: '1px solid rgba(0,229,200,0.3)', background: 'rgba(0,229,200,0.06)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px',
              filter: hoveredPublic ? 'drop-shadow(0 0 12px rgba(0,229,200,0.5))' : 'none', transition: 'all 0.3s'
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#00e5c8' }}>
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
            </div>

            <div style={{ fontSize: '64px', fontWeight: '900', color: 'white', letterSpacing: '-3px', lineHeight: 1, margin: 0 }}>PUBLIC</div>
            <div style={{
              fontSize: '64px', fontWeight: '900', color: '#00e5c8', letterSpacing: '-3px', lineHeight: 1, margin: 0,
              textShadow: hoveredPublic ? '0 0 30px rgba(0,229,200,0.4)' : 'none', transition: 'all 0.3s'
            }}>PORTAL</div>

            <div style={{ marginTop: '16px', fontSize: '12px', color: 'rgba(255,255,255,0.25)', maxWidth: '260px', textAlign: 'center', lineHeight: 1.7 }}>
              Report crimes, view live heatmaps, plan safe routes and stay protected
            </div>

            <div style={{
              marginTop: '28px', background: hoveredPublic ? 'rgba(0,229,200,0.06)' : 'transparent',
              border: '1px solid', borderColor: hoveredPublic ? 'rgba(0,229,200,0.5)' : 'rgba(0,229,200,0.25)',
              color: '#00e5c8', padding: '11px 36px', borderRadius: '3px', fontSize: '10px', letterSpacing: '4px',
              transition: 'all 0.3s'
            }}>
              ENTER &rarr;
            </div>
          </motion.div>

          {/* RIGHT HALF */}
          <motion.div
            initial={{ clipPath: 'inset(0 0 0 100%)' }}
            animate={{ clipPath: 'inset(0 0 0 0%)' }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            onMouseEnter={() => setHoveredGovt(true)}
            onMouseLeave={() => setHoveredGovt(false)}
            onClick={() => navigate('/login/government')}
            style={{
              width: '50%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', position: 'relative', zIndex: 10
            }}
          >
            <div style={{ fontSize: '10px', letterSpacing: '6px', color: 'rgba(255,92,122,0.4)', fontFamily: 'monospace', marginBottom: '16px' }}>CLASSIFIED ACCESS</div>
            
            <div style={{
              width: '52px', height: '52px', borderRadius: '50%', border: '1px solid rgba(255,92,122,0.3)', background: 'rgba(255,92,122,0.06)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px',
              filter: hoveredGovt ? 'drop-shadow(0 0 12px rgba(255,92,122,0.5))' : 'none', transition: 'all 0.3s'
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#ff5c7a' }}>
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>

            <div style={{ fontSize: '64px', fontWeight: '900', color: 'white', letterSpacing: '-3px', lineHeight: 1, margin: 0 }}>GOVT</div>
            <div style={{
              fontSize: '64px', fontWeight: '900', color: '#ff5c7a', letterSpacing: '-3px', lineHeight: 1, margin: 0,
              textShadow: hoveredGovt ? '0 0 30px rgba(255,92,122,0.4)' : 'none', transition: 'all 0.3s'
            }}>PORTAL</div>

            <div style={{ marginTop: '16px', fontSize: '12px', color: 'rgba(255,255,255,0.25)', maxWidth: '260px', textAlign: 'center', lineHeight: 1.7 }}>
              Monitor patterns, analyze data, manage reports and enforce safety
            </div>

            <div style={{
              marginTop: '28px', background: hoveredGovt ? 'rgba(255,92,122,0.06)' : 'transparent',
              border: '1px solid', borderColor: hoveredGovt ? 'rgba(255,92,122,0.5)' : 'rgba(255,92,122,0.25)',
              color: '#ff5c7a', padding: '11px 36px', borderRadius: '3px', fontSize: '10px', letterSpacing: '4px',
              transition: 'all 0.3s'
            }}>
              ENTER &rarr;
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
};

export default Login;