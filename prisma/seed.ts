import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('Seeding database...')

    // Clean up existing data
    await prisma.userAchievement.deleteMany()
    await prisma.achievement.deleteMany()
    await prisma.movieLog.deleteMany()
    await prisma.bookLog.deleteMany()
    await prisma.gameLog.deleteMany()
    await prisma.user.deleteMany()

    // Create User 1: "Alice" (Violet Theme)
    const alice = await prisma.user.create({
        data: {
            email: 'alice@example.com',
            name: 'Alice',
            accent_color: 'violet',
            movieLogs: {
                create: [
                    {
                        title: 'Inception',
                        rating: 5,
                        reviewText: 'Mind-bending masterpiece.',
                        watchedDate: new Date(),
                        tmdbId: '27205',
                        posterUrl: '/inception.jpg' // Mock
                    },
                    {
                        title: 'Interstellar',
                        rating: 5,
                        reviewText: 'Emotional rollercoaster.',
                        watchedDate: new Date(),
                        tmdbId: '157336'
                    }
                ]
            },
            bookLogs: {
                create: [
                    {
                        title: 'Dune',
                        author: 'Frank Herbert',
                        pageCount: 600,
                        rating: 5,
                        readDate: new Date(),
                        status: 'Lido'
                    }
                ]
            }
        }
    })

    // Create User 2: "Bob" (Amber Theme)
    const bob = await prisma.user.create({
        data: {
            email: 'bob@example.com',
            name: 'Bob',
            accent_color: 'amber',
            gameLogs: {
                create: [
                    {
                        title: 'Elden Ring',
                        platform: 'PS5',
                        playtimeHours: 120,
                        completionStatus: 'Platinado',
                        rating: 5,
                        finishedDate: new Date(),
                        igdbId: '123'
                    }
                ]
            },
            movieLogs: {
                create: [
                    {
                        title: 'The Batman',
                        rating: 4,
                        reviewText: 'Great atmosphere.',
                        watchedDate: new Date(),
                        tmdbId: '414906'
                    }
                ]
            }
        }
    })

    // Create Achievements
    await prisma.achievement.createMany({
        data: [
            {
                slug: 'movie-marathoner',
                name: 'Movie Marathoner',
                description: 'Watch 50 movies',
                iconPath: '/icons/movie-badge.svg',
                thresholdRule: { type: 'movie_count', value: 50 }
            },
            {
                slug: 'bookworm',
                name: 'Bookworm',
                description: 'Read 10 books',
                iconPath: '/icons/book-badge.svg',
                thresholdRule: { type: 'book_count', value: 10 }
            }
        ]
    })

    console.log({ alice, bob })
    console.log('Seeding finished.')
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
