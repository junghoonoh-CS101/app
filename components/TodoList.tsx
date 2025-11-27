"use client";

import React, { useState } from "react";
import { Plus, Trash2, CheckCircle2, Circle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useStore, Todo } from "@/store/useStore";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

export function TodoList() {
    const { todos, addTodo, toggleTodo, removeTodo, removeTodos, selectedDate } = useStore();
    const [inputValue, setInputValue] = useState("");
    const [viewMode, setViewMode] = useState<"today" | "upcoming">("today");

    const handleAdd = () => {
        if (inputValue.trim()) {
            addTodo(inputValue.trim());
            setInputValue("");
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            handleAdd();
        }
    };

    // Filter todos for selected date
    const filteredTodos = todos.filter(
        (todo) => todo.date === format(new Date(selectedDate), "yyyy-MM-dd")
    );

    // Get upcoming todos (next 7 days, excluding today)
    const upcomingTodos = todos.filter((todo) => {
        const todoDate = new Date(todo.date);
        const today = new Date(selectedDate);
        const nextWeek = new Date(today);
        nextWeek.setDate(today.getDate() + 7);

        // Reset hours for comparison
        todoDate.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);
        nextWeek.setHours(0, 0, 0, 0);

        return todoDate > today && todoDate <= nextWeek;
    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Group upcoming todos by date
    const groupedUpcoming = upcomingTodos.reduce((acc, todo) => {
        if (!acc[todo.date]) acc[todo.date] = [];
        acc[todo.date].push(todo);
        return acc;
    }, {} as Record<string, Todo[]>);

    const handleClearAll = () => {
        if (viewMode === "today") {
            const ids = filteredTodos.map(t => t.id);
            if (ids.length > 0 && confirm("오늘의 모든 할 일을 삭제하시겠습니까?")) {
                removeTodos(ids);
            }
        } else {
            const ids = upcomingTodos.map(t => t.id);
            if (ids.length > 0 && confirm("예정된 모든 일정을 삭제하시겠습니까?")) {
                removeTodos(ids);
            }
        }
    };

    return (
        <Card className="h-full flex flex-col shadow-lg border-border/50">
            <CardHeader className="pb-4">
                <CardTitle className="flex flex-col items-center justify-center gap-4">
                    <span className="text-3xl font-black tracking-tight text-neon-pink drop-shadow-[0_0_5px_rgba(255,0,255,0.8)]">
                        To-Do List
                    </span>

                    <div className="flex items-center justify-between w-full px-1">
                        <div className="flex items-center gap-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 px-2 text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors gap-1"
                                onClick={handleClearAll}
                                title="모두 삭제"
                            >
                                <Trash2 className="h-3 w-3" />
                                <span>전체 삭제</span>
                            </Button>
                            <span className="text-sm font-normal text-muted-foreground">
                                {viewMode === "today"
                                    ? format(new Date(selectedDate), "M월 d일 (E)", { locale: ko })
                                    : "다가올 일정 (7일)"}
                            </span>
                        </div>

                        <div className="flex gap-1 bg-muted/30 p-1 rounded-lg">
                            <button
                                onClick={() => setViewMode("today")}
                                className={cn(
                                    "px-3 py-1 text-xs font-bold rounded-md transition-all",
                                    viewMode === "today"
                                        ? "bg-neon-pink text-white shadow-sm"
                                        : "text-muted-foreground hover:text-foreground"
                                )}
                            >
                                Today
                            </button>
                            <button
                                onClick={() => setViewMode("upcoming")}
                                className={cn(
                                    "px-3 py-1 text-xs font-bold rounded-md transition-all",
                                    viewMode === "upcoming"
                                        ? "bg-neon-cyan text-black shadow-sm"
                                        : "text-muted-foreground hover:text-foreground"
                                )}
                            >
                                Upcoming
                            </button>
                        </div>
                    </div>
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col gap-6 overflow-hidden">
                {viewMode === "today" ? (
                    <>
                        {/* Input Area */}
                        <div className="flex gap-2 p-4 bg-muted/30 rounded-xl border border-border/50 focus-within:ring-1 focus-within:ring-neon-pink/50 transition-all">
                            <Input
                                placeholder="오늘 할 일을 입력하세요..."
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={handleKeyDown}
                                className="flex-1 border-0 bg-background shadow-sm focus-visible:ring-0"
                            />
                            <Button onClick={handleAdd} size="icon" className="shadow-sm bg-neon-pink hover:bg-neon-pink/80 text-white">
                                <Plus className="h-4 w-4" />
                            </Button>
                        </div>

                        {/* List Area */}
                        <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                            {filteredTodos.length === 0 && (
                                <div className="flex flex-col items-center justify-center h-full text-muted-foreground space-y-4 opacity-70">
                                    <div className="p-4 bg-muted/50 rounded-full">
                                        <CheckCircle2 className="h-12 w-12 text-muted-foreground/50" />
                                    </div>
                                    <div className="text-center">
                                        <p className="text-lg font-medium">할 일이 없습니다</p>
                                        <p className="text-sm">새로운 목표를 세워보세요!</p>
                                    </div>
                                </div>
                            )}
                            {filteredTodos.map((todo) => (
                                <TodoItem
                                    key={todo.id}
                                    todo={todo}
                                    toggleTodo={toggleTodo}
                                    removeTodo={removeTodo}
                                />
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="flex-1 overflow-y-auto space-y-6 pr-1 custom-scrollbar">
                        {Object.keys(groupedUpcoming).length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-muted-foreground space-y-4 opacity-70">
                                <p className="text-lg font-medium">예정된 일정이 없습니다</p>
                            </div>
                        ) : (
                            Object.entries(groupedUpcoming).map(([date, tasks]) => (
                                <div key={date} className="space-y-2">
                                    <h3 className="text-sm font-bold text-neon-cyan px-2 sticky top-0 bg-background/95 backdrop-blur-sm py-2 z-10 border-b border-border/50">
                                        {format(new Date(date), "M월 d일 (E)", { locale: ko })}
                                    </h3>
                                    <div className="space-y-2 pl-2">
                                        {tasks.map((todo) => (
                                            <TodoItem
                                                key={todo.id}
                                                todo={todo}
                                                toggleTodo={toggleTodo}
                                                removeTodo={removeTodo}
                                                compact
                                            />
                                        ))}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

function TodoItem({ todo, toggleTodo, removeTodo, compact = false }: { todo: Todo, toggleTodo: (id: string) => void, removeTodo: (id: string) => void, compact?: boolean }) {
    return (
        <div
            className={cn(
                "group flex items-center justify-between rounded-xl border transition-all shadow-sm hover:shadow-md",
                compact ? "p-2 text-sm" : "p-3",
                todo.completed
                    ? "bg-card border-border"
                    : "bg-card border-neon-green/30 shadow-[0_0_5px_rgba(57,255,20,0.1)] hover:border-neon-green/60 hover:shadow-[0_0_10px_rgba(57,255,20,0.2)]"
            )}
        >
            <div className="flex items-center gap-3 overflow-hidden">
                <button
                    onClick={() => toggleTodo(todo.id)}
                    className={cn(
                        "flex-shrink-0 transition-colors",
                        todo.completed ? "text-muted-foreground" : "text-neon-green hover:text-neon-green/80 drop-shadow-[0_0_2px_rgba(57,255,20,0.8)]"
                    )}
                >
                    {todo.completed ? (
                        <CheckCircle2 className={compact ? "h-4 w-4" : "h-6 w-6"} />
                    ) : (
                        <Circle className={compact ? "h-4 w-4" : "h-6 w-6"} />
                    )}
                </button>
                <span
                    className={cn(
                        "truncate font-semibold transition-all",
                        compact ? "text-base" : "text-lg",
                        todo.completed ? "text-muted-foreground line-through decoration-muted-foreground/50" : "text-foreground"
                    )}
                >
                    {todo.text}
                </span>
            </div>
            <Button
                variant="ghost"
                size="icon"
                onClick={() => removeTodo(todo.id)}
                className={cn(
                    "opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10",
                    compact ? "h-6 w-6" : "h-8 w-8"
                )}
            >
                <Trash2 className="h-4 w-4" />
            </Button>
        </div>
    );
}
