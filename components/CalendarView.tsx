"use client";

import React, { useState, useEffect } from "react";
import {
    format,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    addMonths,
    subMonths,
    isSameMonth,
    isSameDay,
    isToday,
} from "date-fns";
import { ko } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { isRedDay, isHoliday, Holiday } from "@/lib/holidays";
import { useStore } from "@/store/useStore";

export function CalendarView() {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [holidays, setHolidays] = useState<Holiday[]>([]);
    const { todos, selectedDate, setSelectedDate } = useStore();
    const [isPickerOpen, setIsPickerOpen] = useState(false);
    const [pickerYear, setPickerYear] = useState(currentMonth.getFullYear());

    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const calendarDays = eachDayOfInterval({
        start: startDate,
        end: endDate,
    });

    const weekDays = ["일", "월", "화", "수", "목", "금", "토"];

    useEffect(() => {
        const fetchHolidays = async () => {
            const year = currentMonth.getFullYear();
            try {
                const res = await fetch(`/api/holidays?year=${year}`);
                if (res.ok) {
                    const data = await res.json();
                    setHolidays(data);
                }
            } catch (error) {
                console.error("Failed to fetch holidays", error);
            }
        };
        fetchHolidays();
    }, [currentMonth]);

    // Helper to check if a day has todos
    const hasTodos = (day: Date) => {
        const dateStr = format(day, "yyyy-MM-dd");
        return todos.some(todo => todo.date === dateStr && !todo.completed);
    };

    const handleMonthSelect = (monthIndex: number) => {
        const newDate = new Date(pickerYear, monthIndex, 1);
        setCurrentMonth(newDate);
        setIsPickerOpen(false);
    };

    const togglePicker = () => {
        if (!isPickerOpen) {
            setPickerYear(currentMonth.getFullYear());
        }
        setIsPickerOpen(!isPickerOpen);
    };

    return (
        <Card className="h-full flex flex-col shadow-lg border-border/50 relative overflow-hidden">
            <CardHeader className="pb-8 z-20">
                <div className="flex items-center justify-between relative">
                    <Button variant="ghost" size="icon" onClick={prevMonth} className="h-8 w-8 text-muted-foreground hover:text-foreground absolute left-0">
                        <ChevronLeft className="h-6 w-6" />
                    </Button>
                    <CardTitle
                        className="flex-1 text-center text-3xl font-black tracking-tight text-neon-cyan drop-shadow-[0_0_5px_rgba(0,255,255,0.8)] cursor-pointer hover:scale-105 transition-transform select-none"
                        onClick={togglePicker}
                    >
                        {format(currentMonth, "yyyy년 M월", { locale: ko })}
                    </CardTitle>
                    <Button variant="ghost" size="icon" onClick={nextMonth} className="h-8 w-8 text-muted-foreground hover:text-foreground absolute right-0">
                        <ChevronRight className="h-6 w-6" />
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="flex-1 relative">
                {isPickerOpen ? (
                    <div className="absolute inset-0 bg-background/95 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-4 animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-center gap-4 mb-8">
                            <Button variant="outline" size="icon" onClick={() => setPickerYear(pickerYear - 1)}>
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <span className="text-2xl font-bold text-neon-pink">{pickerYear}년</span>
                            <Button variant="outline" size="icon" onClick={() => setPickerYear(pickerYear + 1)}>
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                        <div className="grid grid-cols-3 gap-4 w-full max-w-xs">
                            {Array.from({ length: 12 }, (_, i) => (
                                <Button
                                    key={i}
                                    variant={i === currentMonth.getMonth() && pickerYear === currentMonth.getFullYear() ? "default" : "outline"}
                                    className={cn(
                                        "h-12 text-lg font-semibold",
                                        i === currentMonth.getMonth() && pickerYear === currentMonth.getFullYear()
                                            ? "bg-neon-cyan text-black hover:bg-neon-cyan/80"
                                            : "hover:border-neon-cyan/50 hover:text-neon-cyan"
                                    )}
                                    onClick={() => handleMonthSelect(i)}
                                >
                                    {i + 1}월
                                </Button>
                            ))}
                        </div>
                        <Button variant="ghost" className="mt-8 text-muted-foreground hover:text-foreground" onClick={() => setIsPickerOpen(false)}>
                            취소
                        </Button>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-7 text-center text-2xl font-black tracking-wider text-foreground mb-6">
                            {weekDays.map((day, i) => (
                                <div key={day} className={cn(
                                    "drop-shadow-sm",
                                    i === 0 && "text-red-400",
                                    i === 6 && "text-red-400"
                                )}>
                                    {day}
                                </div>
                            ))}
                        </div>
                        <div className="grid grid-cols-7 gap-3 h-full auto-rows-fr">
                            {calendarDays.map((day, dayIdx) => {
                                const isRed = isRedDay(day, holidays);
                                const holidayName = isHoliday(day, holidays);
                                const isCurrentMonth = isSameMonth(day, monthStart);
                                const isSelected = isSameDay(day, new Date(selectedDate));
                                const hasTask = hasTodos(day);

                                return (
                                    <div
                                        key={day.toString()}
                                        onClick={() => setSelectedDate(day)}
                                        className={cn(
                                            "relative flex flex-col items-center justify-start p-4 rounded-2xl transition-all min-h-[120px] cursor-pointer group",
                                            !isCurrentMonth && "text-muted-foreground/10 bg-muted/5",
                                            isCurrentMonth && "bg-card hover:bg-accent/40 hover:shadow-md border border-transparent hover:border-border/50",
                                            isToday(day) && "ring-2 ring-neon-cyan/50 bg-neon-cyan/5 shadow-[0_0_10px_rgba(0,255,255,0.2)]",
                                            isSelected && "border-neon-pink shadow-[0_0_15px_rgba(255,0,255,0.3)] bg-neon-pink/10 ring-1 ring-neon-pink"
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                "text-3xl font-bold",
                                                isRed && isCurrentMonth && "text-red-300",
                                                !isRed && isCurrentMonth && format(day, "E") === "Sat" && "text-red-300",
                                                !isRed && !holidayName && isCurrentMonth && format(day, "E") !== "Sat" && "text-foreground",
                                                isSelected && "text-neon-pink drop-shadow-[0_0_2px_rgba(255,0,255,0.8)]"
                                            )}
                                        >
                                            {format(day, "d")}
                                        </span>

                                        {/* Holiday Name */}
                                        {holidayName && isCurrentMonth && (
                                            <span className="mt-3 text-sm text-red-200 font-bold text-center leading-tight break-keep bg-red-900/40 px-2 py-1 rounded-lg">
                                                {holidayName}
                                            </span>
                                        )}

                                        {/* Todo Dot Indicator */}
                                        {hasTask && isCurrentMonth && (
                                            <div className={cn(
                                                "absolute bottom-3 w-2 h-2 rounded-full animate-pulse",
                                                isSelected ? "bg-neon-pink shadow-[0_0_5px_#ff00ff]" : "bg-neon-green shadow-[0_0_5px_#39ff14]"
                                            )} />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
