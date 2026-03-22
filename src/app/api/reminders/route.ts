import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.email) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return new NextResponse('User not found', { status: 404 });
        }

        const json = await request.json();
        const { title, description, sendAt, type } = json;

        if (!title || !sendAt || !type) {
            return new NextResponse('Missing required fields', { status: 400 });
        }

        const sendDate = new Date(sendAt);
        if (sendDate.getMinutes() % 30 !== 0 || sendDate.getSeconds() !== 0) {
            return new NextResponse('Reminders must be scheduled exactly on the hour or half-hour (e.g., 10:00, 10:30)', { status: 400 });
        }

        const reminder = await prisma.reminder.create({
            data: {
                userId: user.id,
                title,
                description,
                sendAt: sendDate,
                type, // 'EMAIL' or 'CALENDAR'
                isNotified: false,
            },
        });

        // Note: If type === 'CALENDAR', we should ideally use the Google API here 
        // with the user's `session.accessToken` to immediately schedule it on their Google Calendar,
        // and store the returned `googleEventId` in the DB so we can delete it later.

        return NextResponse.json(reminder);
    } catch (error) {
        console.error('Error creating reminder:', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.email) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return new NextResponse('User not found', { status: 404 });
        }

        const reminders = await prisma.reminder.findMany({
            where: { userId: user.id },
            orderBy: { sendAt: 'asc' },
        });

        return NextResponse.json(reminders);
    } catch (error) {
        console.error('Error fetching reminders:', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.email) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const url = new URL(request.url);
        const id = url.searchParams.get('id');

        if (!id) {
            return new NextResponse('Missing ID', { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return new NextResponse('User not found', { status: 404 });
        }

        // Verify ownership
        const reminder = await prisma.reminder.findUnique({
            where: { id },
        });

        if (!reminder || reminder.userId !== user.id) {
            return new NextResponse('Not found or unauthorized', { status: 404 });
        }

        await prisma.reminder.delete({
            where: { id },
        });

        return new NextResponse('Deleted successfully', { status: 200 });
    } catch (error) {
        console.error('Error deleting reminder:', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
