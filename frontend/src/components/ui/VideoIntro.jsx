import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

const VideoIntro = ({ onComplete }) => {
  const videoRef = useRef(null);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Ensure video plays
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        console.log("Autoplay prevented:", error);
        // If autoplay is blocked, we still want to finish intro
        setTimeout(() => {
           setFadeOut(true);
           setTimeout(onComplete, 800);
        }, 3000);
      });
    }

    const handleEnded = () => {
      setFadeOut(true);
      // Wait for the exit animation to complete before calling onComplete
      setTimeout(onComplete, 800);
    };

    video.addEventListener('ended', handleEnded);
    return () => {
      if (video) video.removeEventListener('ended', handleEnded);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[10000] bg-black flex items-center justify-center overflow-hidden">
      <AnimatePresence>
        {!fadeOut && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="relative w-full h-full flex items-center justify-center"
          >
            {/* The Video Core */}
            <video
              ref={videoRef}
              src="/static/assets/3.4.mp4"
              muted
              playsInline
              className="w-full h-full object-cover"
            />

            {/* Cyber Overlay: Scanlines */}
            <div 
              className="absolute inset-0 pointer-events-none opacity-20"
              style={{
                background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,229,200,0.1) 2px, rgba(0,229,200,0.1) 4px)',
              }}
            />

            {/* Cyber Overlay: Vignette & Glow */}
            <div 
              className="absolute inset-0 pointer-events-none shadow-[inset_0_0_150px_rgba(0,0,0,0.8)]"
              style={{
                background: 'radial-gradient(circle at center, transparent 30%, rgba(0,0,0,0.7) 100%)',
              }}
            />

            {/* Branding & Matrix Initialization */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 1, ease: "easeOut" }}
              className="absolute bottom-[12%] left-1/2 -translate-x-1/2 text-center z-10"
            >
              <div className="text-4xl font-black text-white tracking-tighter mb-2 flex items-center justify-center gap-1 uppercase">
                <span className="text-[#00e5c8]">C</span>
                RYME
                <span className="text-[#ff5c7a]">X</span>
              </div>
              
              <div className="text-[10px] text-white/40 font-black tracking-[6px] uppercase mb-6 flex items-center justify-center gap-3">
                 <div className="w-1.5 h-1.5 rounded-full bg-[#00e5c8] animate-ping" />
                 Initializing Threat Matrix
              </div>

              {/* Progress Bar Container */}
              <div className="w-[280px] h-[3px] bg-white/5 rounded-full overflow-hidden border border-white/5 backdrop-blur-sm">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 4.5, ease: "easeInOut" }}
                  className="h-full bg-gradient-to-r from-[#00e5c8] via-[#3b82f6] to-[#00e5c8] bg-[length:200%_100%] animate-gradient-x"
                />
              </div>
              
              <div className="mt-3 text-[8px] font-mono text-white/20 uppercase tracking-widest">
                 System Version 4.0.0-BETA // Secure Uplink Established
              </div>
            </motion.div>

            {/* Corner Bracket Accents (High-Tech Feel) */}
            <div className="absolute top-10 left-10 w-12 h-12 border-t-2 border-l-2 border-[#00e5c8]/30 rounded-tl-xl" />
            <div className="absolute top-10 right-10 w-12 h-12 border-t-2 border-r-2 border-[#00e5c8]/30 rounded-tr-xl" />
            <div className="absolute bottom-10 left-10 w-12 h-12 border-b-2 border-l-2 border-[#00e5c8]/30 rounded-bl-xl" />
            <div className="absolute bottom-10 right-10 w-12 h-12 border-b-2 border-r-2 border-[#00e5c8]/30 rounded-br-xl" />
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Final Fade Integration (holds black for a beat) */}
      <AnimatePresence>
        {fadeOut && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="fixed inset-0 bg-black z-[10001]"
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default VideoIntro;
