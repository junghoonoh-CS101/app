"use client";

import React, { useState, useEffect } from "react";
import { useStore } from "@/store/useStore";
import { Plus, Trash2, Bell, BellOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export function AlarmWidget() {
    const { alarms, addAlarm, removeAlarm, toggleAlarm } = useStore();
    const [newTime, setNewTime] = useState("");
    const [newLabel, setNewLabel] = useState("");

    // Sound logic (copied from TimerWidget for independence)
    const playAlarmSound = () => {
        try {
            const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
            if (!AudioContext) return;

            const ctx = new AudioContext();

            const playBeep = (startTime: number) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();

                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.type = "square";
                osc.frequency.setValueAtTime(880, startTime);

                gain.gain.setValueAtTime(0.1, startTime);
                gain.gain.linearRampToValueAtTime(0.1, startTime + 0.1);
                gain.gain.linearRampToValueAtTime(0, startTime + 0.1);

                osc.start(startTime);
                osc.stop(startTime + 0.1);
            };

            const now = ctx.currentTime;
            const playCycle = (startTime: number) => {
                playBeep(startTime);
                playBeep(startTime + 0.2);
                playBeep(startTime + 0.4);
                playBeep(startTime + 0.6);
            };

            playCycle(now);
            playCycle(now + 1.2);

        } catch (e) {
            console.error("Audio play failed", e);
        }
    };

    // Check alarms every second
    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
            const currentSeconds = now.getSeconds();

            // Only trigger at 0 seconds to avoid multiple triggers
            if (currentSeconds === 0) {
                alarms.forEach(alarm => {
                    if (alarm.enabled && alarm.time === currentTime) {
                        playAlarmSound();
                        // Optional: Notification or visual cue
                        if (Notification.permission === "granted") {
                            new Notification("Alarm", { body: alarm.label || "Time's up!" });
                        }
                    }
                });
            }
        }, 1000);

        // Request notification permission
        if (Notification.permission === "default") {
            Notification.requestPermission();
        }

        return () => clearInterval(interval);
    }, [alarms]);

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        if (newTime) {
            addAlarm(newTime, newLabel || "Alarm");
            setNewTime("");
            setNewLabel("");
        }
    };

    return (
        <div className="h-full flex flex-col gap-4">
            <form onSubmit={handleAdd} className="flex gap-2">
                <Input
                    type="time"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="flex-1"
                    required
                />
                <Input
                    placeholder="Label"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    className="flex-1"
                />
                <Button type="submit" size="icon" className="bg-neon-pink hover:bg-neon-pink/80">
                    <Plus className="h-4 w-4" />
                </Button>
            </form>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {alarms.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground opacity-50">
                        <BellOff className="h-8 w-8 mb-2" />
                        <p>No alarms set</p>
                    </div>
                )}
                {alarms.map((alarm) => (
                    <div
                        key={alarm.id}
                        className={cn(
                            "flex items-center justify-between p-3 rounded-lg border transition-all",
                            alarm.enabled
                                ? "bg-card border-neon-cyan/50 shadow-[0_0_5px_rgba(0,255,255,0.2)]"
                                : "bg-muted/30 border-transparent opacity-70"
                        )}
                    >
                        <div className="flex flex-col">
                            <span className={cn("text-2xl font-bold", alarm.enabled ? "text-neon-cyan" : "text-muted-foreground")}>
                                {alarm.time}
                            </span>
                            <span className="text-xs text-muted-foreground">{alarm.label}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <Switch
                                checked={alarm.enabled}
                                onCheckedChange={() => toggleAlarm(alarm.id)}
                            />
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => removeAlarm(alarm.id)}
                                className="text-destructive hover:bg-destructive/10 h-8 w-8"
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
