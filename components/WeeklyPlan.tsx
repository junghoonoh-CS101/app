"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Printer, Trash2 } from "lucide-react";
import { useStore } from "@/store/useStore";
import { format, startOfWeek, addDays, isSameDay, parseISO } from "date-fns";
import { ko } from "date-fns/locale";

export function WeeklyPlan() {
    const { todos, removeTodos } = useStore();

    const today = new Date();
    const startOfCurrentWeek = startOfWeek(today, { weekStartsOn: 1 }); // Monday start
    const weekDays = Array.from({ length: 7 }, (_, i) => addDays(startOfCurrentWeek, i));

    const handlePrint = () => {
        window.print();
    };

    const handleClearAll = () => {
        const weekDates = weekDays.map(day => format(day, "yyyy-MM-dd"));
        const idsToRemove = todos
            .filter(t => weekDates.includes(t.date))
            .map(t => t.id);

        if (idsToRemove.length > 0 && confirm("이번 주의 모든 일정을 삭제하시겠습니까?")) {
            removeTodos(idsToRemove);
        }
    };

    return (
        <Card className="h-full flex flex-col shadow-lg border-border/50 overflow-hidden" id="printable-section">
            <CardHeader className="pb-4">
                <div className="flex items-center justify-center relative">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleClearAll}
                        title="Clear Weekly Plan"
                        className="absolute left-0 h-8 w-8 text-muted-foreground hover:text-destructive"
                    >
                        <Trash2 className="h-5 w-5" />
                    </Button>
                    <CardTitle className="text-3xl font-black tracking-tight text-neon-green drop-shadow-[0_0_5px_rgba(57,255,20,0.8)] text-center">
                        Weekly Plan
                    </CardTitle>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handlePrint}
                        title="Print Weekly Plan"
                        className="absolute right-0 h-8 w-8 text-muted-foreground hover:text-neon-cyan"
                    >
                        <Printer className="h-5 w-5" />
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto custom-scrollbar p-4">
                <div className="space-y-6">
                    {weekDays.map((day) => {
                        const dateStr = format(day, "yyyy-MM-dd");
                        const dayTodos = todos.filter(t => t.date === dateStr);
                        const isToday = isSameDay(day, today);

                        return (
                            <div key={dateStr} className={`border-b border-border/30 pb-2 ${isToday ? "bg-muted/20 -mx-2 px-2 rounded" : ""}`}>
                                <div className="flex items-center justify-between mb-2">
                                    <span className={`font-bold ${isToday ? "text-neon-cyan" : "text-muted-foreground"}`}>
                                        {format(day, "EEEE", { locale: ko })}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {format(day, "M/d")}
                                    </span>
                                </div>
                                {dayTodos.length > 0 ? (
                                    <ul className="space-y-1">
                                        {dayTodos.map((todo) => (
                                            <li key={todo.id} className="flex items-start gap-2 text-sm">
                                                <span className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 ${todo.completed ? "bg-muted-foreground" : "bg-neon-pink"}`} />
                                                <span className={`${todo.completed ? "text-muted-foreground line-through" : ""}`}>
                                                    {todo.text}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-xs text-muted-foreground/50 italic">일정 없음</p>
                                )}
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}
