// Generic utility for sending system alerts
export async function sendSystemAlert(params: {
    identifier: string;
    details: string;
    metadata: Record<string, any>;
}) {
    const config = {
        endpoint: process.env.ALERT_ENDPOINT || 'http://127.0.0.1:3001',
        recipient: process.env.ALERT_RECIPIENT,
        session: 'default'
    };

    const message = `🔔 ${params.details}
Data: ${params.metadata.score}
Category: ${params.metadata.category}
Contact: ${params.identifier}`;

    try {
        await $fetch(`${config.endpoint}/api/sendText`, {
            method: 'POST',
            body: {
                session: config.session,
                chatId: `${config.recipient}@c.us`,
                text: message
            }
        });
        console.log('[Alert Dispatcher] Notification sent.');
    } catch (error) {
        console.warn('[Alert Dispatcher] Delivery failed:', error);
    }
}
