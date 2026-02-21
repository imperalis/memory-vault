"use client"

import { getMovies, deleteMovie, updateMovie } from "@/actions/movies"
import { useAuth } from "@/components/auth-provider"
import { AddMovieDialog } from "@/components/movies/add-movie-dialog"
import { Button } from "@/components/ui/button"
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Star, Trash2, Film, Heart } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

function MovieCard({ movie, onClick }: { movie: any; onClick: () => void }) {
    const [imgError, setImgError] = useState(false)
    const posterSrc = movie.posterUrl
        ? (movie.posterUrl.startsWith('http')
            ? movie.posterUrl
            : `https://image.tmdb.org/t/p/w500${movie.posterUrl}`)
        : null

    return (
        <div
            onClick={onClick}
            className="cursor-pointer rounded-xl overflow-hidden border border-white/10 bg-slate-900 hover:border-violet-500/40 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-violet-500/10"
        >
            <div style={{ width: '100%', paddingBottom: '150%', position: 'relative' }}>
                {posterSrc && !imgError ? (
                    <img
                        src={posterSrc}
                        alt={movie.title}
                        onError={() => setImgError(true)}
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                        }}
                    />
                ) : (
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: '#1e293b',
                    }}>
                        <Film style={{ width: 32, height: 32, opacity: 0.3, color: '#94a3b8' }} />
                    </div>
                )}
                {/* Gradient overlay */}
                {/* Full dim overlay */}
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(0,0,0,0.25)',
                    pointerEvents: 'none',
                }} />
                {/* Bottom gradient for text */}
                <div style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: '70%',
                    background: 'linear-gradient(to top, rgba(0,0,0,0.95) 10%, rgba(0,0,0,0.4) 60%, transparent)',
                    pointerEvents: 'none',
                }} />
                {/* Favorite icon */}
                {movie.favorite && (
                    <div style={{ position: 'absolute', top: 8, left: 8 }}>
                        <Heart style={{ width: 16, height: 16, fill: '#ef4444', color: '#ef4444' }} />
                    </div>
                )}
                {/* Info overlay */}
                <div style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: 12,
                }}>
                    <h3 style={{
                        color: 'white',
                        fontSize: 14,
                        fontWeight: 600,
                        lineHeight: '1.3',
                        overflow: 'hidden',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                    }}>{movie.title}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                        <Star style={{ width: 12, height: 12, fill: '#fbbf24', color: '#fbbf24' }} />
                        <span style={{ color: '#fbbf24', fontSize: 12 }}>{movie.rating}/5</span>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function MoviesPage() {
    const { user } = useAuth()
    const [movies, setMovies] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [editMovie, setEditMovie] = useState<any>(null)
    const [editRating, setEditRating] = useState(5)
    const [editReview, setEditReview] = useState("")
    const [editFavorite, setEditFavorite] = useState(false)
    const [saving, setSaving] = useState(false)
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)

    useEffect(() => {
        if (user) loadMovies()
    }, [user])

    async function loadMovies() {
        if (!user) return
        setLoading(true)
        const res = await getMovies(user.id)
        if (res.success && res.data) setMovies(res.data)
        setLoading(false)
    }

    function openEdit(movie: any) {
        setEditMovie(movie)
        setEditRating(movie.rating)
        setEditReview(movie.reviewText || "")
        setEditFavorite(movie.favorite || false)
    }

    async function handleUpdate() {
        if (!user || !editMovie) return
        setSaving(true)
        await updateMovie(editMovie.id, user.id, {
            rating: editRating,
            reviewText: editReview,
            favorite: editFavorite,
        })
        setEditMovie(null)
        setSaving(false)
        loadMovies()
    }

    async function handleDelete(id: string) {
        if (!user) return
        await deleteMovie(id, user.id)
        setDeleteConfirmId(null)
        setEditMovie(null)
        loadMovies()
    }

    return (
        <div className="min-h-screen p-6 md:p-12">
            <div className="fixed inset-0 -z-40 bg-[radial-gradient(ellipse_60%_30%_at_50%_0%,rgba(139,92,246,0.1),transparent)]" />

            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Link href="/">
                            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white">
                                <ArrowLeft className="h-5 w-5" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold text-white">Cinema Vault</h1>
                            <p className="text-sm text-violet-300/50">{user?.name}&apos;s Collection</p>
                        </div>
                    </div>
                    <AddMovieDialog onMovieAdded={loadMovies} />
                </div>

                {/* Cards Grid */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                    gap: 20,
                }}>
                    {loading ? (
                        Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} style={{
                                width: '100%',
                                paddingBottom: '150%',
                                borderRadius: 12,
                                background: 'rgba(255,255,255,0.03)',
                                animation: 'pulse 2s infinite',
                            }} />
                        ))
                    ) : movies.length === 0 ? (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '80px 0' }}>
                            <p style={{ color: '#64748b', fontSize: 18 }}>No movies logged yet.</p>
                            <p style={{ color: '#475569', fontSize: 14, marginTop: 4 }}>Start your cinema legacy!</p>
                        </div>
                    ) : (
                        movies.map((movie) => (
                            <MovieCard key={movie.id} movie={movie} onClick={() => openEdit(movie)} />
                        ))
                    )}
                </div>
            </div>

            {/* Edit Dialog */}
            <Dialog open={!!editMovie} onOpenChange={(v) => { if (!v) setEditMovie(null) }}>
                <DialogContent className="sm:max-w-[480px] bg-slate-950/90 border-white/10 backdrop-blur-xl text-white">
                    <DialogHeader><DialogTitle>Edit Movie</DialogTitle></DialogHeader>
                    {editMovie && (
                        <div className="space-y-5">
                            <div className="flex gap-4 items-start">
                                {editMovie.posterUrl ? (
                                    <img
                                        src={editMovie.posterUrl.startsWith('http') ? editMovie.posterUrl : `https://image.tmdb.org/t/p/w185${editMovie.posterUrl}`}
                                        alt={editMovie.title}
                                        style={{ width: 80, height: 120, objectFit: 'cover', borderRadius: 8 }}
                                    />
                                ) : (
                                    <div style={{ width: 80, height: 120, background: '#1e293b', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Film style={{ width: 24, height: 24, opacity: 0.3, color: '#94a3b8' }} />
                                    </div>
                                )}
                                <div>
                                    <h3 className="text-lg font-bold">{editMovie.title}</h3>
                                    <p className="text-xs text-muted-foreground">Logged {new Date(editMovie.watchedDate).toLocaleDateString()}</p>
                                </div>
                            </div>

                            <button
                                onClick={() => setEditFavorite(!editFavorite)}
                                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm border transition-all ${editFavorite ? 'bg-red-500/20 border-red-500/40 text-red-300' : 'bg-white/[0.03] border-white/[0.08] text-muted-foreground hover:bg-white/[0.06]'}`}
                            >
                                <Heart className={`h-4 w-4 ${editFavorite ? 'fill-red-400' : ''}`} />
                                {editFavorite ? 'Favorite' : 'Mark as Favorite'}
                            </button>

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
                                <Textarea
                                    value={editReview}
                                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setEditReview(e.target.value)}
                                    placeholder="Your thoughts..."
                                    className="bg-white/5 border-white/10 text-white min-h-[80px]"
                                />
                            </div>

                            <div className="flex justify-between pt-2">
                                <Button variant="ghost" onClick={() => setDeleteConfirmId(editMovie.id)} className="text-red-400 hover:text-red-300 hover:bg-red-500/10 gap-1">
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
                title="Remove this movie from your vault?"
            />
        </div>
    )
}
