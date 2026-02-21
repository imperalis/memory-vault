"use server"

import { prisma } from "@/lib/prisma"

const TMDB_API_KEY = process.env.TMDB_API_KEY
const TMDB_BASE_URL = "https://api.themoviedb.org/3"

// DB Actions
export async function getMovies(userId: string) {
    try {
        const movies = await prisma.movieLog.findMany({
            where: { userId },
            orderBy: { watchedDate: 'desc' }
        })
        return { success: true, data: movies }
    } catch (error) {
        console.error("Failed to fetch movies:", error)
        return { success: false, error: "Failed to fetch movies" }
    }
}

export async function deleteMovie(id: string, userId: string) {
    try {
        await prisma.movieLog.delete({
            where: { id, userId }
        })
        return { success: true }
    } catch (error) {
        console.error("Failed to delete movie:", error)
        return { success: false, error: "Failed to delete" }
    }
}

export async function addMovie(data: {
    userId: string
    tmdbId: string
    title: string
    posterUrl: string | null
    rating: number
    reviewText: string
    watchedDate: Date
}) {
    try {
        const movie = await prisma.movieLog.create({
            data: {
                userId: data.userId,
                tmdbId: data.tmdbId,
                title: data.title,
                posterUrl: data.posterUrl,
                rating: data.rating,
                reviewText: data.reviewText,
                watchedDate: data.watchedDate,
                favorite: false
            }
        })
        return { success: true, data: movie }
    } catch (error) {
        console.error("Failed to add movie:", error)
        return { success: false, error: "Failed to add movie" }
    }
}

export async function updateMovie(id: string, userId: string, data: {
    rating?: number
    reviewText?: string
    favorite?: boolean
}) {
    try {
        const movie = await prisma.movieLog.update({
            where: { id, userId },
            data
        })
        return { success: true, data: movie }
    } catch (error) {
        console.error("Failed to update movie:", error)
        return { success: false, error: "Failed to update movie" }
    }
}

// TMDB Actions
export async function searchMoviesTMDB(query: string) {
    if (!query) return { success: false, error: "Query required" }

    try {
        const res = await fetch(`${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&language=en-US&page=1`)
        if (!res.ok) throw new Error("TMDB Error")

        const data = await res.json()
        return { success: true, data: data.results }
    } catch (error) {
        console.error("TMDB Search Failed:", error)
        return { success: false, error: "Search failed" }
    }
}
