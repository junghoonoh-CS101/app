"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, Sun, Moon, Wind } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useStore } from "@/store/useStore";

interface WeatherData {
    current_weather: {
        temperature: number;
        weathercode: number;
        time: string;
    };
    hourly: {
        time: string[];
        temperature_2m: number[];
        weathercode: number[];
    };
    daily: {
        time: string[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
        weathercode: number[];
    };
}

export function WeatherWidget() {
    const { selectedDate } = useStore();
    const [weather, setWeather] = useState<WeatherData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchWeather = async () => {
            try {
                // Busan coordinates: 35.1796° N, 129.0756° E
                // Fetching 14 days to cover a bit more range if needed, but standard is 7
                const res = await fetch(
                    "https://api.open-meteo.com/v1/forecast?latitude=35.1796&longitude=129.0756&current_weather=true&hourly=temperature_2m,weathercode&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=Asia%2FSeoul&forecast_days=14"
                );
                const data = await res.json();
                setWeather(data);
            } catch (error) {
                console.error("Failed to fetch weather:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchWeather();
        const interval = setInterval(fetchWeather, 30 * 60 * 1000);
        return () => clearInterval(interval);
    }, []);

    const getWeatherIcon = (code: number, isNight: boolean = false) => {
        if (code === 0) return isNight ? <Moon className="h-6 w-6 text-neon-yellow" /> : <Sun className="h-6 w-6 text-neon-yellow" />;
        if (code >= 1 && code <= 3) return <Cloud className="h-6 w-6 text-gray-400" />;
        if (code >= 45 && code <= 48) return <CloudFog className="h-6 w-6 text-gray-400" />;
        if (code >= 51 && code <= 55) return <CloudDrizzle className="h-6 w-6 text-blue-400" />;
        if (code >= 61 && code <= 67) return <CloudRain className="h-6 w-6 text-blue-500" />;
        if (code >= 71 && code <= 77) return <CloudSnow className="h-6 w-6 text-white" />;
        if (code >= 80 && code <= 82) return <CloudRain className="h-6 w-6 text-blue-600" />;
        if (code >= 95) return <CloudLightning className="h-6 w-6 text-yellow-400" />;
        return <Sun className="h-6 w-6 text-neon-yellow" />;
    };

    if (loading || !weather) {
        return (
            <Card className="h-full flex items-center justify-center shadow-lg border-border/50">
                <div className="animate-pulse text-muted-foreground">날씨 불러오는 중...</div>
            </Card>
        );
    }

    // Filter data for selected date
    const selectedDateStr = format(new Date(selectedDate), "yyyy-MM-dd");

    // Find daily data for selected date
    const dailyIndex = weather.daily.time.findIndex((t) => t === selectedDateStr);
    const dailyMax = dailyIndex !== -1 ? weather.daily.temperature_2m_max[dailyIndex] : null;
    const dailyMin = dailyIndex !== -1 ? weather.daily.temperature_2m_min[dailyIndex] : null;
    const dailyCode = dailyIndex !== -1 ? weather.daily.weathercode[dailyIndex] : null;

    // Find start index for the selected date (hourly)
    const startIndex = weather.hourly.time.findIndex((t) => t.startsWith(selectedDateStr));

    let displayData: { time: string; temp: number; code: number }[] = [];
    let displayMessage = "";

    if (startIndex !== -1) {
        displayData = weather.hourly.time
            .slice(startIndex, startIndex + 24)
            .map((time, i) => ({
                time,
                temp: weather.hourly.temperature_2m[startIndex + i],
                code: weather.hourly.weathercode[startIndex + i],
            }))
            .filter((_, i) => i % 6 === 0);
    } else {
        displayMessage = "예보 정보가 없습니다 (7일 이내만 가능)";
    }

    return (
        <Card className="h-full flex flex-col shadow-lg border-border/50 overflow-hidden">
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between">
                    <div className="flex flex-col">
                        <span className="text-xl font-bold text-neon-cyan drop-shadow-[0_0_5px_rgba(0,255,255,0.8)]">
                            Busan Weather
                        </span>
                        <span className="text-xs text-muted-foreground font-normal">
                            {format(new Date(selectedDate), "M월 d일 (E)")}
                        </span>
                    </div>
                    {dailyMax !== null && dailyMin !== null && (
                        <div className="flex flex-col items-center">
                            {getWeatherIcon(dailyCode || 0)}
                            <div className="flex gap-2 text-sm font-bold mt-1">
                                <span className="text-red-400">{Math.round(dailyMax)}°</span>
                                <span className="text-blue-400">{Math.round(dailyMin)}°</span>
                            </div>
                        </div>
                    )}
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 min-h-0 flex items-center justify-center">
                {displayMessage ? (
                    <div className="text-muted-foreground text-sm">{displayMessage}</div>
                ) : (
                    <div className="flex overflow-x-auto pb-2 gap-4 custom-scrollbar snap-x w-full">
                        {displayData.map((hour, i) => {
                            const date = new Date(hour.time);
                            const isNight = date.getHours() >= 19 || date.getHours() <= 6;
                            return (
                                <div key={hour.time} className="flex flex-col items-center gap-1 min-w-[60px] snap-start p-2 rounded-lg hover:bg-muted/50 transition-colors">
                                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                                        {format(date, "a h시")}
                                    </span>
                                    {getWeatherIcon(hour.code, isNight)}
                                </div>
                            );
                        })}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
