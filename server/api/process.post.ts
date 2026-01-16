// Main processing endpoint
import { sendToEndpoint, createMessage } from '../../utils/comms';

export default defineEventHandler(async (event) => {
    const input = await readBody(event);

    // Database save logic would go here
    // await saveToDatabase(input);

    // --- Generic condition checks ---
    const checkA = input.category === 'C';
    const checkB = parseInt(input.score) >= parseInt(process.env.THRESHOLD_LOW || '0');
    const checkC = parseInt(input.score) <= parseInt(process.env.THRESHOLD_HIGH || '100');
    const checkD = input.optIn === true;

    if (checkA && checkB && checkC && checkD) {
        const notificationText = createMessage(
            process.env.MSG_TEMPLATE || 'Alert: {fullName} | {score}',
            {
                fullName: input.fullName,
                score: input.score,
                contactNumber: input.contactNumber
            }
        );

        try {
            await sendToEndpoint({
                session: 'default',
                chatId: `${process.env.ALERT_RECIPIENT || ''}@c.us`,
                text: notificationText
            });
            console.log('[System Alert] Notification sent successfully');
        } catch (error) {
            console.warn('[System Alert] Failed to send notification:', error);
            // Continue processing - notification failure shouldn't block the request
        }
    }

    return {
        status: 'processed',
        message: 'Request completed successfully.'
    };
});
