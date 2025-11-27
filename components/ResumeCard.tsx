import React, { useState, useRef, useEffect } from 'react';
import { ResumeData } from '../types';

interface ResumeCardProps {
  data: ResumeData;
  active: boolean;
  onSwipe: (direction: 'left' | 'right') => void;
  onTap?: () => void;
  actionTrigger?: { direction: 'left' | 'right'; id: string } | null;
  isUrgent?: boolean;
}

const ResumeCard: React.FC<ResumeCardProps> = ({ data, active, onSwipe, onTap, actionTrigger, isUrgent }) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const startPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    // Reset position when data changes (new card loaded)
    setOffset({ x: 0, y: 0 });
    setIsDragging(false);
    setIsAnimating(false);
  }, [data.id]);

  useEffect(() => {
    // Handle external swipe trigger (e.g. from buttons)
    if (actionTrigger && actionTrigger.id === data.id && active && !isAnimating) {
      animateSwipe(actionTrigger.direction);
    }
  }, [actionTrigger, data.id, active]); // eslint-disable-line react-hooks/exhaustive-deps

  const animateSwipe = (direction: 'left' | 'right') => {
    setIsAnimating(true);
    const dirMult = direction === 'right' ? 1 : -1;
    // Fly off screen with rotation and slight drop
    const endX = dirMult * (window.innerWidth + 400); 
    const endY = 100; 

    setOffset({ x: endX, y: endY });

    // Wait for animation to finish before calling parent handler
    setTimeout(() => {
      onSwipe(direction);
    }, 300);
  };

  const handleStart = (clientX: number, clientY: number) => {
    if (!active || isAnimating) return;
    setIsDragging(true);
    startPos.current = { x: clientX, y: clientY };
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (!isDragging || !active || isAnimating) return;
    const deltaX = clientX - startPos.current.x;
    const deltaY = clientY - startPos.current.y;
    setOffset({ x: deltaX, y: deltaY });
  };

  const handleEnd = () => {
    if (!active || isAnimating) return;
    setIsDragging(false);
    const threshold = 100; // Pixel threshold to trigger swipe

    // Tap detection: check if movement was minimal (< 5px)
    if (Math.abs(offset.x) < 5 && Math.abs(offset.y) < 5) {
      if (onTap) onTap();
      setOffset({ x: 0, y: 0 });
      return;
    }

    if (offset.x > threshold) {
      animateSwipe('right');
    } else if (offset.x < -threshold) {
      animateSwipe('left');
    } else {
      setOffset({ x: 0, y: 0 }); // Reset if swipe wasn't strong enough
    }
  };

  // Mouse Events
  const onMouseDown = (e: React.MouseEvent) => handleStart(e.clientX, e.clientY);
  const onMouseMove = (e: React.MouseEvent) => handleMove(e.clientX, e.clientY);
  const onMouseUp = () => handleEnd();
  const onMouseLeave = () => isDragging && handleEnd();

  // Touch Events
  const onTouchStart = (e: React.TouchEvent) => handleStart(e.touches[0].clientX, e.touches[0].clientY);
  const onTouchMove = (e: React.TouchEvent) => handleMove(e.touches[0].clientX, e.touches[0].clientY);
  const onTouchEnd = () => handleEnd();

  // Animation values
  const rotation = isAnimating ? (offset.x > 0 ? 25 : -25) : offset.x * 0.05;
  const opacity = isAnimating ? 0.5 : Math.max(0, 1 - Math.abs(offset.x) / 500);
  
  // Transition logic: Instant when dragging, smooth when animating/resetting
  const transitionStyle = isDragging ? 'none' : 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.1), opacity 0.4s ease-out';

  // Visual indicators
  const isRight = offset.x > 20;
  const isLeft = offset.x < -20;

  return (
    <div
      ref={cardRef}
      className={`absolute w-full max-w-md h-[580px] bg-white shadow-xl border overflow-hidden select-none cursor-grab active:cursor-grabbing ${!active ? 'pointer-events-none' : ''} ${isUrgent ? 'border-red-400' : 'border-gray-300'}`}
      style={{
        transform: `translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg)`,
        transition: transitionStyle,
        opacity: active ? opacity : 0, 
        zIndex: active ? 50 : 0,
        display: active || isAnimating ? 'block' : 'none',
        borderRadius: '2px', // Minimal rounding for paper look
        touchAction: 'none' // Prevent pull-to-refresh or scrolling while swiping
      }}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseLeave}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Urgent Pulse Overlay */}
      {isUrgent && active && !isAnimating && (
        <div className="absolute inset-0 z-40 pointer-events-none border-[6px] border-red-500/50 animate-pulse transition-all duration-300" />
      )}

      {/* Overlay Indicators */}
      <div 
        className={`absolute top-12 left-8 z-30 border-4 border-green-700 text-green-700 font-bold text-5xl px-4 py-2 rounded transform -rotate-12 bg-white/90 tracking-widest transition-opacity duration-200 ${isRight ? 'opacity-100' : 'opacity-0'}`}
      >
        HIRE
      </div>
      <div 
        className={`absolute top-12 right-8 z-30 border-4 border-red-700 text-red-700 font-bold text-5xl px-4 py-2 rounded transform rotate-12 bg-white/90 tracking-widest transition-opacity duration-200 ${isLeft ? 'opacity-100' : 'opacity-0'}`}
      >
        REJECT
      </div>

      {/* PAPER RESUME CONTENT */}
      <div className="h-full w-full p-8 font-serif text-gray-900 flex flex-col relative bg-white">
        
        {/* Header Section */}
        <div className="border-b-2 border-gray-800 pb-3 mb-4 text-center">
          <h1 className="text-3xl font-bold uppercase tracking-wide mb-1 text-black">{data.name}</h1>
          <p className="text-sm font-semibold text-gray-600 uppercase mb-2">{data.title}</p>
          <div className="text-xs text-gray-500 flex justify-center gap-3 italic">
             <span>{data.email}</span>
             <span>•</span>
             <span>+65 9123 4567</span>
          </div>
        </div>

        {/* Body Content */}
        <div className="flex-1 space-y-4 overflow-hidden text-sm leading-relaxed">
          
          {/* Summary */}
          <section>
            <h3 className="text-xs font-bold uppercase border-b border-gray-400 mb-1 tracking-wider text-gray-700">Summary</h3>
            <p className="text-gray-800 text-justify text-[13px] leading-snug">
              {data.summary}
            </p>
          </section>

          {/* Experience */}
          <section>
            <h3 className="text-xs font-bold uppercase border-b border-gray-400 mb-1 tracking-wider text-gray-700">Experience</h3>
            <ul className="list-disc list-inside space-y-1 text-[13px]">
              {data.experience.slice(0, 3).map((exp, i) => (
                <li key={i} className="pl-1">
                  <span className="">{exp}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Education & Skills Split */}
          <div className="grid grid-cols-1 gap-4 pt-1">
            <section>
              <h3 className="text-xs font-bold uppercase border-b border-gray-400 mb-1 tracking-wider text-gray-700">Education</h3>
              <p className="text-[13px] font-medium">{data.education}</p>
            </section>
            
            <section>
              <h3 className="text-xs font-bold uppercase border-b border-gray-400 mb-1 tracking-wider text-gray-700">Skills</h3>
              <p className="text-[13px] italic text-gray-700">
                {data.skills.slice(0, 6).join(", ")}
              </p>
            </section>
          </div>
        </div>

        {/* Footer Hint (Small) */}
        <div className="absolute bottom-2 left-0 w-full text-center text-gray-400 text-[10px] font-sans opacity-50 tracking-wider">
          CONFIDENTIAL • SINGPASS VERIFIED • TAP FOR DETAILS
        </div>
      </div>
    </div>
  );
};

export default ResumeCard;