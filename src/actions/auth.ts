"use server"

import { prisma } from "@/lib/prisma"
import { createClient } from "@/lib/supabase/server"

export async function syncUser() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { success: false, error: "Not authenticated" }

    try {
        // Check if user exists in public table
        const existing = await prisma.user.findUnique({
            where: { id: user.id }
        })

        if (existing) {
            return { success: true, user: existing }
        }

        // Create new user record and return it
        const newUser = await prisma.user.create({
            data: {
                id: user.id,
                email: user.email!,
                name: user.user_metadata.full_name || 'Traveler',
                accent_color: user.user_metadata.accent_color || 'violet'
            }
        })

        return { success: true, user: newUser }
    } catch (error) {
        console.error("Sync User Error:", error)
        return { success: false, error: "Failed to sync user" }
    }
}

export async function signOut() {
    const supabase = await createClient()
    await supabase.auth.signOut()
}
