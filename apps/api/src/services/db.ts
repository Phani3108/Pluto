import { PrismaClient, Thread as DbThread, Message as DbMessage, PriorityScore as DbPriority, ThreadState as DbState, User as DbUser } from '@prisma/client';
import { Thread, User, Bucket, PriorityTier, Message, Source } from '@repo/shared';

const prisma = new PrismaClient();

const MOCK_USER: User = {
    user_id: 'user_123',
    tenant_id: 'tenant_abc',
    time_zone: 'America/Los_Angeles',
    preferences: {
        notification_threshold: 'high',
        quiet_hours_start: '18:00',
        quiet_hours_end: '09:00',
    },
    connected_sources: []
};

// --- Initial Seed Data (Same as Mock) ---
const SEED_THREADS = [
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
        summary: 'Sarah requests immediate review of the Q3 roadmap revisions.',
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
        summary: 'Production deployment failed. Rollback initiated.',
        priority_score: {
            thread_id: 'thread_2',
            tier: 'critical',
            bucket: 'action',
            score: 88,
            reasons: ['Incident Alert', 'System Failure'],
            confidence: 0.95,
            computed_at: new Date().toISOString()
        },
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
        summary: 'Weekly tech trends newsletter.',
        priority_score: {
            thread_id: 'thread_4',
            tier: 'low',
            bucket: 'track',
            score: 20,
            reasons: ['Newsletter', 'Low urgency'],
            confidence: 0.99,
            computed_at: new Date().toISOString()
        },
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
        summary: 'Asking about lunch plans.',
        priority_score: {
            thread_id: 'thread_5',
            tier: 'low',
            bucket: 'attend_no_action',
            score: 30,
            reasons: ['Social'],
            confidence: 0.7,
            computed_at: new Date().toISOString()
        },
    }
];

// Mapper Helper
function mapDbThreadToType(t: DbThread & { priority_score: DbPriority | null, state: DbState | null, messages: DbMessage[] }): Thread {
    return {
        thread_id: t.thread_id,
        sources: JSON.parse(t.sources),
        title: t.title,
        participants: JSON.parse(t.participants),
        last_activity_at: t.last_activity_at.toISOString(),
        thread_type: t.thread_type as any,
        summary: t.summary || undefined,
        priority_score: t.priority_score ? {
            ...t.priority_score,
            bucket: t.priority_score.bucket as Bucket,
            tier: t.priority_score.tier as PriorityTier,
            reasons: JSON.parse(t.priority_score.reasons),
            computed_at: t.priority_score.computed_at.toISOString()
        } : undefined,
        state: t.state ? {
            ...t.state,
            status: t.state.status as any,
            open_questions: t.state.open_questions ? JSON.parse(t.state.open_questions) : undefined,
            last_decision_summary: t.state.last_decision_summary || undefined,
            last_updated_at: t.state.last_updated_at.toISOString()
        } : undefined,
        messages: t.messages.map(m => ({
            ...m,
            source: m.source as any,
            to_participant_ids: JSON.parse(m.to_participant_ids),
            cc_participant_ids: m.cc_participant_ids ? JSON.parse(m.cc_participant_ids) : undefined,
            subject: m.subject || undefined,
            preview: m.preview || undefined,
            sent_at: m.sent_at.toISOString()
        }))
    };
}

export class DbService {

    // Auto-seed on init
    static async init() {
        const userCount = await prisma.user.count();
        if (userCount === 0) {
            console.log('Seeding user...');
            await prisma.user.create({
                data: {
                    user_id: MOCK_USER.user_id,
                    tenant_id: MOCK_USER.tenant_id,
                    time_zone: MOCK_USER.time_zone,
                    preferences: JSON.stringify(MOCK_USER.preferences),
                    connected_sources: JSON.stringify(MOCK_USER.connected_sources)
                }
            });
        }

        const count = await prisma.thread.count();
        if (count === 0) {
            console.log('Seeding threads...');
            for (const t of SEED_THREADS) {
                await prisma.thread.create({
                    data: {
                        thread_id: t.thread_id,
                        sources: JSON.stringify(t.sources),
                        title: t.title,
                        participants: JSON.stringify(t.participants),
                        last_activity_at: t.last_activity_at,
                        thread_type: t.thread_type,
                        summary: t.summary,
                        priority_score: t.priority_score ? {
                            create: {
                                tier: t.priority_score.tier,
                                bucket: t.priority_score.bucket,
                                score: t.priority_score.score,
                                reasons: JSON.stringify(t.priority_score.reasons),
                                confidence: t.priority_score.confidence,
                                computed_at: t.priority_score.computed_at
                            }
                        } : undefined,
                        state: t.state ? {
                            create: {
                                status: t.state.status,
                                open_questions: JSON.stringify(t.state.open_questions),
                                last_updated_at: t.state.last_updated_at
                            }
                        } : undefined,
                        messages: t.messages ? {
                            create: t.messages.map(m => ({
                                message_id: m.message_id,
                                source: m.source,
                                external_id: m.external_id,
                                sent_at: m.sent_at,
                                from_participant_id: m.from_participant_id,
                                to_participant_ids: JSON.stringify(m.to_participant_ids),
                                text_body: m.text_body
                            }))
                        } : undefined
                    }
                });
            }
            console.log('Seeding complete.');
        }
    }

    static async getUser(): Promise<User> {
        const dbUser = await prisma.user.findUnique({
            where: { user_id: MOCK_USER.user_id }
        });
        if (!dbUser) return MOCK_USER;
        return {
            user_id: dbUser.user_id,
            tenant_id: dbUser.tenant_id,
            time_zone: dbUser.time_zone,
            preferences: JSON.parse(dbUser.preferences),
            connected_sources: JSON.parse(dbUser.connected_sources)
        };
    }

    static async connectSource(source: Source) {
        const user = await this.getUser();
        if (!user.connected_sources.includes(source)) {
            user.connected_sources.push(source);
            await prisma.user.update({
                where: { user_id: user.user_id },
                data: { connected_sources: JSON.stringify(user.connected_sources) }
            });
        }
        return user;
    }

    static async getFocusThreads(bucket?: Bucket, showAll?: boolean): Promise<Thread[]> {
        const now = new Date();

        let where: any = {};

        if (!showAll) {
            where = {
                // Not done
                is_done: false,
                // Not snoozed (or snooze expired)
                OR: [
                    { snoozed_until: null },
                    { snoozed_until: { lte: now } }
                ]
            };
        }

        // Bucket match if provided
        if (bucket) {
            where.priority_score = {
                bucket: bucket
            };
        }

        const threads = await prisma.thread.findMany({
            where: where,
            include: {
                priority_score: true,
                state: true,
                messages: false // Don't fetch messages for list view
            }
        });

        return threads.map(t => mapDbThreadToType({ ...t, messages: [] }));
    }

    static async getThread(id: string): Promise<Thread | null> {
        const thread = await prisma.thread.findUnique({
            where: { thread_id: id },
            include: {
                priority_score: true,
                state: true,
                messages: {
                    orderBy: { sent_at: 'asc' }
                }
            }
        });
        if (!thread) return null;
        return mapDbThreadToType(thread);
    }

    // --- Ingestion Simulation Helpers (Write Ops) ---

    static async createThread(t: Partial<Thread> & { messages: Partial<Message>[] }) {
        // Safe create wrapper
        await prisma.thread.create({
            data: {
                thread_id: t.thread_id!,
                sources: JSON.stringify(t.sources || ['outlook']),
                title: t.title || 'Untitled',
                participants: JSON.stringify(t.participants || []),
                last_activity_at: t.last_activity_at || new Date(),
                thread_type: t.thread_type || 'conversation',
                summary: t.summary,
                priority_score: t.priority_score ? {
                    create: {
                        tier: t.priority_score.tier,
                        bucket: t.priority_score.bucket,
                        score: t.priority_score.score,
                        reasons: JSON.stringify(t.priority_score.reasons),
                        confidence: t.priority_score.confidence,
                        computed_at: t.priority_score.computed_at
                    }
                } : undefined,
                state: t.state ? {
                    create: {
                        status: t.state.status,
                        open_questions: JSON.stringify(t.state.open_questions || []),
                        last_updated_at: t.state.last_updated_at
                    }
                } : undefined,
                messages: {
                    create: t.messages.map(m => ({
                        source: m.source!,
                        external_id: m.external_id || 'uuid',
                        sent_at: m.sent_at || new Date(),
                        from_participant_id: m.from_participant_id!,
                        to_participant_ids: JSON.stringify(m.to_participant_ids || []),
                        text_body: m.text_body!
                    }))
                }
            }
        });
    }

    // --- Actions ---

    static async setBucket(threadId: string, bucket: Bucket): Promise<Thread> {
        const priority = await prisma.priorityScore.findUnique({ where: { thread_id: threadId } });
        let reasons: string[] = [];
        if (priority) {
            reasons = JSON.parse(priority.reasons);
            if (!reasons.includes('User moved bucket')) {
                reasons.unshift('User moved bucket');
            }
        }

        await prisma.priorityScore.update({
            where: { thread_id: threadId },
            data: {
                bucket: bucket,
                computed_at: new Date(),
                reasons: JSON.stringify(reasons)
            }
        });

        const t = await this.getThread(threadId);
        if (!t) throw new Error('Thread not found');
        return t;
    }

    static async snooze(threadId: string, snoozedUntilISO: string): Promise<{ thread_id: string; snoozed_until: string }> {
        await prisma.thread.update({
            where: { thread_id: threadId },
            data: { snoozed_until: snoozedUntilISO }
        });
        return { thread_id: threadId, snoozed_until: snoozedUntilISO };
    }

    static async markDone(threadId: string): Promise<{ thread_id: string; done: true }> {
        await prisma.thread.update({
            where: { thread_id: threadId },
            data: { is_done: true }
        });
        return { thread_id: threadId, done: true };
    }

    static async setPriority(threadId: string, patch: { tier?: PriorityTier; score?: number }): Promise<DbPriority> {
        const current = await prisma.priorityScore.findUniqueOrThrow({ where: { thread_id: threadId } });
        let reasons = JSON.parse(current.reasons);
        if (!reasons.includes('User adjusted priority')) {
            reasons.unshift('User adjusted priority');
        }

        const updated = await prisma.priorityScore.update({
            where: { thread_id: threadId },
            data: {
                tier: patch.tier ? patch.tier as string : undefined,
                score: patch.score,
                reasons: JSON.stringify(reasons),
                computed_at: new Date()
            }
        });
        return updated;
    }

    static async getTimeline(threadId: string): Promise<{ thread_id: string; messages: Message[] }> {
        const thread = await this.getThread(threadId);
        return {
            thread_id: threadId,
            messages: thread?.messages || []
        };
    }
}
