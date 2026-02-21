"use client"

import { addMovie, searchMoviesTMDB } from "@/actions/movies"
import { useAuth } from "@/components/auth-provider"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Search, Star, Loader2, Film } from "lucide-react"
import { useState } from "react"

export function AddMovieDialog({ onMovieAdded }: { onMovieAdded: () => void }) {
    const { user } = useAuth()
    const [open, setOpen] = useState(false)
    const [step, setStep] = useState<'search' | 'details'>('search')
    const [query, setQuery] = useState("")
    const [results, setResults] = useState<any[]>([])
    const [searching, setSearching] = useState(false)
    const [selectedMovie, setSelectedMovie] = useState<any>(null)
    const [rating, setRating] = useState(5)
    const [review, setReview] = useState("")
    const [saving, setSaving] = useState(false)

    async function handleSearch(e: React.FormEvent) {
        e.preventDefault()
        if (!query.trim()) return
        setSearching(true)
        const res = await searchMoviesTMDB(query)
        if (res.success) setResults(res.data.slice(0, 5))
        setSearching(false)
    }

    function selectMovie(movie: any) {
        setSelectedMovie(movie)
        setStep('details')
    }

    async function handleSave() {
        if (!user || !selectedMovie) return
        setSaving(true)
        const res = await addMovie({
            userId: user.id,
            tmdbId: selectedMovie.id.toString(),
            title: selectedMovie.title,
            posterUrl: selectedMovie.poster_path,
            rating: rating,
            reviewText: review,
            watchedDate: new Date()
        })
        if (res.success) {
            setOpen(false)
            onMovieAdded()
            resetForm()
        }
        setSaving(false)
    }

    function resetForm() {
        setStep('search')
        setQuery("")
        setResults([])
        setReview("")
        setRating(5)
    }

    return (
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm() }}>
            <DialogTrigger asChild>
                <Button variant="glass" className="gap-2 bg-violet-600/20 text-violet-100 hover:bg-violet-600/30 border-violet-500/30">
                    <Plus className="h-4 w-4" /> Add Movie
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] bg-slate-950/90 border-white/10 backdrop-blur-xl text-white">
                <DialogHeader>
                    <DialogTitle>{step === 'search' ? 'Search Movie' : 'Log Details'}</DialogTitle>
                </DialogHeader>

                {step === 'search' ? (
                    <div className="space-y-4">
                        <form onSubmit={handleSearch} className="flex gap-2">
                            <Input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Interstellar..."
                                className="bg-white/5 border-white/10 text-white"
                            />
                            <Button type="submit" disabled={searching}>
                                {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                            </Button>
                        </form>
                        <div className="space-y-2 max-h-[300px] overflow-y-auto">
                            <AnimatePresence>
                                {results.map((movie) => (
                                    <motion.div
                                        key={movie.id}
                                        initial={{ opacity: 0, y: 5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        onClick={() => selectMovie(movie)}
                                        className="flex gap-3 p-2 rounded-lg hover:bg-white/10 cursor-pointer transition-colors items-center"
                                    >
                                        {movie.poster_path ? (
                                            <div className="w-10 h-14 bg-black/50 rounded overflow-hidden flex-shrink-0">
                                                <img src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`} alt={movie.title} className="w-full h-full object-cover" />
                                            </div>
                                        ) : (
                                            <div className="w-10 h-14 bg-white/10 rounded flex-shrink-0 flex items-center justify-center">
                                                <Film className="h-5 w-5 opacity-50" />
                                            </div>
                                        )}
                                        <div>
                                            <p className="font-medium">{movie.title}</p>
                                            <p className="text-xs text-muted-foreground">{movie.release_date?.split('-')[0]}</p>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="flex gap-4 items-start">
                            {selectedMovie?.poster_path ? (
                                <div className="w-24 h-36 bg-black/50 rounded-lg overflow-hidden flex-shrink-0 shadow-lg">
                                    <img src={`https://image.tmdb.org/t/p/w185${selectedMovie.poster_path}`} alt={selectedMovie.title} className="w-full h-full object-cover" />
                                </div>
                            ) : (
                                <div className="w-24 h-36 bg-white/5 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <Film className="h-8 w-8 text-muted-foreground/30" />
                                </div>
                            )}
                            <div>
                                <h3 className="text-xl font-bold">{selectedMovie.title}</h3>
                                <p className="text-sm text-muted-foreground">{selectedMovie.release_date?.split('-')[0]}</p>
                            </div>
                        </div>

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

                        <div className="space-y-2">
                            <Label>Review (Private)</Label>
                            <Textarea
                                value={review}
                                onChange={(e) => setReview(e.target.value)}
                                placeholder="Thoughts?"
                                className="bg-white/5 border-white/10 text-white min-h-[100px]"
                            />
                        </div>

                        <div className="flex justify-between">
                            <Button variant="ghost" onClick={() => setStep('search')}>Back</Button>
                            <Button onClick={handleSave} disabled={saving}>
                                {saving ? 'Saving...' : 'Log Movie'}
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
