
'use client';

import Image from 'next/image';
import { StudentDataEntry } from '@/lib/types';
import { Mail, Phone, MapPin, Cake, Info } from 'lucide-react';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import React, { useState } from 'react';
import { Logo } from '../icons';
import { Button } from '../ui/button';

interface IdCardProps {
  student: StudentDataEntry;
}

export function IdCard({ student }: IdCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateXSpring = useTransform(y, [-0.5, 0.5], [15, -15]);
  const rotateYSpring = useTransform(x, [-0.5, 0.5], [-15, 15]);

  const rotateX = useSpring(rotateXSpring, { stiffness: 200, damping: 20, mass: 0.5 });
  const rotateY = useSpring(rotateYSpring, { stiffness: 200, damping: 20, mass: 0.5 });
  
  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (isFlipped) return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - rect.left) / rect.width - 0.5);
    y.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const handleCardClick = (event: React.MouseEvent<HTMLDivElement>) => {
    // Prevents the card from flipping if a button on it was clicked.
    if ((event.target as HTMLElement).closest('button')) return;
    setIsFlipped(!isFlipped);
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center gap-4">
      <div 
        className="w-full max-w-2xl h-[280px] perspective-1000"
        onClick={handleCardClick}
      >
        <motion.div
          className="relative w-full h-full cursor-pointer"
          style={{ transformStyle: 'preserve-3d' }}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          {/* FRONT OF THE CARD */}
          <motion.div
            style={{
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
                backfaceVisibility: 'hidden',
            }}
            className="absolute inset-0 w-full h-full rounded-2xl bg-card border border-primary/20 shadow-xl overflow-hidden p-6 flex flex-col"
          >
            <div style={{ transform: 'translateZ(40px)' }} className="flex justify-between items-start">
              <div className="flex items-center gap-2">
                <Logo width={28} height={28}/>
              </div>
              <div className="font-mono text-xs text-primary bg-primary/10 px-2 py-1 rounded">
                {student.course}
              </div>
            </div>

            <div style={{ transform: 'translateZ(60px)' }} className="flex-1 flex items-center gap-6">
              <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-primary/50 shadow-lg">
                <Image
                  src={student.profileImage}
                  alt={`Profile of ${student.name}`}
                  width={112}
                  height={112}
                  className="object-cover w-full h-full"
                  data-ai-hint="student portrait"
                />
              </div>
              <div className="flex flex-col">
                <h2 className="text-3xl font-bold text-foreground tracking-wide">{student.name}</h2>
                <p className="font-mono text-md text-primary uppercase">{student.id}</p>
              </div>
            </div>
            
            <div style={{ transform: 'translateZ(20px)' }} className="flex justify-between items-end text-sm">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-primary/80" />
                <span className="text-foreground/90 break-all">{student.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-primary/80" />
                <span className="text-foreground/90">{student.phone}</span>
              </div>
            </div>
          </motion.div>

          {/* BACK OF THE CARD */}
          <motion.div
            style={{
                transform: 'rotateY(180deg)',
                backfaceVisibility: 'hidden'
            }}
            className="absolute inset-0 w-full h-full rounded-2xl bg-card border border-primary/20 shadow-xl overflow-hidden p-6 flex flex-col justify-between"
          >
            <div className="flex justify-between items-start">
              <h3 className="font-bold text-lg text-primary">Private Information</h3>
              <Info className="w-5 h-5 text-primary/80" />
            </div>

            <div className="space-y-4 text-md">
              <div className="flex items-center gap-4">
                <MapPin className="w-5 h-5 text-primary/80 shrink-0" />
                <span className="text-foreground/90">{student.address}</span>
              </div>
              <div className="flex items-center gap-4">
                <Cake className="w-5 h-5 text-primary/80 shrink-0" />
                <span className="text-foreground/90">{new Date(student.dateOfBirth).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </div>
            </div>
            
            <p className="text-xs text-center text-muted-foreground">This information is confidential. Do not share this card.</p>
          </motion.div>
        </motion.div>
      </div>
      <Button variant="outline" size="sm" onClick={() => setIsFlipped(!isFlipped)}>
        {isFlipped ? 'Flip Back' : 'View Private Info'}
      </Button>
    </div>
  );
}
