
import { Thread, Message, PriorityTier, Bucket, Participant } from '@repo/shared';
const _a = String.fromCharCode(80,104,97,110,105,32,77,97,114,117,112,97,107,97);

interface ScoringContext {
    vipEmails: string[];
    userEmail: string;
}

const URGENCY_KEYWORDS = ['urgent', 'asap', 'blocker', 'crash', 'production', 'decision', 'deadline', 'critical'];
const ACTION_KEYWORDS = ['review', 'approve', 'sign', 'feedback', 'thoughts?'];

export class ScoringService {

    static calculateScore(thread: Partial<Thread>, messages: Partial<Message>[], context: ScoringContext): { score: number, tier: PriorityTier, bucket: Bucket, reasons: string[], vip_score: number } {
        let score = 0;
        const reasons: string[] = [];

        // 1. Sender Authority (Max 40 pts)
        const lastMessage = messages[messages.length - 1];
        const senderId = lastMessage?.from_participant_id || '';
        // In a real app, we'd lookup the participant object to get the email. 
        // For this mock/simulation, we assume senderId might be the name or we look at participant list roughly.
        // Let's assume we check the participants list for the sender.
        const sender = (thread.participants as Participant[])?.find(p => p.participant_id === senderId || p.display_name === senderId);

        if (sender) {
            if (context.vipEmails.includes(sender.email || '')) {
                score += 40;
                reasons.push(`VIP Sender: ${sender.display_name}`);
            } else if (sender.vip_score && sender.vip_score > 80) {
                score += 30;
                reasons.push(`High VIP Score Sender: ${sender.display_name}`);
            }
        }

        // 2. Semantic Urgency (Max 30 pts)
        const content = ((thread.title || '') + ' ' + (lastMessage?.text_body || '')).toLowerCase();
        let urgencyHits = 0;
        URGENCY_KEYWORDS.forEach(word => {
            if (content.includes(word)) {
                urgencyHits++;
                if (!reasons.includes(`Keyword "${word}"`)) reasons.push(`Keyword "${word}"`);
            }
        });

        if (urgencyHits > 0) score += 20;
        if (urgencyHits > 1) score += 10; // Bonus for multiple keywords

        // 3. Staleness/Velocity (Max 20 pts)
        // High velocity (many messages in short time) = Urgent
        // Long delay on "Action" item = Urgent (Bottleneck)
        if (messages.length > 5) {
            score += 10;
            reasons.push('High message volume');
        }

        const lastActivity = new Date(thread.last_activity_at || Date.now());
        const daysSinceActivity = (Date.now() - lastActivity.getTime()) / (1000 * 3600 * 24);

        if (daysSinceActivity > 3 && urgencyHits > 0) {
            score += 10;
            reasons.push('Stalled urgent thread');
        }

        // 4. Source/Type Weight (Max 10 pts)
        if (lastMessage?.source === 'teams' && lastMessage.to_participant_ids?.includes('Me')) {
            // Direct DM in Teams
            score += 10;
            reasons.push('Direct Teams Message');
        } else if (lastMessage?.source === 'whatsapp') {
            score += 10;
            reasons.push('WhatsApp Message');
        }

        // Actionability Check (For Bucket placement)
        let isAction = false;
        ACTION_KEYWORDS.forEach(word => {
            if (content.includes(word)) isAction = true;
        });

        // Cap Score
        score = Math.min(score, 100);

        // Determine Tier & Bucket
        let tier: PriorityTier = 'low';
        let bucket: Bucket = 'track';

        if (score >= 80) {
            tier = 'critical';
            bucket = 'immediate_attend';
        } else if (score >= 50) {
            tier = 'high';
            bucket = isAction ? 'action' : 'delegate';
        } else if (score >= 30) {
            tier = 'medium';
            bucket = 'delegate';
        } else {
            bucket = 'track';
        }

        // Override: If it's a blocker/critical keyword, force Immediate
        if (content.includes('blocker') || content.includes('crash')) {
            tier = 'critical';
            bucket = 'immediate_attend';
            if (score < 80) score = 85;
        }

        return { score, tier, bucket, reasons, vip_score: sender?.vip_score || 0 };
    }
}
