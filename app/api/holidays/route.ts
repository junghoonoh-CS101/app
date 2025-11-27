import { NextResponse } from 'next/server';
// @ts-ignore
import { getHolidays } from 'holidays-kr';
import { getSolarHolidays } from '@/lib/holidays';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const year = searchParams.get('year');

    if (!year) {
        return NextResponse.json({ error: 'Year is required' }, { status: 400 });
    }

    const targetYear = parseInt(year);

    try {
        // holidays-kr returns a promise
        const apiHolidays = await getHolidays({ year: targetYear }) || [];
        const solarHolidays = getSolarHolidays(targetYear);

        // Merge arrays. 
        // Note: holidays-kr might return solar holidays too. 
        // We can dedupe based on date if needed, but for now simple concatenation is safe enough for display.
        const allHolidays = [...solarHolidays, ...apiHolidays];

        return NextResponse.json(allHolidays);
    } catch (error) {
        console.error('Failed to fetch holidays:', error);
        // Fallback to solar holidays if API fails
        return NextResponse.json(getSolarHolidays(targetYear));
    }
}
