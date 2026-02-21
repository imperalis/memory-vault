"use server"

import { prisma } from "@/lib/prisma"

const IGDB_CLIENT_ID = process.env.IGDB_CLIENT_ID
const IGDB_CLIENT_SECRET = process.env.IGDB_CLIENT_SECRET

let accessToken: string | null = null
let tokenExpiry: number = 0

async function getIGDBToken() {
    if (accessToken && Date.now() < tokenExpiry) return accessToken

    try {
        const res = await fetch(`https://id.twitch.tv/oauth2/token?client_id=${IGDB_CLIENT_ID}&client_secret=${IGDB_CLIENT_SECRET}&grant_type=client_credentials`, {
            method: 'POST'
        })
        const data = await res.json()
        accessToken = data.access_token
        tokenExpiry = Date.now() + (data.expires_in * 1000)
        return accessToken
    } catch (error) {
        console.error("IGDB Token Error", error)
        return null
    }
}

export async function getGames(userId: string) {
    try {
        const games = await prisma.gameLog.findMany({
            where: { userId },
            orderBy: { finishedDate: 'desc' }
        })
        return { success: true, data: games }
    } catch (e) {
        console.error("Failed to fetch games:", e)
        return { success: false, error: "Failed to fetch games" }
    }
}

export async function addGame(data: {
    userId: string
    igdbId: string
    title: string
    platform: string
    coverUrl: string | null
    playtimeHours: number
    completionStatus: string
    rating: number
    reviewText?: string
}) {
    try {
        const game = await prisma.gameLog.create({
            data: {
                userId: data.userId,
                igdbId: data.igdbId,
                title: data.title,
                platform: data.platform,
                coverUrl: data.coverUrl,
                playtimeHours: data.playtimeHours,
                completionStatus: data.completionStatus,
                rating: data.rating,
                reviewText: data.reviewText || null,
                finishedDate: new Date()
            }
        })
        return { success: true, data: game }
    } catch (e) {
        console.error("Failed to add game:", e)
        return { success: false, error: "Failed to add game" }
    }
}

export async function updateGame(id: string, userId: string, data: {
    playtimeHours?: number
    completionStatus?: string
    rating?: number
    reviewText?: string
}) {
    try {
        const game = await prisma.gameLog.update({
            where: { id, userId },
            data
        })
        return { success: true, data: game }
    } catch (e) {
        console.error("Failed to update game:", e)
        return { success: false, error: "Failed to update game" }
    }
}

export async function deleteGame(id: string, userId: string) {
    try {
        await prisma.gameLog.delete({
            where: { id, userId }
        })
        return { success: true }
    } catch (e) {
        console.error("Failed to delete game:", e)
        return { success: false, error: "Failed to delete game" }
    }
}

export async function searchGamesIGDB(query: string) {
    if (!query) return { success: false, error: "Query required" }

    const token = await getIGDBToken()
    if (!token) return { success: false, error: "Auth failed" }

    try {
        const res = await fetch('https://api.igdb.com/v4/games', {
            method: 'POST',
            headers: {
                'Client-ID': IGDB_CLIENT_ID!,
                'Authorization': `Bearer ${token}`
            },
            body: `search "${query}"; fields name, cover.url, platforms.name; limit 10;`
        })
        const data = await res.json()

        const processed = data.map((g: any) => ({
            ...g,
            cover_url: g.cover?.url ? `https:${g.cover.url.replace('t_thumb', 't_cover_big')}` : null
        }))

        return { success: true, data: processed }
    } catch (e) {
        console.error("IGDB search failed:", e)
        return { success: false, error: "Search failed" }
    }
}
