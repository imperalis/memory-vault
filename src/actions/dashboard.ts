"use server"

import { prisma } from "@/lib/prisma"

export async function getDashboardStats(userId: string) {
    try {
        const [movieCount, bookCount, gameCount] = await Promise.all([
            prisma.movieLog.count({ where: { userId } }),
            prisma.bookLog.count({ where: { userId } }),
            prisma.gameLog.count({ where: { userId } })
        ])

        // Aggregations
        const [bookAgg, gameAgg, movieRatingAgg, bookRatingAgg, gameRatingAgg] = await Promise.all([
            prisma.bookLog.aggregate({
                where: { userId },
                _sum: { pageCount: true }
            }),
            prisma.gameLog.aggregate({
                where: { userId },
                _sum: { playtimeHours: true }
            }),
            prisma.movieLog.aggregate({
                where: { userId },
                _avg: { rating: true }
            }),
            prisma.bookLog.aggregate({
                where: { userId },
                _avg: { rating: true }
            }),
            prisma.gameLog.aggregate({
                where: { userId },
                _avg: { rating: true }
            })
        ])

        // Compute weighted average rating across all media
        const ratingParts: { sum: number; count: number }[] = []
        if (movieCount > 0 && movieRatingAgg._avg.rating) ratingParts.push({ sum: movieRatingAgg._avg.rating * movieCount, count: movieCount })
        if (bookCount > 0 && bookRatingAgg._avg.rating) ratingParts.push({ sum: bookRatingAgg._avg.rating * bookCount, count: bookCount })
        if (gameCount > 0 && gameRatingAgg._avg.rating) ratingParts.push({ sum: gameRatingAgg._avg.rating * gameCount, count: gameCount })
        const totalRatingSum = ratingParts.reduce((a, p) => a + p.sum, 0)
        const totalRatingCount = ratingParts.reduce((a, p) => a + p.count, 0)
        const averageRating = totalRatingCount > 0 ? Math.round((totalRatingSum / totalRatingCount) * 10) / 10 : null

        // Recent Activity
        const recentMovies = await prisma.movieLog.findMany({
            where: { userId },
            take: 3,
            orderBy: { watchedDate: 'desc' },
            select: { id: true, title: true, watchedDate: true, rating: true }
        })

        const recentBooks = await prisma.bookLog.findMany({
            where: { userId },
            take: 3,
            orderBy: { createdAt: 'desc' },
            select: { id: true, title: true, createdAt: true, rating: true }
        })

        const recentGames = await prisma.gameLog.findMany({
            where: { userId },
            take: 3,
            orderBy: { finishedDate: 'desc' },
            select: { id: true, title: true, finishedDate: true, rating: true }
        })

        // Fetch Achievements
        const userAchievements = await prisma.userAchievement.findMany({
            where: { userId },
            include: { achievement: true }
        })

        return {
            success: true,
            data: {
                counts: {
                    movies: movieCount,
                    books: bookCount,
                    games: gameCount
                },
                totals: {
                    pagesRead: bookAgg._sum.pageCount || 0,
                    hoursPlayed: Math.round(gameAgg._sum.playtimeHours || 0),
                    favorites: 0
                },
                averageRating,
                achievements: userAchievements,
                recentActivity: [
                    ...recentMovies.map((m: any) => ({ ...m, type: 'movie' as const })),
                    ...recentBooks.map((b: any) => ({ ...b, type: 'book' as const, watchedDate: b.createdAt })),
                    ...recentGames.map((g: any) => ({ ...g, type: 'game' as const, watchedDate: g.finishedDate })),
                ].sort((a, b) => new Date(b.watchedDate).getTime() - new Date(a.watchedDate).getTime()).slice(0, 5)
            }
        }
    } catch (error) {
        console.error("Dashboard Stats Error:", error)
        return { success: false, error: "Failed to load stats" }
    }
}
