"use server"

import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function updateAccentColor(userId: string, color: string) {
    try {
        await prisma.user.update({
            where: { id: userId },
            data: { accent_color: color }
        })
        revalidatePath('/')
        return { success: true }
    } catch (error) {
        console.error("Failed to update accent color:", error)
        return { success: false, error: "Failed to update theme" }
    }
}

export async function updateSiloAccents(userId: string, accents: {
    accent_movies: string
    accent_books: string
    accent_games: string
}) {
    try {
        await prisma.user.update({
            where: { id: userId },
            data: {
                accent_movies: accents.accent_movies,
                accent_books: accents.accent_books,
                accent_games: accents.accent_games,
            }
        })
        revalidatePath('/')
        return { success: true }
    } catch (error) {
        console.error("Failed to update silo accents:", error)
        return { success: false, error: "Failed to update accents" }
    }
}
