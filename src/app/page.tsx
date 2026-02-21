"use client"

import { GlassCard } from "@/components/ui/glass-card"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { Film, BookOpen, Gamepad2, ArrowRight, BarChart3, Settings } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { SettingsDialog } from "@/components/settings/settings-dialog"
import { useTheme, colorMap } from "@/components/theme-provider"

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 }
  }
}

const item = {
  hidden: { y: 30, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } }
}

export default function Home() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const { siloAccents } = useTheme()

  // Build silo config from dynamic accent colors
  const silos = [
    {
      title: "Movies",
      subtitle: "Log watched films, ratings, and reviews.",
      href: "/movies",
      icon: Film,
      accent: siloAccents.movies,
      btnLabel: "Enter Vault"
    },
    {
      title: "Books",
      subtitle: "Track readings, pages, and library.",
      href: "/books",
      icon: BookOpen,
      accent: siloAccents.books,
      btnLabel: "Open Library"
    },
    {
      title: "Games",
      subtitle: "Record playtime, completions, and trophies.",
      href: "/games",
      icon: Gamepad2,
      accent: siloAccents.games,
      btnLabel: "Start Game"
    }
  ]

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center p-6 overflow-hidden">
      {/* Settings — top right */}
      <div className="fixed top-5 right-5 z-50">
        <SettingsDialog />
      </div>

      {/* Dynamic Background Glow */}
      {hoveredIndex !== null && (
        <motion.div
          key={hoveredIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 -z-40 transition-opacity duration-700"
          style={{
            background: `radial-gradient(ellipse 60% 40% at 50% 60%, ${colorMap[silos[hoveredIndex].accent].primary}1f, transparent)`
          }}
        />
      )}

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="w-full max-w-6xl space-y-16 text-center"
      >
        {/* Hero */}
        <motion.div variants={item} className="space-y-4">
          <h1 className="text-5xl font-bold tracking-tight md:text-7xl lg:text-8xl">
            <span className="bg-gradient-to-b from-white via-white/90 to-white/40 bg-clip-text text-transparent">
              Memory Vault
            </span>
          </h1>
          <p className="text-lg text-muted-foreground md:text-xl">
            What are we logging today?
          </p>
        </motion.div>

        {/* 3 Silo Cards */}
        <motion.div
          variants={item}
          className="grid gap-6 md:grid-cols-3 md:gap-8"
        >
          {silos.map((silo, index) => {
            const accentHex = colorMap[silo.accent].primary
            return (
              <Link href={silo.href} key={silo.title} className="group">
                <GlassCard
                  className="flex flex-col items-center justify-center space-y-6 p-8 h-[380px] transition-all duration-500 hover:scale-[1.03]"
                  style={{
                    borderColor: 'rgba(255,255,255,0.08)',
                  }}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  hoverEffect={false}
                  whileHover={{ borderColor: `${accentHex}66` }}
                >
                  {/* Inner Gradient */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-xl"
                    style={{ background: `linear-gradient(to bottom, ${accentHex}33, ${accentHex}0d, transparent)` }}
                  />

                  <div className="relative z-10 flex flex-col items-center space-y-6">
                    <div
                      className="rounded-2xl p-6 ring-1 transition-all duration-500"
                      style={{
                        backgroundColor: `${accentHex}1a`,
                        boxShadow: `0 0 0 1px ${accentHex}4d`,
                      }}
                    >
                      <silo.icon className="h-14 w-14" style={{ color: accentHex }} />
                    </div>
                    <div className="space-y-2 text-center">
                      <h2 className="text-2xl font-bold" style={{ color: `${accentHex}ee` }}>{silo.title}</h2>
                      <p className="text-sm" style={{ color: `${accentHex}80` }}>{silo.subtitle}</p>
                    </div>
                  </div>

                  <Button variant="glass" className="relative z-10 w-full mt-auto opacity-60 group-hover:opacity-100 transition-opacity duration-300">
                    {silo.btnLabel} <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </GlassCard>
              </Link>
            )
          })}
        </motion.div>

        {/* Dashboard Link */}
        <motion.div variants={item}>
          <Link href="/dashboard">
            <Button variant="ghost" className="text-muted-foreground hover:text-white gap-2">
              <BarChart3 className="h-4 w-4" />
              View Dashboard & Stats
            </Button>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  )
}
