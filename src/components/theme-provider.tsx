"use client"

import * as React from "react"

export type AccentColor = "violet" | "cyan" | "rose" | "amber" | "emerald" | "blue" | "indigo" | "pink" | "orange" | "teal"

type SiloAccents = {
    movies: AccentColor
    books: AccentColor
    games: AccentColor
}

type ThemeContextType = {
    accentColor: AccentColor
    setAccentColor: (color: AccentColor) => void
    siloAccents: SiloAccents
    setSiloAccents: (accents: SiloAccents) => void
}

const ThemeContext = React.createContext<ThemeContextType | undefined>(undefined)

export const colorMap: Record<AccentColor, { primary: string; name: string }> = {
    violet: { primary: "#8b5cf6", name: "Violet" },
    cyan: { primary: "#06b6d4", name: "Cyan" },
    rose: { primary: "#f43f5e", name: "Rose" },
    amber: { primary: "#f59e0b", name: "Amber" },
    emerald: { primary: "#10b981", name: "Emerald" },
    blue: { primary: "#3b82f6", name: "Blue" },
    indigo: { primary: "#6366f1", name: "Indigo" },
    pink: { primary: "#ec4899", name: "Pink" },
    orange: { primary: "#f97316", name: "Orange" },
    teal: { primary: "#14b8a6", name: "Teal" },
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [accentColor, setAccentColor] = React.useState<AccentColor>("violet")
    const [siloAccents, setSiloAccents] = React.useState<SiloAccents>({
        movies: "violet",
        books: "amber",
        games: "cyan"
    })

    React.useEffect(() => {
        const root = document.documentElement
        const colors = colorMap[accentColor]
        root.style.setProperty("--color-primary", colors.primary)
        root.style.setProperty("--color-ring", colors.primary)
        // Silo-specific CSS vars
        root.style.setProperty("--color-silo-movies", colorMap[siloAccents.movies].primary)
        root.style.setProperty("--color-silo-books", colorMap[siloAccents.books].primary)
        root.style.setProperty("--color-silo-games", colorMap[siloAccents.games].primary)
    }, [accentColor, siloAccents])

    return (
        <ThemeContext.Provider value={{ accentColor, setAccentColor, siloAccents, setSiloAccents }}>
            {children}
        </ThemeContext.Provider>
    )
}

export const useTheme = () => {
    const context = React.useContext(ThemeContext)
    if (context === undefined) {
        throw new Error("useTheme must be used within a ThemeProvider")
    }
    return context
}
