"use client"

import { addBook, searchBooksGoogle } from "@/actions/books"
import { useAuth } from "@/components/auth-provider"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Search, Star, Loader2, BookOpen } from "lucide-react"
import { useState } from "react"

const STATUS_OPTIONS = [
    { value: "Lido", label: "✅ Read" },
    { value: "Lendo", label: "📖 Reading" },
    { value: "Quero Ler", label: "📌 Want to Read" },
    { value: "Dropado", label: "🚫 Dropped" },
]

export function AddBookDialog({ onBookAdded }: { onBookAdded: () => void }) {
    const { user } = useAuth()
    const [open, setOpen] = useState(false)
    const [step, setStep] = useState<'search' | 'details'>('search')
    const [query, setQuery] = useState("")
    const [results, setResults] = useState<any[]>([])
    const [searching, setSearching] = useState(false)
    const [selectedBook, setSelectedBook] = useState<any>(null)
    const [rating, setRating] = useState(5)
    const [status, setStatus] = useState("Lido")
    const [pagesRead, setPagesRead] = useState(0)
    const [reviewText, setReviewText] = useState("")
    const [saving, setSaving] = useState(false)
    const [pageError, setPageError] = useState("")

    const totalPages = selectedBook?.volumeInfo?.pageCount || 0

    function handleStatusChange(newStatus: string) {
        setStatus(newStatus)
        if (newStatus === "Lido") {
            setPagesRead(totalPages)
            setPageError("")
        } else if (newStatus === "Quero Ler") {
            setPagesRead(0)
            setPageError("")
        }
    }

    function handlePagesChange(val: number) {
        if (val > totalPages && totalPages > 0) {
            setPageError(`Cannot exceed ${totalPages} pages`)
            return
        }
        setPageError("")
        setPagesRead(val)
    }

    async function handleSearch(e: React.FormEvent) {
        e.preventDefault()
        if (!query.trim()) return
        setSearching(true)
        const res = await searchBooksGoogle(query)
        if (res.success) setResults(res.data)
        setSearching(false)
    }

    function selectBook(book: any) {
        setSelectedBook(book)
        setStep('details')
        // Auto-fill pages read based on default status (Read)
        const pages = book.volumeInfo?.pageCount || 0
        setPagesRead(pages)
    }

    async function handleSave() {
        if (!user || !selectedBook) return
        if (pagesRead > totalPages && totalPages > 0) {
            setPageError(`Cannot exceed ${totalPages} pages`)
            return
        }
        setSaving(true)
        const info = selectedBook.volumeInfo
        const res = await addBook({
            userId: user.id,
            googleBooksId: selectedBook.id,
            title: info.title,
            author: info.authors?.[0] || 'Unknown',
            coverUrl: info.imageLinks?.thumbnail?.replace('http:', 'https:'),
            pageCount: status === "Quero Ler" ? 0 : pagesRead,
            totalPages: totalPages,
            status: status,
            rating: rating,
            reviewText: reviewText
        })
        if (res.success) {
            setOpen(false)
            onBookAdded()
            resetForm()
        }
        setSaving(false)
    }

    function resetForm() {
        setStep('search')
        setQuery("")
        setResults([])
        setRating(5)
        setStatus("Lido")
        setPagesRead(0)
        setReviewText("")
        setPageError("")
    }

    const progress = totalPages > 0 ? Math.round((pagesRead / totalPages) * 100) : 0

    return (
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm() }}>
            <DialogTrigger asChild>
                <Button variant="glass" className="gap-2 bg-amber-600/20 text-amber-100 hover:bg-amber-600/30 border-amber-500/30">
                    <Plus className="h-4 w-4" /> Add Book
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[520px] bg-slate-950/90 border-white/10 backdrop-blur-xl text-white max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{step === 'search' ? 'Search Book' : 'Log Details'}</DialogTitle>
                </DialogHeader>

                {step === 'search' ? (
                    <div className="space-y-4">
                        <form onSubmit={handleSearch} className="flex gap-2">
                            <Input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Dune, 1984..."
                                className="bg-white/5 border-white/10 text-white"
                            />
                            <Button type="submit" disabled={searching}>
                                {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                            </Button>
                        </form>
                        <div className="space-y-2 max-h-[300px] overflow-y-auto">
                            <AnimatePresence>
                                {results.map((book) => (
                                    <motion.div
                                        key={book.id}
                                        initial={{ opacity: 0, y: 5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        onClick={() => selectBook(book)}
                                        className="flex gap-3 p-2 rounded-lg hover:bg-white/10 cursor-pointer transition-colors items-center"
                                    >
                                        {book.volumeInfo.imageLinks?.thumbnail ? (
                                            <div className="w-10 h-14 bg-black/50 rounded overflow-hidden flex-shrink-0">
                                                <img src={book.volumeInfo.imageLinks.thumbnail.replace('http:', 'https:')} alt="Cover" className="w-full h-full object-cover" />
                                            </div>
                                        ) : (
                                            <div className="w-10 h-14 bg-white/10 rounded flex-shrink-0 flex items-center justify-center">
                                                <BookOpen className="h-5 w-5 opacity-50" />
                                            </div>
                                        )}
                                        <div>
                                            <p className="font-medium">{book.volumeInfo.title}</p>
                                            <p className="text-xs text-muted-foreground">{book.volumeInfo.authors?.join(', ')}</p>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-5">
                        {/* Book Header */}
                        <div className="flex gap-4 items-start">
                            {selectedBook?.volumeInfo?.imageLinks?.thumbnail ? (
                                <div className="w-24 h-36 bg-black/50 rounded-lg overflow-hidden flex-shrink-0 shadow-lg">
                                    <img src={selectedBook.volumeInfo.imageLinks.thumbnail.replace('http:', 'https:')} alt={selectedBook.volumeInfo.title} className="w-full h-full object-cover" />
                                </div>
                            ) : (
                                <div className="w-24 h-36 bg-white/5 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <BookOpen className="h-8 w-8 text-muted-foreground/30" />
                                </div>
                            )}
                            <div>
                                <h3 className="text-xl font-bold">{selectedBook?.volumeInfo.title}</h3>
                                <p className="text-sm text-amber-300/60">{selectedBook?.volumeInfo.authors?.join(', ')}</p>
                                <p className="text-xs text-muted-foreground mt-1">{totalPages} pages</p>
                            </div>
                        </div>

                        {/* Status */}
                        <div className="space-y-2">
                            <Label>Reading Status</Label>
                            <div className="flex gap-2">
                                {STATUS_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.value}
                                        onClick={() => handleStatusChange(opt.value)}
                                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-all border ${status === opt.value
                                            ? 'bg-amber-500/20 border-amber-500/50 text-amber-100'
                                            : 'bg-white/[0.03] border-white/[0.08] text-muted-foreground hover:bg-white/[0.06]'
                                            }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Pages Read - only show for Read and Reading */}
                        {status === "Lendo" && (
                            <div className="space-y-2">
                                <Label>Pages Read</Label>
                                <div className="flex items-center gap-2">
                                    <Input
                                        type="number"
                                        min={0}
                                        max={totalPages || undefined}
                                        value={pagesRead}
                                        onChange={(e) => handlePagesChange(Number(e.target.value))}
                                        className="bg-white/5 border-white/10 text-white w-24"
                                    />
                                    <span className="text-muted-foreground text-sm">/ {totalPages} pages</span>
                                </div>
                                {pageError && (
                                    <p className="text-red-400 text-xs font-medium">{pageError}</p>
                                )}
                                {/* Progress bar */}
                                {totalPages > 0 && (
                                    <div className="space-y-1">
                                        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-amber-500 rounded-full transition-all duration-300"
                                                style={{ width: `${Math.min(progress, 100)}%` }}
                                            />
                                        </div>
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>{progress}% read</span>
                                            <span>{totalPages - pagesRead} pages remaining</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                        {status === "Lido" && totalPages > 0 && (
                            <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-green-500/10 border border-green-500/20">
                                <div className="w-full">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-green-300 text-sm font-medium">✅ 100% Complete</span>
                                        <span className="text-green-300/60 text-xs">{totalPages}/{totalPages} pages</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-green-500/20 rounded-full overflow-hidden">
                                        <div className="h-full bg-green-500 rounded-full w-full" />
                                    </div>
                                </div>
                            </div>
                        )}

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
                                placeholder="What did you think of this book?"
                                className="bg-white/5 border-white/10 text-white min-h-[80px]"
                            />
                        </div>

                        {/* Actions */}
                        <div className="flex justify-between pt-2">
                            <Button variant="ghost" onClick={() => setStep('search')}>Back</Button>
                            <Button onClick={handleSave} disabled={saving || !!pageError}>
                                {saving ? 'Saving...' : 'Log Book'}
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
