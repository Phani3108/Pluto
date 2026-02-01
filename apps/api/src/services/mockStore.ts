import { MOCK_THREADS, Thread, Bucket, Message } from '@repo/shared';

// Deep clone to avoid mutating the original
let threads: Thread[] = JSON.parse(JSON.stringify(MOCK_THREADS));
const snoozed = new Map<string, string>();
const done = new Set<string>();

export const MockStore = {
    getAllThreads() {
        return threads.filter(
            t =>
                !done.has(t.thread_id) &&
                (!snoozed.get(t.thread_id) || new Date(snoozed.get(t.thread_id)!) < new Date())
        );
    },

    getByBucket(bucket?: Bucket, showAll: boolean = false) {
        const allThreads = showAll ? threads : this.getAllThreads();

        if (!bucket) {
            return allThreads;
        }

        return allThreads.filter(t => t.priority_score?.bucket === bucket);
    },

    getThread(id: string) {
        return threads.find(t => t.thread_id === id);
    },

    snooze(id: string, until: string) {
        snoozed.set(id, until);
        console.log(`[MockStore] Snoozed ${id} until ${until}`);
    },

    markDone(id: string) {
        done.add(id);
        console.log(`[MockStore] Marked ${id} as done`);
    },

    changeBucket(id: string, bucket: Bucket) {
        const t = this.getThread(id);
        if (t && t.priority_score) {
            t.priority_score.bucket = bucket;
            console.log(`[MockStore] Moved ${id} to bucket: ${bucket}`);
        }
    },

    reply(id: string, text: string) {
        const t = this.getThread(id);
        if (!t) return;

        const newMessage: Message = {
            message_id: `msg_${Date.now()}`,
            source: t.sources[0],
            external_id: `ext_${Date.now()}`,
            thread_id: id,
            sent_at: new Date().toISOString(),
            from_participant_id: "me",
            to_participant_ids: t.participants.filter(p => p.participant_id !== "me").map(p => p.participant_id),
            text_body: text,
            preview: text.substring(0, 50)
        };

        if (!t.messages) {
            t.messages = [];
        }
        t.messages.push(newMessage);
        console.log(`[MockStore] Added reply to ${id}: "${text}"`);
    },

    delegate(id: string, to: string, note: string) {
        const t = this.getThread(id);
        if (!t) return;

        t.summary = `Delegated to ${to}. ${note || 'Awaiting update.'}`;
        if (t.priority_score) {
            t.priority_score.bucket = 'track';
        }

        // Add a message showing delegation
        const delegateMessage: Message = {
            message_id: `msg_${Date.now()}`,
            source: t.sources[0],
            external_id: `ext_${Date.now()}`,
            thread_id: id,
            sent_at: new Date().toISOString(),
            from_participant_id: "me",
            to_participant_ids: [to],
            text_body: `Hi ${to.split(' ')[0]} — can you take this forward? ${note}`,
            preview: `Hi ${to.split(' ')[0]} — can you take this forward?`
        };

        if (!t.messages) {
            t.messages = [];
        }
        t.messages.push(delegateMessage);

        console.log(`[MockStore] Delegated ${id} to ${to}`);
    },

    reset() {
        threads = JSON.parse(JSON.stringify(MOCK_THREADS));
        snoozed.clear();
        done.clear();
        console.log('[MockStore] Reset to initial state');
    }
};
