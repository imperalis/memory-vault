"use client"

import { updateSiloAccents } from "@/actions/settings"
import { signOut } from "@/actions/auth"
import { useAuth } from "@/components/auth-provider"
import { useTheme, colorMap, type AccentColor } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Check, Settings, LogOut, Film, BookOpen, Gamepad2 } from "lucide-react"
import { useState } from "react"
import { useRouter } from "next/navigation"

const COLORS: AccentColor[] = ['violet', 'cyan', 'rose', 'amber', 'emerald', 'blue', 'indigo', 'pink', 'orange', 'teal']

export function SettingsDialog() {
    const { user } = useAuth()
    const { siloAccents, setSiloAccents } = useTheme()
    const [open, setOpen] = useState(false)
    const [saving, setSaving] = useState(false)
    const router = useRouter()

    async function handleSiloColorChange(silo: 'movies' | 'books' | 'games', color: AccentColor) {
        if (!user) return
        const newAccents = { ...siloAccents, [silo]: color }
        setSiloAccents(newAccents)

        setSaving(true)
        await updateSiloAccents(user.id, {
            accent_movies: newAccents.movies,
            accent_books: newAccents.books,
            accent_games: newAccents.games,
        })
        setSaving(false)
    }

    async function handleLogout() {
        await signOut()
        router.push('/login')
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="hover:bg-white/10 rounded-full">
                    <Settings className="h-5 w-5 text-muted-foreground" />
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[440px] bg-slate-950/90 border-white/10 backdrop-blur-xl text-white">
                <DialogHeader><DialogTitle>Settings</DialogTitle></DialogHeader>

                <div className="space-y-6 py-2">
                    {/* Per-Silo Accent Colors */}
                    {[
                        { key: 'movies' as const, label: 'Movies Accent', icon: Film, current: siloAccents.movies },
                        { key: 'books' as const, label: 'Books Accent', icon: BookOpen, current: siloAccents.books },
                        { key: 'games' as const, label: 'Games Accent', icon: Gamepad2, current: siloAccents.games },
                    ].map((silo) => (
                        <div key={silo.key} className="space-y-2">
                            <Label className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
                                <silo.icon className="h-3.5 w-3.5" /> {silo.label}
                            </Label>
                            <div className="flex gap-2 flex-wrap">
                                {COLORS.map((color) => (
                                    <button
                                        key={color}
                                        onClick={() => handleSiloColorChange(silo.key, color)}
                                        className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${silo.current === color ? 'border-white scale-110 shadow-lg' : 'border-transparent hover:scale-105 opacity-60 hover:opacity-100'}`}
                                        style={{ backgroundColor: colorMap[color].primary }}
                                        title={colorMap[color].name}
                                    >
                                        {silo.current === color && <Check className="h-3.5 w-3.5 text-white drop-shadow" />}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}

                    {/* User Info */}
                    <div className="p-3 rounded-lg bg-white/5 text-xs text-muted-foreground space-y-0.5">
                        <p>Email: {user?.email}</p>
                        <p className="text-[10px] opacity-50">ID: {user?.id}</p>
                    </div>

                    {/* Logout */}
                    <Button
                        variant="ghost"
                        onClick={handleLogout}
                        className="w-full justify-start gap-2 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    >
                        <LogOut className="h-4 w-4" /> Log out
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
