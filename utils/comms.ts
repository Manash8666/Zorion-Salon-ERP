// Generic communication utility
import { $fetch } from 'ofetch';

export async function sendToEndpoint(payload: Record<string, any>): Promise<any> {
    const url = process.env.COMMS_ENDPOINT || 'http://127.0.0.1:3001/api/sendText';
    const response = await $fetch(url, {
        method: 'POST',
        body: payload
    });
    return response;
}

export function createMessage(template: string, data: Record<string, any>): string {
    return template.replace(/\{(\w+)\}/g, (_, key) => {
        return data[key] !== undefined ? String(data[key]) : '';
    });
}
