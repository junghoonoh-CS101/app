"use client";

import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

export function AnalogClock() {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const seconds = time.getSeconds();
    const minutes = time.getMinutes();
    const hours = time.getHours();

    // Calculate angles
    const secondAngle = (seconds / 60) * 360;
    const minuteAngle = ((minutes + seconds / 60) / 60) * 360;
    const hourAngle = ((hours % 12 + minutes / 60) / 12) * 360;

    return (
        <div className="flex flex-col items-center justify-center h-full gap-6">
            <div className="relative w-72 h-72 rounded-[45px] bg-gradient-to-br from-card via-card to-muted shadow-2xl p-4 border-2 border-border/30">
                {/* Clock Face */}
                <svg viewBox="0 0 200 200" className="w-full h-full">
                    {/* Clock Background with gradient */}
                    <defs>
                        <radialGradient id="clockGradient">
                            <stop offset="0%" stopColor="hsl(var(--card))" />
                            <stop offset="100%" stopColor="hsl(var(--muted))" />
                        </radialGradient>
                        <filter id="shadow">
                            <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.3" />
                        </filter>
                    </defs>

                    {/* Main circle */}
                    <circle
                        cx="100"
                        cy="100"
                        r="95"
                        fill="url(#clockGradient)"
                        stroke="currentColor"
                        strokeWidth="1"
                        className="text-border/20"
                    />

                    {/* Hour Markers - minimalist */}
                    {[...Array(12)].map((_, i) => {
                        const angle = i * 30;
                        const isMajor = i % 3 === 0;
                        return (
                            <line
                                key={i}
                                x1="100"
                                y1={isMajor ? "15" : "18"}
                                x2="100"
                                y2={isMajor ? "25" : "22"}
                                stroke="currentColor"
                                strokeWidth={isMajor ? "3" : "2"}
                                strokeLinecap="round"
                                className={isMajor ? "text-foreground" : "text-muted-foreground/40"}
                                transform={`rotate(${angle} 100 100)`}
                            />
                        );
                    })}

                    {/* Hour Hand - Cyan */}
                    <g transform={`rotate(${hourAngle} 100 100)`} filter="url(#shadow)">
                        <path
                            d="M 97 100 L 98 50 L 100 45 L 102 50 L 103 100 Z"
                            fill="currentColor"
                            className="text-neon-cyan"
                        />
                    </g>

                    {/* Minute Hand - Pink */}
                    <g transform={`rotate(${minuteAngle} 100 100)`} filter="url(#shadow)">
                        <path
                            d="M 98.5 100 L 99 25 L 100 20 L 101 25 L 101.5 100 Z"
                            fill="currentColor"
                            className="text-neon-pink"
                        />
                    </g>

                    {/* Second Hand - Yellow */}
                    <g transform={`rotate(${secondAngle} 100 100)`}>
                        <line
                            x1="100"
                            y1="110"
                            x2="100"
                            y2="18"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            className="text-neon-yellow"
                        />
                        <circle
                            cx="100"
                            cy="18"
                            r="3"
                            fill="currentColor"
                            className="text-neon-yellow"
                        />
                    </g>

                    {/* Center Assembly */}
                    <circle cx="100" cy="100" r="8" fill="currentColor" className="text-foreground" />
                    <circle cx="100" cy="100" r="5" fill="hsl(var(--card))" />
                    <circle cx="100" cy="100" r="2" fill="currentColor" className="text-neon-cyan" />
                </svg>

                {/* Complications */}
                <div className="absolute top-6 left-6 bg-background/80 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-border/40 shadow-md">
                    <div className="text-xs font-semibold text-neon-cyan">
                        {format(time, "EEE", { locale: ko }).toUpperCase()}
                    </div>
                </div>

                <div className="absolute top-6 right-6 bg-background/80 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-border/40 shadow-md">
                    <div className="text-xs font-semibold text-neon-pink">
                        {format(time, "d")}
                    </div>
                </div>
            </div>

            {/* Digital Time Display */}
            <div className="text-2xl font-bold tracking-wider text-foreground/80">
                {time.toLocaleTimeString([], { hour12: false })}
            </div>
        </div>
    );
}
