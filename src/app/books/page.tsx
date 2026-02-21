"use client"

import { getBooks, deleteBook, updateBook } from "@/actions/books"
import { useAuth } from "@/components/auth-provider"
import { AddBookDialog } from "@/components/books/add-book-dialog"
import { Button } from "@/components/ui/button"
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Star, BookOpen, Trash2 } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

const STATUS_OPTIONS = [
    { value: "Lido", label: "✅ Read" },
    { value: "Lendo", label: "📖 Reading" },
    { value: "Quero Ler", label: "📌 Want to Read" },
]

const statusColors: Record<string, { bg: string; text: string; border: string }> = {
    Lido: { bg: 'rgba(34,197,94,0.15)', text: '#86efac', border: 'rgba(34,197,94,0.3)' },
    Lendo: { bg: 'rgba(59,130,246,0.15)', text: '#93c5fd', border: 'rgba(59,130,246,0.3)' },
    'Quero Ler': { bg: 'rgba(245,158,11,0.15)', text: '#fcd34d', border: 'rgba(245,158,11,0.3)' },
}

function BookCard({ book, onClick }: { book: any; onClick: () => void }) {
    const [imgError, setImgError] = useState(false)
    const sc = statusColors[book.status] || statusColors.Lido
    const statusLabel = book.status === 'Lido' ? 'Read' : book.status === 'Lendo' ? 'Reading' : 'Want to Read'
    const totalPages = book.totalPages || 0
    const pagesRead = book.pageCount || 0
    const progress = totalPages > 0 ? Math.round((pagesRead / totalPages) * 100) : 0
    const isReading = book.status === 'Lendo'

    return (
        <div
            onClick={onClick}
            className="cursor-pointer rounded-xl overflow-hidden border border-white/10 bg-slate-900 hover:border-amber-500/40 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-amber-500/10"
        >
            <div style={{ width: '100%', paddingBottom: '150%', position: 'relative' }}>
                {book.coverUrl && !imgError ? (
                    <img
                        src={book.coverUrl}
                        alt={book.title}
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
                        <BookOpen style={{ width: 32, height: 32, opacity: 0.3, color: '#94a3b8' }} />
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
                {book.status && (
                    <div style={{
                        position: 'absolute', top: 8, left: 8,
                        padding: '2px 8px', borderRadius: 6,
                        fontSize: 10, fontWeight: 600,
                        background: sc.bg, color: sc.text,
                        border: `1px solid ${sc.border}`,
                    }}>
                        {statusLabel}
                    </div>
                )}
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 12 }}>
                    <h3 style={{
                        color: 'white', fontSize: 14, fontWeight: 600, lineHeight: '1.3',
                        overflow: 'hidden', display: '-webkit-box',
                        WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                    }}>{book.title}</h3>
                    <p style={{ color: 'rgba(251,191,36,0.5)', fontSize: 12, marginTop: 2 }}>{book.author}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                        <Star style={{ width: 12, height: 12, fill: '#fbbf24', color: '#fbbf24' }} />
                        <span style={{ color: '#fbbf24', fontSize: 12 }}>{book.rating}/5</span>
                    </div>
                    {/* Reading progress bar */}
                    {isReading && totalPages > 0 && (
                        <div style={{ marginTop: 6 }}>
                            <div style={{
                                width: '100%', height: 4, background: 'rgba(255,255,255,0.1)',
                                borderRadius: 4, overflow: 'hidden',
                            }}>
                                <div style={{
                                    width: `${Math.min(progress, 100)}%`,
                                    height: '100%',
                                    background: '#f59e0b',
                                    borderRadius: 4,
                                    transition: 'width 0.3s',
                                }} />
                            </div>
                            <span style={{ color: '#fcd34d', fontSize: 10, marginTop: 2, display: 'block' }}>
                                {progress}% · {pagesRead}/{totalPages} pages
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default function BooksPage() {
    const { user } = useAuth()
    const [books, setBooks] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [editBook, setEditBook] = useState<any>(null)
    const [editRating, setEditRating] = useState(5)
    const [editReview, setEditReview] = useState("")
    const [editStatus, setEditStatus] = useState("Lido")
    const [editPageCount, setEditPageCount] = useState(0)
    const [saving, setSaving] = useState(false)
    const [pageError, setPageError] = useState("")
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)

    useEffect(() => {
        if (user) loadBooks()
    }, [user])

    async function loadBooks() {
        if (!user) return
        setLoading(true)
        const res = await getBooks(user.id)
        if (res.success && res.data) setBooks(res.data)
        setLoading(false)
    }

    function openEdit(book: any) {
        setEditBook(book)
        setEditRating(book.rating)
        setEditReview(book.reviewText || "")
        setEditStatus(book.status)
        setEditPageCount(book.pageCount)
        setPageError("")
    }

    const editTotalPages = editBook?.totalPages || 0
    const editProgress = editTotalPages > 0 ? Math.round((editPageCount / editTotalPages) * 100) : 0

    function handleEditStatusChange(newStatus: string) {
        setEditStatus(newStatus)
        if (newStatus === "Lido") {
            setEditPageCount(editTotalPages)
            setPageError("")
        } else if (newStatus === "Quero Ler") {
            setEditPageCount(0)
            setPageError("")
        }
    }

    function handleEditPagesChange(val: number) {
        if (val > editTotalPages && editTotalPages > 0) {
            setPageError(`Cannot exceed ${editTotalPages} pages`)
            return
        }
        setPageError("")
        setEditPageCount(val)
    }

    async function handleUpdate() {
        if (!user || !editBook) return
        if (editPageCount > editTotalPages && editTotalPages > 0) {
            setPageError(`Cannot exceed ${editTotalPages} pages`)
            return
        }
        setSaving(true)
        await updateBook(editBook.id, user.id, {
            rating: editRating,
            reviewText: editReview,
            status: editStatus,
            pageCount: editStatus === "Quero Ler" ? 0 : editPageCount,
        })
        setEditBook(null)
        setSaving(false)
        loadBooks()
    }

    async function handleDelete(id: string) {
        if (!user) return
        await deleteBook(id, user.id)
        setDeleteConfirmId(null)
        setEditBook(null)
        loadBooks()
    }

    return (
        <div className="min-h-screen p-6 md:p-12">
            <div className="fixed inset-0 -z-40 bg-[radial-gradient(ellipse_60%_30%_at_50%_0%,rgba(245,158,11,0.08),transparent)]" />

            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Link href="/">
                            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white">
                                <ArrowLeft className="h-5 w-5" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold text-white">Book Vault</h1>
                            <p className="text-sm text-amber-300/50">{user?.name}&apos;s Library</p>
                        </div>
                    </div>
                    <AddBookDialog onBookAdded={loadBooks} />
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
                    ) : books.length === 0 ? (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '80px 0' }}>
                            <p style={{ color: '#64748b', fontSize: 18 }}>No books logged yet.</p>
                            <p style={{ color: '#475569', fontSize: 14, marginTop: 4 }}>Start your reading journey!</p>
                        </div>
                    ) : (
                        books.map((book) => (
                            <BookCard key={book.id} book={book} onClick={() => openEdit(book)} />
                        ))
                    )}
                </div>
            </div>

            {/* Edit Dialog */}
            <Dialog open={!!editBook} onOpenChange={(v) => { if (!v) setEditBook(null) }}>
                <DialogContent className="sm:max-w-[480px] bg-slate-950/90 border-white/10 backdrop-blur-xl text-white max-h-[85vh] overflow-y-auto">
                    <DialogHeader><DialogTitle>Edit Book</DialogTitle></DialogHeader>
                    {editBook && (
                        <div className="space-y-5">
                            <div className="flex gap-4 items-start">
                                {editBook.coverUrl ? (
                                    <img src={editBook.coverUrl} alt={editBook.title} style={{ width: 80, height: 120, objectFit: 'cover', borderRadius: 8 }} />
                                ) : (
                                    <div style={{ width: 80, height: 120, background: '#1e293b', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <BookOpen style={{ width: 24, height: 24, opacity: 0.3, color: '#94a3b8' }} />
                                    </div>
                                )}
                                <div>
                                    <h3 className="text-lg font-bold">{editBook.title}</h3>
                                    <p className="text-sm text-amber-300/60">{editBook.author}</p>
                                    {editTotalPages > 0 && (
                                        <p className="text-xs text-muted-foreground mt-1">{editTotalPages} pages total</p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Reading Status</Label>
                                <div className="flex gap-2">
                                    {STATUS_OPTIONS.map((opt) => (
                                        <button key={opt.value} onClick={() => handleEditStatusChange(opt.value)}
                                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all border ${editStatus === opt.value
                                                ? 'bg-amber-500/20 border-amber-500/50 text-amber-100'
                                                : 'bg-white/[0.03] border-white/[0.08] text-muted-foreground hover:bg-white/[0.06]'}`}>
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Pages Read - only editable for "Reading" */}
                            {editStatus === "Lendo" && (
                                <div className="space-y-2">
                                    <Label>Pages Read</Label>
                                    <div className="flex items-center gap-2">
                                        <Input type="number" min={0} max={editTotalPages || undefined} value={editPageCount}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleEditPagesChange(Number(e.target.value))}
                                            className="bg-white/5 border-white/10 text-white w-24" />
                                        {editTotalPages > 0 && (
                                            <span className="text-muted-foreground text-sm">/ {editTotalPages} pages</span>
                                        )}
                                    </div>
                                    {pageError && (
                                        <p className="text-red-400 text-xs font-medium">{pageError}</p>
                                    )}
                                    {/* Progress bar */}
                                    {editTotalPages > 0 && (
                                        <div className="space-y-1">
                                            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-amber-500 rounded-full transition-all duration-300"
                                                    style={{ width: `${Math.min(editProgress, 100)}%` }}
                                                />
                                            </div>
                                            <div className="flex justify-between text-xs text-muted-foreground">
                                                <span>{editProgress}% read</span>
                                                <span>{Math.max(editTotalPages - editPageCount, 0)} pages remaining</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                            {editStatus === "Lido" && editTotalPages > 0 && (
                                <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-green-500/10 border border-green-500/20">
                                    <div className="w-full">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-green-300 text-sm font-medium">✅ 100% Complete</span>
                                            <span className="text-green-300/60 text-xs">{editTotalPages}/{editTotalPages} pages</span>
                                        </div>
                                        <div className="w-full h-1.5 bg-green-500/20 rounded-full overflow-hidden">
                                            <div className="h-full bg-green-500 rounded-full w-full" />
                                        </div>
                                    </div>
                                </div>
                            )}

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
                                <Button variant="ghost" onClick={() => setDeleteConfirmId(editBook.id)} className="text-red-400 hover:text-red-300 hover:bg-red-500/10 gap-1">
                                    <Trash2 className="h-4 w-4" /> Delete
                                </Button>
                                <Button onClick={handleUpdate} disabled={saving || !!pageError}>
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
                title="Remove this book from your vault?"
            />
        </div>
    )
}
