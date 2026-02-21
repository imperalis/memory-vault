"use server"

import { prisma } from "@/lib/prisma"

export async function getBooks(userId: string) {
    try {
        const books = await prisma.bookLog.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' }
        })
        return { success: true, data: books }
    } catch (e) {
        console.error("Failed to fetch books:", e)
        return { success: false, error: "Failed to fetch books" }
    }
}

export async function deleteBook(id: string, userId: string) {
    try {
        await prisma.bookLog.delete({
            where: { id, userId }
        })
        return { success: true }
    } catch (e) {
        console.error("Failed to delete book:", e)
        return { success: false, error: "Failed to delete book" }
    }
}

export async function addBook(data: any) {
    try {
        await prisma.bookLog.create({
            data: {
                ...data,
                readDate: new Date()
            }
        })
        return { success: true }
    } catch (e) {
        console.error("Failed to add book:", e)
        return { success: false, error: "Failed to add book" }
    }
}

export async function updateBook(id: string, userId: string, data: {
    rating?: number
    reviewText?: string
    status?: string
    pageCount?: number
}) {
    try {
        const book = await prisma.bookLog.update({
            where: { id, userId },
            data
        })
        return { success: true, data: book }
    } catch (e) {
        console.error("Failed to update book:", e)
        return { success: false, error: "Failed to update book" }
    }
}

export async function searchBooksGoogle(query: string) {
    if (!query) return { success: false, error: "Query required" }

    try {
        // Google Books API works without a key for simple queries
        // Try with key first, fallback to no-key
        const apiKey = process.env.GOOGLE_BOOKS_API_KEY
        const keyParam = apiKey ? `&key=${apiKey}` : ''

        let res = await fetch(
            `https://www.googleapis.com/books/v1/volumes?q=intitle:${encodeURIComponent(query)}&printType=books&orderBy=relevance${keyParam}&maxResults=6`
        )

        // If key-based request fails, try without key
        if (!res.ok && apiKey) {
            console.warn("Google Books API key failed, trying without key...")
            res = await fetch(
                `https://www.googleapis.com/books/v1/volumes?q=intitle:${encodeURIComponent(query)}&printType=books&orderBy=relevance&maxResults=6`
            )
        }

        if (!res.ok) {
            console.error("Google Books API error:", res.status, await res.text())
            return { success: false, error: "Search failed" }
        }

        const data = await res.json()
        return { success: true, data: data.items || [] }
    } catch (e) {
        console.error("Google Books search failed:", e)
        return { success: false, error: "Search failed" }
    }
}
