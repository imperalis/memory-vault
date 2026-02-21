"use client"

import * as React from "react"
import { type AccentColor, useTheme } from "@/components/theme-provider"
import { createClient } from "@/lib/supabase/client"
import { syncUser } from "@/actions/auth"
import { useRouter } from "next/navigation"

interface AuthContextType {
    user: any | null
    loading: boolean
    signOut: () => Promise<void>
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = React.useState<any | null>(null)
    const [loading, setLoading] = React.useState(true)
    const { setAccentColor, setSiloAccents } = useTheme()
    const supabase = createClient()
    const router = useRouter()

    React.useEffect(() => {
        const initAuth = async () => {
            const { data: { session } } = await supabase.auth.getSession()
            if (session) {
                const res = await syncUser()
                if (res.success && res.user) {
                    setUser(res.user)
                    setAccentColor((res.user.accent_color || 'violet') as AccentColor)
                    setSiloAccents({
                        movies: (res.user.accent_movies || 'violet') as AccentColor,
                        books: (res.user.accent_books || 'amber') as AccentColor,
                        games: (res.user.accent_games || 'cyan') as AccentColor,
                    })
                }
            }
            setLoading(false)
        }

        initAuth()

        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (event === 'SIGNED_IN' && session) {
                const res = await syncUser()
                if (res.success && res.user) {
                    setUser(res.user)
                    setAccentColor((res.user.accent_color || 'violet') as AccentColor)
                    setSiloAccents({
                        movies: (res.user.accent_movies || 'violet') as AccentColor,
                        books: (res.user.accent_books || 'amber') as AccentColor,
                        games: (res.user.accent_games || 'cyan') as AccentColor,
                    })
                }
                router.refresh()
            } else if (event === 'SIGNED_OUT') {
                setUser(null)
                router.refresh()
                router.push('/login')
            }
        })

        return () => subscription.unsubscribe()
    }, [])

    const signOut = async () => {
        await supabase.auth.signOut()
    }

    return (
        <AuthContext.Provider value={{ user, loading, signOut }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const context = React.useContext(AuthContext)
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider")
    }
    return context
}
