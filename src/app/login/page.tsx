"use client"

import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/ui/glass-card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createClient } from "@/lib/supabase/client"
import { motion } from "framer-motion"
import { Loader2, Lock, Mail, User } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function LoginPage() {
    const router = useRouter()
    const supabase = createClient()
    const [loading, setLoading] = useState(false)
    const [isSignUp, setIsSignUp] = useState(false)
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [name, setName] = useState("")
    const [error, setError] = useState<string | null>(null)

    async function handleAuth(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            if (isSignUp) {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: { full_name: name, accent_color: 'violet' }
                    }
                })
                if (error) throw error
                if (data.session) {
                    router.push('/dashboard')
                } else {
                    alert('Check your email for confirmation!')
                }
            } else {
                const { error } = await supabase.auth.signInWithPassword({ email, password })
                if (error) throw error
                router.push('/dashboard')
            }
        } catch (error: any) {
            setError(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex">
            {/* Left Panel — Branding */}
            <div className="hidden lg:flex lg:w-1/2 items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-violet-600/20 via-background to-cyan-600/10" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-violet-500/10 blur-[120px]" />
                <div className="absolute bottom-20 right-20 w-[300px] h-[300px] rounded-full bg-cyan-500/10 blur-[100px]" />

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="relative z-10 text-center px-12 space-y-6"
                >
                    <h1 className="text-6xl font-bold tracking-tight">
                        <span className="bg-gradient-to-b from-white to-white/50 bg-clip-text text-transparent">
                            Your Vault.
                        </span>
                        <br />
                        <span className="bg-gradient-to-b from-white/80 to-white/30 bg-clip-text text-transparent">
                            Your Legacy.
                        </span>
                    </h1>
                    <p className="text-muted-foreground text-lg max-w-md mx-auto">
                        Track every movie watched, book read, and game conquered. All in one beautiful place.
                    </p>
                </motion.div>
            </div>

            {/* Right Panel — Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="w-full max-w-md"
                >
                    <GlassCard className="p-8" hoverEffect={false}>
                        <div className="space-y-6">
                            {/* Mobile Branding */}
                            <div className="lg:hidden text-center mb-4">
                                <h1 className="text-3xl font-bold text-white">Memory Vault</h1>
                            </div>

                            <div className="space-y-2">
                                <h2 className="text-2xl font-semibold text-white">
                                    {isSignUp ? 'Create Account' : 'Welcome Back'}
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    {isSignUp ? 'Start building your media legacy.' : 'Sign in to access your vault.'}
                                </p>
                            </div>

                            {error && (
                                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleAuth} className="space-y-4">
                                {isSignUp && (
                                    <div className="space-y-2">
                                        <Label className="text-muted-foreground text-xs uppercase tracking-wider">Name</Label>
                                        <div className="relative">
                                            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                type="text"
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                placeholder="Your name"
                                                required
                                                className="pl-10 bg-white/[0.03] border-white/[0.08] text-white placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-primary/20"
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">Email</Label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="you@example.com"
                                            required
                                            className="pl-10 bg-white/[0.03] border-white/[0.08] text-white placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-primary/20"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-muted-foreground text-xs uppercase tracking-wider">Password</Label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            required
                                            className="pl-10 bg-white/[0.03] border-white/[0.08] text-white placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-primary/20"
                                        />
                                    </div>
                                </div>

                                <Button className="w-full h-11" type="submit" disabled={loading}>
                                    {loading ? <Loader2 className="animate-spin h-4 w-4" /> : (isSignUp ? 'Create Account' : 'Sign In')}
                                </Button>
                            </form>

                            <div className="text-center">
                                <button
                                    onClick={() => setIsSignUp(!isSignUp)}
                                    className="text-sm text-muted-foreground hover:text-white transition-colors duration-300"
                                >
                                    {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
                                </button>
                            </div>
                        </div>
                    </GlassCard>
                </motion.div>
            </div>
        </div>
    )
}
