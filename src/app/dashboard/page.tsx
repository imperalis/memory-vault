"use client"

import { useAuth } from "@/components/auth-provider"
import { GlassCard } from "@/components/ui/glass-card"
import { Button } from "@/components/ui/button"
import { getDashboardStats } from "@/actions/dashboard"
import { motion } from "framer-motion"
import { Film, BookOpen, Gamepad2, Trophy, BarChart3, ArrowRight, ArrowLeft, Clock, Settings } from "lucide-react"
import { useEffect, useState } from "react"
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    Cell
} from "recharts"
import { SettingsDialog } from "@/components/settings/settings-dialog"
import Link from "next/link"

const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } }
}

const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { duration: 0.5 } }
}

export default function DashboardPage() {
    const { user } = useAuth()
    const [stats, setStats] = useState<any>(null)

    useEffect(() => {
        if (user) getDashboardStats(user.id).then((res: any) => {
            if (res.success) setStats(res.data)
        })
    }, [user])

    const chartData = [
        { name: 'Movies', value: stats?.counts.movies || 0, color: '#8b5cf6', label: 'Watched' },
        { name: 'Books', value: stats?.counts.books || 0, color: '#f59e0b', label: 'Read' },
        { name: 'Games', value: stats?.counts.games || 0, color: '#06b6d4', label: 'Played' }
    ]

    const CustomTooltip = ({ active, payload, label }: any) => {
        if (!active || !payload?.length) return null
        const data = chartData.find((d) => d.name === label)
        return (
            <div style={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '8px 12px' }}>
                <p style={{ color: '#94a3b8', fontSize: 12, marginBottom: 2 }}>{label}</p>
                <p style={{ color: '#f8fafc', fontSize: 14, fontWeight: 600 }}>{data?.label || 'Value'}: {payload[0].value}</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen p-6 md:p-12">
            {/* Ambient */}
            <div className="fixed inset-0 -z-40 bg-[radial-gradient(ellipse_60%_30%_at_50%_0%,rgba(139,92,246,0.06),transparent)]" />

            <motion.div variants={container} initial="hidden" animate="show" className="max-w-6xl mx-auto space-y-8">
                {/* Header */}
                <motion.div variants={item} className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Link href="/">
                            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white">
                                <ArrowLeft className="h-5 w-5" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold text-white">Analytics Dashboard</h1>
                            <p className="text-sm text-muted-foreground">{user?.name}&apos;s Vault Overview</p>
                        </div>
                    </div>
                    <Link href="/settings">
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white">
                            <Settings className="h-5 w-5" />
                        </Button>
                    </Link>
                </motion.div>

                {/* Stats */}
                <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <GlassCard className="flex items-center gap-4 p-4">
                        <div style={{ flexShrink: 0, width: 44, height: 44, minHeight: 44, borderRadius: 10, background: 'rgba(139,92,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c4b5fd' }}>
                            <Film style={{ width: 22, height: 22 }} />
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wider">Movies Watched</p>
                            <p className="text-3xl font-bold text-white">{stats?.counts.movies || 0}</p>
                            <p className="text-[10px] text-muted-foreground">{stats?.totals.favorites || 0} Favorites</p>
                        </div>
                    </GlassCard>
                    <GlassCard className="flex items-center gap-4 p-4">
                        <div style={{ flexShrink: 0, width: 44, height: 44, minHeight: 44, borderRadius: 10, background: 'rgba(245,158,11,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fcd34d' }}>
                            <BookOpen style={{ width: 22, height: 22 }} />
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wider">Books Read</p>
                            <p className="text-3xl font-bold text-white">{stats?.counts.books || 0}</p>
                            <p className="text-[10px] text-muted-foreground">{stats?.totals.pagesRead?.toLocaleString() || 0} Pages</p>
                        </div>
                    </GlassCard>
                    <GlassCard className="flex items-center gap-4 p-4">
                        <div style={{ flexShrink: 0, width: 44, height: 44, minHeight: 44, borderRadius: 10, background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6ee7b7' }}>
                            <Trophy style={{ width: 22, height: 22 }} />
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wider">Avg Rating</p>
                            <p className="text-3xl font-bold text-white">{stats?.averageRating ?? '—'}</p>
                            <p className="text-[10px] text-muted-foreground">Across all media</p>
                        </div>
                    </GlassCard>
                    <GlassCard className="flex items-center gap-4 p-4">
                        <div style={{ flexShrink: 0, width: 44, height: 44, minHeight: 44, borderRadius: 10, background: 'rgba(6,182,212,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#67e8f9' }}>
                            <Gamepad2 style={{ width: 22, height: 22 }} />
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wider">Hours Played</p>
                            <p className="text-3xl font-bold text-white">{stats?.totals.hoursPlayed || 0}h</p>
                            <p className="text-[10px] text-muted-foreground">{stats?.counts.games || 0} Games</p>
                        </div>
                    </GlassCard>
                </motion.div>

                {/* Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Chart + Nav */}
                    <motion.div variants={item} className="lg:col-span-2 space-y-6">
                        <GlassCard className="p-6 h-[380px]">
                            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex gap-2 items-center mb-6">
                                <BarChart3 className="h-4 w-4" /> Media Distribution
                            </h3>
                            <ResponsiveContainer width="100%" height="85%">
                                <BarChart data={chartData}>
                                    <XAxis dataKey="name" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                                    <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                                    <Tooltip
                                        cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                                        content={<CustomTooltip />}
                                    />
                                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </GlassCard>

                        {/* Navigation */}
                        <div className="grid grid-cols-3 gap-4">
                            {[
                                { href: "/movies", label: "Movies Silo", color: "text-violet-300 hover:border-violet-500/30" },
                                { href: "/books", label: "Books Silo", color: "text-amber-300 hover:border-amber-500/30" },
                                { href: "/games", label: "Games Silo", color: "text-cyan-300 hover:border-cyan-500/30" }
                            ].map(nav => (
                                <Link href={nav.href} key={nav.href}>
                                    <GlassCard className={`p-4 flex justify-between items-center group cursor-pointer ${nav.color}`}>
                                        <span className="font-medium text-sm">{nav.label}</span>
                                        <ArrowRight className="h-4 w-4 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                                    </GlassCard>
                                </Link>
                            ))}
                        </div>
                    </motion.div>

                    {/* Achievements */}
                    <motion.div variants={item} className="space-y-6">
                        <GlassCard className="p-6 min-h-[460px] border-yellow-500/5">
                            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex gap-2 items-center mb-6">
                                <Trophy className="h-4 w-4 text-yellow-500" /> Hall of Trophies
                            </h3>

                            <div className="grid grid-cols-2 gap-3">
                                {stats?.achievements?.length === 0 ? (
                                    <p className="col-span-2 text-sm text-muted-foreground text-center py-12">No trophies yet. Log more media!</p>
                                ) : (
                                    stats?.achievements?.map((ua: any) => (
                                        <motion.div
                                            key={ua.achievementId}
                                            initial={{ opacity: 0, scale: 0.8 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="flex flex-col items-center p-4 rounded-xl bg-white/[0.03] border border-white/[0.05] hover:border-yellow-500/20 transition-colors text-center"
                                        >
                                            <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center mb-2">
                                                <Trophy className="h-5 w-5 text-yellow-400" />
                                            </div>
                                            <span className="font-bold text-[11px] text-yellow-100">{ua.achievement.name}</span>
                                            <span className="text-[9px] text-muted-foreground mt-1">{ua.achievement.description}</span>
                                        </motion.div>
                                    ))
                                )}

                                {/* Locked placeholder */}
                                <div className="flex flex-col items-center p-4 rounded-xl bg-white/[0.02] border border-white/[0.03] opacity-30 grayscale">
                                    <div className="w-10 h-10 rounded-full bg-white/[0.05] flex items-center justify-center mb-2">
                                        <Trophy className="h-5 w-5" />
                                    </div>
                                    <span className="font-bold text-[11px]">Page Turner</span>
                                    <span className="text-[9px] text-muted-foreground mt-1">Locked</span>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    )
}
