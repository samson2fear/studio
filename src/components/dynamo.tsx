'use client';

import { useState, useRef, useEffect, useCallback, type PointerEvent } from 'react';
import { DynamoHandle } from './dynamo-handle';
import { getFlashlightBrightness, getDynamoSound } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export function Dynamo() {
  const { toast } = useToast();
  const [isDragging, setIsDragging] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [brightness, setBrightness] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef({ x: 0, y: 0 });
  const lastAngleRef = useRef(0);
  const lastTimeRef = useRef(0);
  const rotationBufferRef = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const windDownRef = useRef<number | null>(null);
  const apiCallTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isApiCallInFlight = useRef(false);

  const startWindDown = useCallback(() => {
    const animate = (timestamp: number) => {
      setSpeed((prevSpeed) => {
        const newSpeed = prevSpeed * 0.95;
        if (newSpeed < 0.1) {
          if (windDownRef.current) cancelAnimationFrame(windDownRef.current);
          return 0;
        }
        return newSpeed;
      });
      windDownRef.current = requestAnimationFrame(animate);
    };
    windDownRef.current = requestAnimationFrame(animate);
  }, []);
  
  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!containerRef.current) return;
    if (windDownRef.current) cancelAnimationFrame(windDownRef.current);

    setIsDragging(true);
    const rect = containerRef.current.getBoundingClientRect();
    centerRef.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };

    const dx = e.clientX - centerRef.current.x;
    const dy = e.clientY - centerRef.current.y;
    lastAngleRef.current = Math.atan2(dy, dx) * (180 / Math.PI);
    lastTimeRef.current = e.timeStamp;
    rotationBufferRef.current = 0;
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    e.preventDefault();

    const dx = e.clientX - centerRef.current.x;
    const dy = e.clientY - centerRef.current.y;
    const currentAngle = Math.atan2(dy, dx) * (180 / Math.PI);

    let deltaAngle = currentAngle - lastAngleRef.current;
    if (deltaAngle > 180) deltaAngle -= 360;
    if (deltaAngle < -180) deltaAngle += 360;
    
    rotationBufferRef.current += Math.abs(deltaAngle);
    setRotation((prev) => prev + deltaAngle);

    const deltaTime = e.timeStamp - lastTimeRef.current;
    if (deltaTime > 50) { // Calculate speed every 50ms
      const currentSpeed = (rotationBufferRef.current / deltaTime) * 100;
      setSpeed(prev => (prev * 0.5) + (currentSpeed * 0.5)); // Smoothing
      lastTimeRef.current = e.timeStamp;
      lastAngleRef.current = currentAngle;
      rotationBufferRef.current = 0;
    }
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isDragging) return;
    setIsDragging(false);
    startWindDown();
  };

  useEffect(() => {
    if (apiCallTimerRef.current) clearTimeout(apiCallTimerRef.current);

    if (speed > 1 && !isApiCallInFlight.current) {
      apiCallTimerRef.current = setTimeout(async () => {
        isApiCallInFlight.current = true;
        try {
          const [brightnessRes, soundRes] = await Promise.all([
            getFlashlightBrightness({ rotationSpeed: speed }),
            getDynamoSound({ rotationSpeed: speed }),
          ]);
          setBrightness(brightnessRes.brightness);
          if (audioRef.current && soundRes.media) {
            audioRef.current.src = soundRes.media;
            audioRef.current.play().catch(() => {
              // User may need to interact first
            });
          }
        } catch (error) {
          console.error('AI call failed:', error);
          toast({
            variant: "destructive",
            title: "Error",
            description: "Could not generate effects. Please try again.",
          });
        } finally {
          isApiCallInFlight.current = false;
        }
      }, 350);
    }

    if (speed <= 1) {
      setBrightness(0);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    }

    return () => {
      if (apiCallTimerRef.current) clearTimeout(apiCallTimerRef.current);
    };
  }, [speed, toast]);

  return (
    <div
      ref={containerRef}
      className="relative w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] flex items-center justify-center rounded-full touch-none select-none cursor-grabbing"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div
        className="absolute inset-0 rounded-full transition-all duration-300"
        style={{
          background: `radial-gradient(circle, hsla(55, 100%, 50%, ${brightness * 0.8}) 0%, hsla(55, 100%, 50%, 0) 60%)`,
          transform: `scale(${1 + brightness * 0.5})`,
        }}
      />
      <div className="absolute w-full h-full rounded-full border-4 border-dashed border-gray-600/50 animate-pulse-slow"/>
      <div className={cn(
          "absolute text-center transition-opacity duration-300",
          isDragging || speed > 1 ? "opacity-0" : "opacity-100"
        )}>
        <p className="font-bold text-accent">TURN</p>
      </div>

      <DynamoHandle rotation={rotation} />
      
      <div className="absolute bottom-[-60px] w-48 text-center">
        <p className="text-sm font-medium text-primary">POWER</p>
        <div className="w-full bg-gray-700/50 rounded-full h-2.5 mt-2 overflow-hidden">
          <div
            className="bg-accent h-2.5 rounded-full transition-all duration-300"
            style={{ 
              width: `${Math.min(100, brightness * 100)}%`,
              boxShadow: `0 0 ${brightness * 15}px ${brightness * 5}px hsla(55, 100%, 50%, ${brightness * 0.7})`,
              opacity: brightness > 0.1 ? 1 : 0.5,
            }}
          ></div>
        </div>
      </div>
      
      <audio ref={audioRef} loop />
    </div>
  );
}

const animation = {
  'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
};

// This is a little hack to add keyframes to the global scope since we can't edit tailwind.config.ts animation keyframes directly here
const GlobalAnimationStyle = () => (
  <style jsx global>{`
    @keyframes pulse-slow {
      50% {
        opacity: .5;
      }
    }
    .animate-pulse-slow {
      animation: pulse-slow 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }
  `}</style>
);
GlobalAnimationStyle.displayName = "GlobalAnimationStyle";

(Dynamo as any).GlobalAnimationStyle = GlobalAnimationStyle;
