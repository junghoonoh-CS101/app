import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { format } from "date-fns";

export interface Todo {
    id: string;
    text: string;
    completed: boolean;
    date: string; // YYYY-MM-DD
}

export interface Alarm {
    id: string;
    time: string; // HH:mm
    enabled: boolean;
    label: string;
}

interface TimerState {
    timeLeft: number;
    initialTime: number;
    isRunning: boolean;
    mode: "focus" | "break";
}

interface StoreState {
    // Todo State
    todos: Todo[];
    selectedDate: Date;
    addTodo: (text: string) => void;
    toggleTodo: (id: string) => void;
    removeTodo: (id: string) => void;
    removeTodos: (ids: string[]) => void;
    setSelectedDate: (date: Date) => void;

    // Timer State
    timer: TimerState;
    setTimer: (minutes: number) => void;
    startTimer: () => void;
    pauseTimer: () => void;
    resetTimer: () => void;
    tickTimer: () => void;

    // Alarm State
    alarms: Alarm[];
    addAlarm: (time: string, label: string) => void;
    removeAlarm: (id: string) => void;
    toggleAlarm: (id: string) => void;
}

export const useStore = create<StoreState>()(
    persist(
        (set, get) => ({
            // Todo Implementation
            todos: [],
            selectedDate: new Date(),
            addTodo: (text) =>
                set((state) => ({
                    todos: [
                        ...state.todos,
                        {
                            id: crypto.randomUUID(),
                            text,
                            completed: false,
                            date: format(state.selectedDate, "yyyy-MM-dd"),
                        },
                    ],
                })),
            toggleTodo: (id) =>
                set((state) => ({
                    todos: state.todos.map((todo) =>
                        todo.id === id ? { ...todo, completed: !todo.completed } : todo
                    ),
                })),
            removeTodo: (id) =>
                set((state) => ({
                    todos: state.todos.filter((todo) => todo.id !== id),
                })),
            removeTodos: (ids) =>
                set((state) => ({
                    todos: state.todos.filter((todo) => !ids.includes(todo.id)),
                })),
            setSelectedDate: (date) => set({ selectedDate: date }),

            // Timer Implementation
            timer: {
                timeLeft: 25 * 60,
                initialTime: 25 * 60,
                isRunning: false,
                mode: "focus",
            },
            setTimer: (minutes) =>
                set({
                    timer: {
                        timeLeft: minutes * 60,
                        initialTime: minutes * 60,
                        isRunning: false,
                        mode: "focus",
                    },
                }),
            startTimer: () =>
                set((state) => ({
                    timer: { ...state.timer, isRunning: true },
                })),
            pauseTimer: () =>
                set((state) => ({
                    timer: { ...state.timer, isRunning: false },
                })),
            resetTimer: () =>
                set((state) => ({
                    timer: {
                        ...state.timer,
                        timeLeft: state.timer.initialTime,
                        isRunning: false,
                    },
                })),
            tickTimer: () =>
                set((state) => {
                    if (state.timer.timeLeft <= 0) {
                        return {
                            timer: { ...state.timer, isRunning: false, timeLeft: 0 },
                        };
                    }
                    return {
                        timer: { ...state.timer, timeLeft: state.timer.timeLeft - 1 },
                    };
                }),

            // Alarm Implementation
            alarms: [],
            addAlarm: (time, label) =>
                set((state) => ({
                    alarms: [
                        ...state.alarms,
                        {
                            id: crypto.randomUUID(),
                            time,
                            enabled: true,
                            label,
                        },
                    ],
                })),
            removeAlarm: (id) =>
                set((state) => ({
                    alarms: state.alarms.filter((alarm) => alarm.id !== id),
                })),
            toggleAlarm: (id) =>
                set((state) => ({
                    alarms: state.alarms.map((alarm) =>
                        alarm.id === id ? { ...alarm, enabled: !alarm.enabled } : alarm
                    ),
                })),
        }),
        {
            name: "productivity-storage",
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                todos: state.todos,
                alarms: state.alarms,
                // Don't persist selectedDate (reset to today) or timer running state
                timer: { ...state.timer, isRunning: false },
            }),
        }
    )
);
