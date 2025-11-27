import { getDay, getYear, getMonth, getDate } from "date-fns";

export interface Holiday {
    month: number;
    day: number;
    name: string;
    year?: number;
    date?: string;
}

export function getSolarHolidays(year: number): Holiday[] {
    return [
        { year, month: 1, day: 1, name: "신정" },
        { year, month: 3, day: 1, name: "삼일절" },
        { year, month: 5, day: 5, name: "어린이날" },
        { year, month: 6, day: 6, name: "현충일" },
        { year, month: 8, day: 15, name: "광복절" },
        { year, month: 10, day: 3, name: "개천절" },
        { year, month: 10, day: 9, name: "한글날" },
        { year, month: 12, day: 25, name: "성탄절" },
    ];
}

export function isHoliday(date: Date, holidays: Holiday[]): string | null {
    const year = getYear(date);
    const month = getMonth(date) + 1;
    const day = getDate(date);
    const dateString = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    const found = holidays.find(h => {
        if (h.date === dateString) return true;
        if (h.year === year && h.month === month && h.day === day) return true;
        return false;
    });

    return found ? found.name : null;
}

export function isWeekend(date: Date): boolean {
    const day = getDay(date);
    return day === 0 || day === 6;
}

export function isRedDay(date: Date, holidays: Holiday[]): boolean {
    const day = getDay(date);
    return day === 0 || isHoliday(date, holidays) !== null;
}
