"use client";

import { ThemeProvider } from "@/components/theme-provider";
import { WeatherSettingsProvider } from "@/contexts/weather-settings-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <WeatherSettingsProvider>
        {children}
      </WeatherSettingsProvider>
    </ThemeProvider>
  );
}
