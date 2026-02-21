"use client"

import { addGame, searchGamesIGDB } from "@/actions/games"
import { useAuth } from "@/components/auth-provider"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Search, Star, Loader2, Gamepad2 } from "lucide-react"
import { useState } from "react"

const COMPLETION_OPTIONS = [
    { value: "Jogando", label: "🎮 Currently Playing" },
    { value: "Zerado", label: "✅ Completed" },
    { value: "Platinado", label: "🏆 100% / Platinum" },
    { value: "Dropado", label: "❌ Dropped" },
]

export function AddGameDialog({ onGameAdded }: { onGameAdded: () => void }) {
    const { user } = useAuth()
    const [open, setOpen] = useState(false)
    const [step, setStep] = useState<'search' | 'details'>('search')
    const [query, setQuery] = useState("")
    const [results, setResults] = useState<any[]>([])
    const [searching, setSearching] = useState(false)
    const [selectedGame, setSelectedGame] = useState<any>(null)
    const [rating, setRating] = useState(5)
    const [playtimeHours, setPlaytimeHours] = useState(0)
    const [completionStatus, setCompletionStatus] = useState("Zerado")
    const [reviewText, setReviewText] = useState("")
    const [saving, setSaving] = useState(false)

    async function handleSearch(e: React.FormEvent) {
        e.preventDefault()
        if (!query.trim()) return
        setSearching(true)
        const res = await searchGamesIGDB(query)
        if (res.success) setResults(res.data)
        setSearching(false)
    }

    async function handleSave() {
        if (!user || !selectedGame) return
        setSaving(true)
        const res = await addGame({
            userId: user.id,
            igdbId: selectedGame.id.toString(),
            title: selectedGame.name,
            platform: selectedGame.platforms?.[0]?.name || 'Unknown',
            coverUrl: selectedGame.cover_url,
            playtimeHours: playtimeHours,
            completionStatus: completionStatus,
            rating: rating,
            reviewText: reviewText
        })
        if (res.success) {
            setOpen(false)
            onGameAdded()
            resetForm()
        }
        setSaving(false)
    }

    function resetForm() {
        setStep('search')
        setQuery("")
        setResults([])
        setRating(5)
        setPlaytimeHours(0)
        setCompletionStatus("Zerado")
        setReviewText("")
    }

    return (
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm() }}>
            <DialogTrigger asChild>
                <Button variant="glass" className="gap-2 bg-cyan-600/20 text-cyan-100 hover:bg-cyan-600/30 border-cyan-500/30">
                    <Plus className="h-4 w-4" /> Add Game
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[520px] bg-slate-950/90 border-white/10 backdrop-blur-xl text-white max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{step === 'search' ? 'Search Game' : 'Log Details'}</DialogTitle>
                </DialogHeader>

                {step === 'search' ? (
                    <div className="space-y-4">
                        <form onSubmit={handleSearch} className="flex gap-2">
                            <Input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Elden Ring, Hollow Knight..."
                                className="bg-white/5 border-white/10 text-white"
                            />
                            <Button type="submit" disabled={searching}>
                                {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                            </Button>
                        </form>
                        <div className="space-y-2 max-h-[300px] overflow-y-auto">
                            <AnimatePresence>
                                {results.map((game) => (
                                    <motion.div
                                        key={game.id}
                                        initial={{ opacity: 0, y: 5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        onClick={() => { setSelectedGame(game); setStep('details') }}
                                        className="flex gap-3 p-2 rounded-lg hover:bg-white/10 cursor-pointer transition-colors items-center"
                                    >
                                        {game.cover_url ? (
                                            <div className="w-10 h-14 bg-black/50 rounded overflow-hidden flex-shrink-0">
                                                <img src={game.cover_url} alt="Cover" className="w-full h-full object-cover" />
                                            </div>
                                        ) : (
                                            <div className="w-10 h-14 bg-white/10 rounded flex-shrink-0 flex items-center justify-center">
                                                <Gamepad2 className="h-5 w-5 opacity-50" />
                                            </div>
                                        )}
                                        <div>
                                            <p className="font-medium">{game.name}</p>
                                            <p className="text-xs text-muted-foreground">{game.platforms?.map((p: any) => p.name).join(', ')}</p>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-5">
                        {/* Game Header */}
                        <div className="flex gap-4 items-start">
                            {selectedGame?.cover_url ? (
                                <div className="w-24 h-36 bg-black/50 rounded-lg overflow-hidden flex-shrink-0 shadow-lg">
                                    <img src={selectedGame.cover_url} alt={selectedGame.name} className="w-full h-full object-cover" />
                                </div>
                            ) : (
                                <div className="w-24 h-36 bg-white/5 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <Gamepad2 className="h-8 w-8 text-muted-foreground/30" />
                                </div>
                            )}
                            <div>
                                <h3 className="text-xl font-bold">{selectedGame?.name}</h3>
                                <p className="text-sm text-cyan-300/60">{selectedGame?.platforms?.map((p: any) => p.name).join(', ')}</p>
                            </div>
                        </div>

                        {/* Completion Status */}
                        <div className="space-y-2">
                            <Label>Completion Status</Label>
                            <div className="grid grid-cols-2 gap-2">
                                {COMPLETION_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.value}
                                        onClick={() => setCompletionStatus(opt.value)}
                                        className={`p-2.5 rounded-lg text-sm font-medium transition-all border ${completionStatus === opt.value
                                            ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-100'
                                            : 'bg-white/[0.03] border-white/[0.08] text-muted-foreground hover:bg-white/[0.06]'
                                            }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Playtime */}
                        <div className="space-y-2">
                            <Label>Hours Played</Label>
                            <Input
                                type="number"
                                min={0}
                                value={playtimeHours}
                                onChange={(e) => setPlaytimeHours(Number(e.target.value))}
                                className="bg-white/5 border-white/10 text-white w-32"
                                placeholder="0"
                            />
                        </div>

                        {/* Rating */}
                        <div className="space-y-2">
                            <Label>Rating</Label>
                            <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Button
                                        key={star}
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setRating(star)}
                                        className={`hover:bg-transparent ${star <= rating ? 'text-amber-400' : 'text-slate-600'}`}
                                    >
                                        <Star className={`h-6 w-6 ${star <= rating ? 'fill-amber-400' : ''}`} />
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {/* Review */}
                        <div className="space-y-2">
                            <Label>Review (Optional)</Label>
                            <Textarea
                                value={reviewText}
                                onChange={(e) => setReviewText(e.target.value)}
                                placeholder="What are your thoughts on this game?"
                                className="bg-white/5 border-white/10 text-white min-h-[80px]"
                            />
                        </div>

                        {/* Actions */}
                        <div className="flex justify-between pt-2">
                            <Button variant="ghost" onClick={() => setStep('search')}>Back</Button>
                            <Button onClick={handleSave} disabled={saving}>
                                {saving ? 'Saving...' : 'Log Game'}
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
