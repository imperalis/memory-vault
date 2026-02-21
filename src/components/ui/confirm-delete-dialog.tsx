"use client"

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { AlertTriangle } from "lucide-react"

interface ConfirmDeleteDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onConfirm: () => void
    title: string
}

export function ConfirmDeleteDialog({
    open,
    onOpenChange,
    onConfirm,
    title,
}: ConfirmDeleteDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[480px] bg-slate-950/95 border-white/10 backdrop-blur-xl text-white p-0 overflow-hidden">
                <DialogTitle style={{ position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap', border: 0 }}>{title}</DialogTitle>
                <div className="p-6">
                    <div className="flex items-center gap-4">
                        <div style={{ flexShrink: 0, width: 44, height: 44, minHeight: 44, borderRadius: '50%', background: 'rgba(239,68,68,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <AlertTriangle style={{ width: 20, height: 20, color: '#f87171' }} />
                        </div>
                        <p style={{ fontSize: 16, fontWeight: 400, color: '#e2e8f0' }}>
                            {title.startsWith('Remove') ? (
                                <><span style={{ fontWeight: 900 }}>Remove</span>{title.slice(6).replace('your vault?', '')}<span style={{ fontWeight: 900 }}>your vault</span>?</>
                            ) : title}
                        </p>
                    </div>
                </div>
                <div className="flex justify-end gap-3 px-6 py-5 bg-white/[0.02] border-t border-white/[0.06]">
                    <button
                        onClick={() => onOpenChange(false)}
                        style={{ height: 44, padding: '0 28px', borderRadius: 8, fontSize: 14, fontWeight: 500, background: 'rgba(255,255,255,0.06)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', transition: 'all 0.2s' }}
                        onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#f8fafc' }}
                        onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = '#94a3b8' }}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => { onConfirm(); onOpenChange(false) }}
                        style={{ height: 44, padding: '0 28px', borderRadius: 8, fontSize: 14, fontWeight: 600, background: '#dc2626', color: 'white', border: 'none', cursor: 'pointer', transition: 'all 0.2s' }}
                        onMouseOver={(e) => { e.currentTarget.style.background = '#b91c1c' }}
                        onMouseOut={(e) => { e.currentTarget.style.background = '#dc2626' }}
                    >
                        Delete
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
