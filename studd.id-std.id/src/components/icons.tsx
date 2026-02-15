
'use client';

import type { SVGProps } from "react";

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <div className="flex items-center gap-3" >
        <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width="48" 
            height="48" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="1.5" 
            strokeLinecap="round" strokeLinejoin="round"
            className="text-primary"
            {...props}
        >
          <defs>
            <linearGradient id="logo-gradient" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="hsl(var(--primary) / 0.8)" />
              <stop offset="100%" stopColor="hsl(var(--primary))" />
            </linearGradient>
             <filter id="logo-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
                <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                </feMerge>
            </filter>
          </defs>
          <g fill="url(#logo-gradient)" stroke="hsl(var(--primary))" filter="url(#logo-glow)" strokeWidth="0.5">
             <rect x="4" y="4" width="16" height="16" rx="2" fill="hsl(var(--background))" stroke="none" />
             <path d="M9 9h6v2H9zM9 13h4v2H9z" fill="currentColor"/>
          </g>
        </svg>
        <span className="text-4xl font-bold tracking-tighter text-foreground">stud.id</span>
    </div>
  );
}
