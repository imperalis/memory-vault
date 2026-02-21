"use client"

import { getGames, deleteGame, updateGame } from "@/actions/games"
import { useAuth } from "@/components/auth-provider"
import { AddGameDialog } from "@/components/games/add-game-dialog"
import { Button } from "@/components/ui/button"
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Star, Gamepad2, Trash2, Clock } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

const COMPLETION_OPTIONS = [
    { value: "Jogando", label: "🎮 Playing" },
    { value: "Zerado", label: "✅ Completed" },
    { value: "Platinado", label: "🏆 Platinum" },
    { value: "Dropado", label: "❌ Dropped" },
]

const statusColors: Record<string, { bg: string; text: string; border: string }> = {
    Jogando: { bg: 'rgba(59,130,246,0.15)', text: '#93c5fd', border: 'rgba(59,130,246,0.3)' },
    Zerado: { bg: 'rgba(34,197,94,0.15)', text: '#86efac', border: 'rgba(34,197,94,0.3)' },
    Platinado: { bg: 'rgba(234,179,8,0.15)', text: '#fde047', border: 'rgba(234,179,8,0.3)' },
    Dropado: { bg: 'rgba(239,68,68,0.15)', text: '#fca5a5', border: 'rgba(239,68,68,0.3)' },
}

function GameCard({ game, onClick }: { game: any; onClick: () => void }) {
    const [imgError, setImgError] = useState(false)
    const sc = statusColors[game.completionStatus] || statusColors.Zerado

    return (
        <div
            onClick={onClick}
            className="cursor-pointer rounded-xl overflow-hidden border border-white/10 bg-slate-900 hover:border-cyan-500/40 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-cyan-500/10"
        >
            <div style={{ width: '100%', paddingBottom: '150%', position: 'relative' }}>
                {game.coverUrl && !imgError ? (
                    <img
                        src={game.coverUrl}
                        alt={game.title}
                        onError={() => setImgError(true)}
                        style={{
                            position: 'absolute',
                            top: 0, left: 0,
                            width: '100%', height: '100%',
                            objectFit: 'cover',
                        }}
                    />
                ) : (
                    <div style={{
                        position: 'absolute',
                        top: 0, left: 0,
                        width: '100%', height: '100%',
                        display: 'flex', flexDirection: 'column',
                        alignItems: 'center', justifyContent: 'center',
                        background: '#1e293b', gap: 8,
                    }}>
                        <Gamepad2 style={{ width: 32, height: 32, opacity: 0.3, color: '#94a3b8' }} />
                        <span style={{ fontSize: 11, opacity: 0.5, color: '#94a3b8' }}>No Cover</span>
                    </div>
                )}
                {/* Full dim overlay */}
                <div style={{
                    position: 'absolute', inset: 0,
                    background: 'rgba(0,0,0,0.25)',
                    pointerEvents: 'none',
                }} />
                {/* Bottom gradient for text */}
                <div style={{
                    position: 'absolute', bottom: 0, left: 0, right: 0,
                    height: '70%',
                    background: 'linear-gradient(to top, rgba(0,0,0,0.95) 10%, rgba(0,0,0,0.4) 60%, transparent)',
                    pointerEvents: 'none',
                }} />
                {game.completionStatus && (
                    <div style={{
                        position: 'absolute', top: 8, left: 8,
                        padding: '2px 8px', borderRadius: 6,
                        fontSize: 10, fontWeight: 600,
                        background: sc.bg, color: sc.text,
                        border: `1px solid ${sc.border}`,
                    }}>
                        {game.completionStatus}
                    </div>
                )}
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 12 }}>
                    <h3 style={{
                        color: 'white', fontSize: 14, fontWeight: 600, lineHeight: '1.3',
                        overflow: 'hidden', display: '-webkit-box',
                        WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                    }}>{game.title}</h3>
                    <p style={{ color: 'rgba(103,232,249,0.5)', fontSize: 10, marginTop: 2 }}>{game.platform}</p>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Star style={{ width: 12, height: 12, fill: '#fbbf24', color: '#fbbf24' }} />
                            <span style={{ color: '#fbbf24', fontSize: 12 }}>{game.rating}/5</span>
                        </div>
                        {game.playtimeHours > 0 && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 3, color: '#64748b', fontSize: 10 }}>
                                <Clock style={{ width: 10, height: 10 }} />
                                <span>{game.playtimeHours}h</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function GamesPage() {
    const { user } = useAuth()
    const [games, setGames] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [editGame, setEditGame] = useState<any>(null)
    const [editRating, setEditRating] = useState(5)
    const [editReview, setEditReview] = useState("")
    const [editPlaytime, setEditPlaytime] = useState(0)
    const [editCompletion, setEditCompletion] = useState("Zerado")
    const [saving, setSaving] = useState(false)
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)

    useEffect(() => {
        if (user) loadGames()
    }, [user])

    async function loadGames() {
        if (!user) return
        setLoading(true)
        const res = await getGames(user.id)
        if (res.success && res.data) setGames(res.data)
        setLoading(false)
    }

    function openEdit(game: any) {
        setEditGame(game)
        setEditRating(game.rating)
        setEditReview(game.reviewText || "")
        setEditPlaytime(game.playtimeHours)
        setEditCompletion(game.completionStatus)
    }

    async function handleUpdate() {
        if (!user || !editGame) return
        setSaving(true)
        await updateGame(editGame.id, user.id, {
            rating: editRating,
            reviewText: editReview,
            playtimeHours: editPlaytime,
            completionStatus: editCompletion,
        })
        setEditGame(null)
        setSaving(false)
        loadGames()
    }

    async function handleDelete(id: string) {
        if (!user) return
        await deleteGame(id, user.id)
        setDeleteConfirmId(null)
        setEditGame(null)
        loadGames()
    }

    return (
        <div className="min-h-screen p-6 md:p-12">
            <div className="fixed inset-0 -z-40 bg-[radial-gradient(ellipse_60%_30%_at_50%_0%,rgba(6,182,212,0.08),transparent)]" />

            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Link href="/">
                            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white">
                                <ArrowLeft className="h-5 w-5" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold text-white">Game Vault</h1>
                            <p className="text-sm text-cyan-300/50">{user?.name}&apos;s Collection</p>
                        </div>
                    </div>
                    <AddGameDialog onGameAdded={loadGames} />
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                    gap: 20,
                }}>
                    {loading ? (
                        Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} style={{
                                width: '100%', paddingBottom: '150%', borderRadius: 12,
                                background: 'rgba(255,255,255,0.03)',
                            }} />
                        ))
                    ) : games.length === 0 ? (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '80px 0' }}>
                            <p style={{ color: '#64748b', fontSize: 18 }}>No games logged yet.</p>
                            <p style={{ color: '#475569', fontSize: 14, marginTop: 4 }}>Start your gaming legacy!</p>
                        </div>
                    ) : (
                        games.map((game) => (
                            <GameCard key={game.id} game={game} onClick={() => openEdit(game)} />
                        ))
                    )}
                </div>
            </div>

            {/* Edit Dialog */}
            <Dialog open={!!editGame} onOpenChange={(v) => { if (!v) setEditGame(null) }}>
                <DialogContent className="sm:max-w-[480px] bg-slate-950/90 border-white/10 backdrop-blur-xl text-white max-h-[85vh] overflow-y-auto">
                    <DialogHeader><DialogTitle>Edit Game</DialogTitle></DialogHeader>
                    {editGame && (
                        <div className="space-y-5">
                            <div className="flex gap-4 items-start">
                                {editGame.coverUrl ? (
                                    <img src={editGame.coverUrl} alt={editGame.title}
                                        style={{ width: 80, height: 120, objectFit: 'cover', borderRadius: 8 }} />
                                ) : (
                                    <div style={{ width: 80, height: 120, background: '#1e293b', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Gamepad2 style={{ width: 24, height: 24, opacity: 0.3, color: '#94a3b8' }} />
                                    </div>
                                )}
                                <div>
                                    <h3 className="text-lg font-bold">{editGame.title}</h3>
                                    <p className="text-sm text-cyan-300/60">{editGame.platform}</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Completion Status</Label>
                                <div className="grid grid-cols-2 gap-2">
                                    {COMPLETION_OPTIONS.map((opt) => (
                                        <button key={opt.value} onClick={() => setEditCompletion(opt.value)}
                                            className={`p-2.5 rounded-lg text-sm font-medium transition-all border ${editCompletion === opt.value
                                                ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-100'
                                                : 'bg-white/[0.03] border-white/[0.08] text-muted-foreground hover:bg-white/[0.06]'}`}>
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Hours Played</Label>
                                <Input type="number" min={0} value={editPlaytime}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditPlaytime(Number(e.target.value))}
                                    className="bg-white/5 border-white/10 text-white w-32" />
                            </div>

                            <div className="space-y-2">
                                <Label>Rating</Label>
                                <div className="flex gap-1">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Button key={star} variant="ghost" size="icon" onClick={() => setEditRating(star)}
                                            className={`hover:bg-transparent ${star <= editRating ? 'text-amber-400' : 'text-slate-600'}`}>
                                            <Star className={`h-6 w-6 ${star <= editRating ? 'fill-amber-400' : ''}`} />
                                        </Button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Review</Label>
                                <Textarea value={editReview}
                                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setEditReview(e.target.value)}
                                    placeholder="Your thoughts..." className="bg-white/5 border-white/10 text-white min-h-[80px]" />
                            </div>

                            <div className="flex justify-between pt-2">
                                <Button variant="ghost" onClick={() => setDeleteConfirmId(editGame.id)} className="text-red-400 hover:text-red-300 hover:bg-red-500/10 gap-1">
                                    <Trash2 className="h-4 w-4" /> Delete
                                </Button>
                                <Button onClick={handleUpdate} disabled={saving}>
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <ConfirmDeleteDialog
                open={!!deleteConfirmId}
                onOpenChange={(v) => { if (!v) setDeleteConfirmId(null) }}
                onConfirm={() => deleteConfirmId && handleDelete(deleteConfirmId)}
                title="Remove this game from your vault?"
            />
        </div>
    )
}
