import { CalendarView } from "@/components/CalendarView";
import { TodoList } from "@/components/TodoList";
import { WeeklyPlan } from "@/components/WeeklyPlan";
import { TimeSection } from "@/components/TimeSection";
import { WeatherWidget } from "@/components/WeatherWidget";

export default function Home() {
  return (
    <main className="min-h-screen bg-background p-4 md:p-8 lg:p-12">
      <div className="max-w-[95%] mx-auto space-y-8">
        <header className="flex flex-col space-y-4 items-center text-center">
          <h1 className="text-6xl md:text-7xl font-black tracking-tight bg-gradient-to-r from-neon-cyan via-neon-pink to-neon-yellow bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(0,255,255,0.5)] animate-pulse">
            My Schedule
          </h1>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-[800px]">
          {/* Calendar Section */}
          <div className="md:col-span-12 lg:col-span-4 h-full">
            <CalendarView />
          </div>

          {/* Todo Section */}
          <div className="md:col-span-6 lg:col-span-3 h-full">
            <TodoList />
          </div>

          {/* Weekly Plan Section */}
          <div className="md:col-span-6 lg:col-span-3 h-full">
            <WeeklyPlan />
          </div>

          {/* Widgets Section */}
          <div className="md:col-span-6 lg:col-span-2 flex flex-col gap-6 h-full">
            <div className="flex-1 min-h-0">
              <TimeSection />
            </div>
            <div className="h-[200px] shrink-0">
              <WeatherWidget />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
