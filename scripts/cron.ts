import { PrismaClient } from '@prisma/client';
import { Resend } from 'resend';

const prisma = new PrismaClient();
const resend = new Resend(process.env.RESEND_API_KEY!);

async function main() {
    console.log('Running cron job to check reminders...');
    try {
        const now = new Date();
        const pendingReminders = await prisma.reminder.findMany({
            where: {
                isNotified: false,
                sendAt: { lte: now },
            },
            include: { user: true },
        });

        if (pendingReminders.length === 0) {
            console.log('No reminders to process.');
            return;
        }

        console.log(`Found ${pendingReminders.length} reminder(s) to process.`);

        for (const reminder of pendingReminders) {
            if (reminder.type === 'EMAIL' && reminder.user.email) {
                await resend.emails.send({
                    from: 'Reminders <onboarding@resend.dev>', // Update to verified domain
                    to: reminder.user.email,
                    subject: `Reminder: ${reminder.title}`,
                    html: `<p>You have a reminder: <strong>${reminder.title}</strong></p><p>${reminder.description || ''}</p>`,
                });
                console.log(`Email sent for reminder ${reminder.id}`);
            }

            // Update DB to mark as notified
            await prisma.reminder.update({
                where: { id: reminder.id },
                data: { isNotified: true },
            });
        }

        console.log('Cron job finished successfully.');
    } catch (error) {
        console.error('Error in cron job:', error);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();
