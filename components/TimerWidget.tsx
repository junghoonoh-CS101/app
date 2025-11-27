"use client";

import React, { useEffect, useState } from "react";
import { Play, Pause, RotateCcw, Timer as TimerIcon, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "@/store/useStore";
import { cn } from "@/lib/utils";

export function TimerWidget({ embedded = false }: { embedded?: boolean }) {
    const { timer, setTimer, startTimer, pauseTimer, resetTimer, tickTimer } = useStore();
    const [customTime, setCustomTime] = useState("");
    const [hasPlayedSound, setHasPlayedSound] = useState(false);

    const playAlarm = () => {
        try {
            const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
            if (!AudioContext) return;

            const ctx = new AudioContext();

            // Function to play a single beep
            const playBeep = (startTime: number) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();

                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.type = "square"; // Digital sound
                osc.frequency.setValueAtTime(880, startTime); // A5

                // Envelope for sharp beep
                gain.gain.setValueAtTime(0.1, startTime);
                gain.gain.linearRampToValueAtTime(0.1, startTime + 0.1);
                gain.gain.linearRampToValueAtTime(0, startTime + 0.1);

                osc.start(startTime);
                osc.stop(startTime + 0.1);
            };

            // Play "Beep Beep Beep Beep" (First cycle)
            const now = ctx.currentTime;
            const playCycle = (startTime: number) => {
                playBeep(startTime);
                playBeep(startTime + 0.2);
                playBeep(startTime + 0.4);
                playBeep(startTime + 0.6);
            };

            playCycle(now);

            // Repeat after 1 second
            playCycle(now + 1.2);

        } catch (e) {
            console.error("Audio play failed", e);
        }
    };

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (timer.isRunning && timer.timeLeft > 0) {
            interval = setInterval(() => {
                tickTimer();
            }, 1000);
            setHasPlayedSound(false); // Reset sound flag when running
        } else if (timer.timeLeft === 0 && timer.initialTime > 0 && !hasPlayedSound) {
            playAlarm();
            setHasPlayedSound(true);
        }
        return () => clearInterval(interval);
    }, [timer.isRunning, timer.timeLeft, tickTimer, timer.initialTime, hasPlayedSound]);

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    };

    const handleCustomTimeSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const minutes = parseInt(customTime);
        if (!isNaN(minutes) && minutes > 0) {
            setTimer(minutes);
            setCustomTime("");
        }
    };

    const presets = [1, 5, 10, 30, 60]; // minutes

    const Content = (
        <div className="flex-1 flex flex-col justify-between gap-4 h-full">
            <div className="flex-1 flex items-center justify-center">
                <div className={cn(
                    "text-6xl font-bold tracking-wider transition-colors",
                    timer.isRunning ? "text-neon-cyan drop-shadow-[0_0_10px_rgba(0,255,255,0.5)]" : "text-muted-foreground",
                    timer.timeLeft === 0 && timer.initialTime > 0 && "text-red-500 animate-pulse"
                )}>
                    {formatTime(timer.timeLeft)}
                </div>
            </div>

            <div className="space-y-4">
                <div className="relative flex justify-center items-center h-10">
                    {!timer.isRunning ? (
                        <Button
                            onClick={() => startTimer()}
                            disabled={timer.timeLeft === 0}
                            className="w-24 bg-neon-yellow text-black hover:bg-neon-yellow/80 shadow-[0_0_10px_rgba(255,255,0,0.3)] z-10"
                        >
                            <Play className="h-4 w-4 mr-2" /> Start
                        </Button>
                    ) : (
                        <Button onClick={pauseTimer} variant="secondary" className="w-24 z-10">
                            <Pause className="h-4 w-4 mr-2" /> Pause
                        </Button>
                    )}
                    <Button
                        onClick={resetTimer}
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 text-muted-foreground hover:text-foreground"
                    >
                        <RotateCcw className="h-4 w-4" />
                    </Button>
                </div>

                <div className="grid grid-cols-5 gap-1">
                    {presets.map((min) => (
                        <Button
                            key={min}
                            variant="ghost"
                            size="sm"
                            onClick={() => setTimer(min)}
                            className="text-xs hover:text-neon-cyan hover:bg-neon-cyan/10"
                        >
                            {min}m
                        </Button>
                    ))}
                </div>

                <form onSubmit={handleCustomTimeSubmit} className="flex gap-2">
                    <Input
                        type="number"
                        placeholder="Custom (min)"
                        value={customTime}
                        onChange={(e) => setCustomTime(e.target.value)}
                        className="h-8 text-xs focus-visible:ring-neon-cyan/50"
                        min="1"
                    />
                    <Button type="submit" size="sm" variant="secondary" className="h-8 px-3 hover:text-neon-cyan">
                        Set
                    </Button>
                </form>
            </div>
        </div>
    );

    if (embedded) {
        return Content;
    }

    return (
        <Card className="h-full flex flex-col shadow-lg border-border/50">
            <CardHeader className="pb-6">
                <CardTitle className="flex items-center justify-center gap-3">
                    <TimerIcon className="h-8 w-8 text-neon-cyan drop-shadow-[0_0_5px_rgba(0,255,255,0.8)]" />
                    <span className="text-3xl font-black tracking-tight text-neon-cyan drop-shadow-[0_0_5px_rgba(0,255,255,0.8)]">
                        Timer
                    </span>
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1">
                {Content}
            </CardContent>
        </Card>
    );
}
