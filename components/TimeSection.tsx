"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TimerWidget } from "@/components/TimerWidget";
import { AnalogClock } from "@/components/AnalogClock";
import { AlarmWidget } from "@/components/AlarmWidget";
import { Clock, AlarmClock, Timer } from "lucide-react";
import { cn } from "@/lib/utils";

type Tab = "clock" | "alarm" | "timer";

export function TimeSection() {
    const [activeTab, setActiveTab] = useState<Tab>("clock");

    return (
        <Card className="h-full flex flex-col shadow-lg border-border/50 overflow-hidden">
            <CardHeader className="pb-2 pt-4 px-4">
                <div className="flex items-center justify-between bg-muted/30 p-1 rounded-lg">
                    <button
                        onClick={() => setActiveTab("clock")}
                        className={cn(
                            "flex items-center gap-2 px-3 py-1.5 text-sm font-bold rounded-md transition-all flex-1 justify-center",
                            activeTab === "clock"
                                ? "bg-background text-neon-cyan shadow-sm"
                                : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <Clock className="h-4 w-4" />
                        시계
                    </button>
                    <button
                        onClick={() => setActiveTab("alarm")}
                        className={cn(
                            "flex items-center gap-2 px-3 py-1.5 text-sm font-bold rounded-md transition-all flex-1 justify-center",
                            activeTab === "alarm"
                                ? "bg-background text-neon-pink shadow-sm"
                                : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <AlarmClock className="h-4 w-4" />
                        알람
                    </button>
                    <button
                        onClick={() => setActiveTab("timer")}
                        className={cn(
                            "flex items-center gap-2 px-3 py-1.5 text-sm font-bold rounded-md transition-all flex-1 justify-center",
                            activeTab === "timer"
                                ? "bg-background text-neon-yellow shadow-sm"
                                : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <Timer className="h-4 w-4" />
                        타이머
                    </button>
                </div>
            </CardHeader>
            <CardContent className="flex-1 p-4 min-h-0 overflow-hidden">
                {activeTab === "clock" && <AnalogClock />}
                {activeTab === "alarm" && <AlarmWidget />}
                {activeTab === "timer" && (
                    <div className="h-full">
                        {/* We need to adjust TimerWidget to fit or just render it. 
                            Since TimerWidget has its own Card, we might want to strip it or just render the content.
                            For now, let's wrap it or modify TimerWidget to be flexible. 
                            Actually, rendering a Card inside a Card is okay but might look double-bordered.
                            Let's just render it for now and see. Ideally we'd refactor TimerWidget to not include the Card wrapper if passed a prop.
                        */}
                        <TimerWidget embedded />
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
