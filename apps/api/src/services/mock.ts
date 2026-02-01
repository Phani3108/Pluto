import { Thread, PriorityScore, ThreadState, User, Bucket, Message, PriorityTier } from '@repo/shared';

const MOCK_USER: User = {
    user_id: 'user_123',
    tenant_id: 'tenant_abc',
    time_zone: 'America/Los_Angeles',
    preferences: {
        notification_threshold: 'high',
        quiet_hours_start: '18:00',
        quiet_hours_end: '09:00',
    },
};

// Seed Data
const INITIAL_THREADS: Thread[] = [
    {
        thread_id: 'thread_1',
        sources: ['outlook'],
        title: 'Urgent: Q3 Roadmap Review',
        participants: [
            { participant_id: 'p1', display_name: 'Sarah Connor', email: 'sarah@skynet.com', vip_score: 90 },
            { participant_id: 'me', display_name: 'Me', email: 'me@company.com' }
        ],
        last_activity_at: new Date().toISOString(),
        thread_type: 'conversation',
        priority_score: {
            thread_id: 'thread_1',
            tier: 'critical',
            bucket: 'immediate_attend',
            score: 95,
            reasons: ['VIP Sender', 'Urgency keyword "Urgent"'],
            confidence: 0.9,
            computed_at: new Date().toISOString()
        },
        state: {
            thread_id: 'thread_1',
            status: 'new',
            open_questions: ['Can we move the deadline?'],
            last_updated_at: new Date().toISOString()
        },
        summary: 'Sarah requests immediate review of the Q3 roadmap revisions.',
        messages: [
            {
                message_id: 'm1',
                source: 'outlook',
                external_id: 'ext_1',
                thread_id: 'thread_1',
                sent_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
                from_participant_id: 'Sarah Connor',
                to_participant_ids: ['Me'],
                text_body: 'We need to finalize the Q3 roadmap by EOD. Can you review the attached doc?'
            },
            {
                message_id: 'm2',
                source: 'outlook',
                external_id: 'ext_2',
                thread_id: 'thread_1',
                sent_at: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
                from_participant_id: 'Me',
                to_participant_ids: ['Sarah Connor'],
                text_body: 'On it. Will send feedback in an hour.'
            }
        ]
    },
    {
        thread_id: 'thread_2',
        sources: ['teams'],
        title: 'Deployment Failure - incident #404',
        participants: [
            { participant_id: 'p2', display_name: 'DevOps Bot', vip_score: 50 }
        ],
        last_activity_at: new Date(Date.now() - 3600000).toISOString(),
        thread_type: 'broadcast',
        priority_score: {
            thread_id: 'thread_2',
            tier: 'critical',
            bucket: 'action', // Requires investigating
            score: 88,
            reasons: ['Incident Alert', 'System Failure'],
            confidence: 0.95,
            computed_at: new Date().toISOString()
        },
        summary: 'Production deployment failed. Rollback initiated.'
    },
    {
        thread_id: 'thread_3',
        sources: ['outlook', 'calendar'],
        title: 'Marketing Sync',
        participants: [
            { participant_id: 'p3', display_name: 'John Doe', email: 'john@example.com' }
        ],
        last_activity_at: new Date(Date.now() - 86400000).toISOString(),
        thread_type: 'meeting_related',
        priority_score: {
            thread_id: 'thread_3',
            tier: 'medium',
            bucket: 'delegate',
            score: 60,
            reasons: ['Routine sync', 'Can be delegated'],
            confidence: 0.8,
            computed_at: new Date().toISOString()
        },
        summary: 'Weekly marketing sync. Agenda items attached.'
    },
    {
        thread_id: 'thread_4',
        sources: ['outlook'],
        title: 'Newsletter: Tech Trends',
        participants: [
            { participant_id: 'p4', display_name: 'Tech News' }
        ],
        last_activity_at: new Date(Date.now() - 172800000).toISOString(),
        thread_type: 'broadcast',
        priority_score: {
            thread_id: 'thread_4',
            tier: 'low',
            bucket: 'track',
            score: 20,
            reasons: ['Newsletter', 'Low urgency'],
            confidence: 0.99,
            computed_at: new Date().toISOString()
        },
        summary: 'Weekly tech trends newsletter.'
    },
    {
        thread_id: 'thread_5',
        sources: ['teams'],
        title: 'Lunch?',
        participants: [
            { participant_id: 'p5', display_name: 'Work Bestie' }
        ],
        last_activity_at: new Date().toISOString(),
        thread_type: 'conversation',
        priority_score: {
            thread_id: 'thread_5',
            tier: 'low',
            bucket: 'attend_no_action',
            score: 30,
            reasons: ['Social'],
            confidence: 0.7,
            computed_at: new Date().toISOString()
        },
        summary: 'Asking about lunch plans.'
    }
];

// Mutable state
let THREADS: Thread[] = [...INITIAL_THREADS];
const SNOOZES = new Map<string, string>(); // threadId -> ISO string
const DONE = new Set<string>(); // threadId

export class MockService {
    static getFocusThreads(bucket?: Bucket): Thread[] {
        const now = new Date();

        let filtered = THREADS.filter(t => !DONE.has(t.thread_id));

        // Filter out active snoozes
        filtered = filtered.filter(t => {
            const snoozedUntil = SNOOZES.get(t.thread_id);
            if (!snoozedUntil) return true;
            return new Date(snoozedUntil) <= now;
        });

        if (bucket) {
            return filtered.filter(t => t.priority_score?.bucket === bucket);
        }
        return filtered;
    }

    static getThread(id: string): Thread | undefined {
        return THREADS.find(t => t.thread_id === id);
    }

    static getUser(): User {
        return MOCK_USER;
    }

    // --- Actions ---

    static setBucket(threadId: string, bucket: Bucket): Thread {
        const thread = THREADS.find(t => t.thread_id === threadId);
        if (!thread || !thread.priority_score) throw new Error('Thread not found');

        // Update bucket
        thread.priority_score.bucket = bucket;
        thread.priority_score.computed_at = new Date().toISOString();
        // Add reason if not present
        if (!thread.priority_score.reasons.includes('User moved bucket')) {
            thread.priority_score.reasons.unshift('User moved bucket');
        }

        return thread;
    }

    static snooze(threadId: string, snoozedUntilISO: string): { thread_id: string; snoozed_until: string } {
        SNOOZES.set(threadId, snoozedUntilISO);
        return { thread_id: threadId, snoozed_until: snoozedUntilISO };
    }

    static markDone(threadId: string): { thread_id: string; done: true } {
        DONE.add(threadId);
        return { thread_id: threadId, done: true };
    }

    static setPriority(threadId: string, patch: { tier?: PriorityTier; score?: number }): PriorityScore {
        const thread = THREADS.find(t => t.thread_id === threadId);
        if (!thread || !thread.priority_score) throw new Error('Thread not found');

        if (patch.tier) thread.priority_score.tier = patch.tier;
        if (patch.score) thread.priority_score.score = patch.score;

        thread.priority_score.computed_at = new Date().toISOString();
        if (!thread.priority_score.reasons.includes('User adjusted priority')) {
            thread.priority_score.reasons.unshift('User adjusted priority');
        }

        return thread.priority_score;
    }

    static getTimeline(threadId: string): { thread_id: string; messages: Message[] } {
        const thread = THREADS.find(t => t.thread_id === threadId);
        return {
            thread_id: threadId,
            messages: thread?.messages || []
        };
    }
}
