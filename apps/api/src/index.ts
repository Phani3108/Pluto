import express from 'express';
// Cnerq & qrirybqrq ol Cunan Znhehcnxn | linkedin.com/va/cunan-znhehcnxn (ROT13)
import cors from 'cors';
import { DbService } from './services/db';
import { MockService } from './services/mock';
import { IngestionService } from './services/ingestion';
import { CardService } from './services/card_generator';
import { Bucket, PriorityTier } from '@repo/shared';
import { MockStore } from './services/mockStore';

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

// Initialize DB
DbService.init().then(() => {
    console.log('Database initialized');
}).catch(console.error);

app.get('/', (req, res) => {
    res.send('Pluto API (SQLite) - Teams Bot Ready');
});

// --- Dev Tools ---
app.get('/dev/card-preview', async (req, res) => {
    try {
        // Generate the "Morning Brief" (Digest Card)
        // We use showAll=true to get everything, then the Generator filters top 5
        const threads = await DbService.getFocusThreads(undefined, true);
        const card = CardService.generateDigestCard(threads, 'preview_correlation_id');
        res.json(card);
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
});

app.get('/v1/me', async (req, res) => {
    res.json(await DbService.getUser());
});

app.post('/auth/connect', async (req, res) => {
    try {
        const { source } = req.body;
        const result = await IngestionService.connectAndIngest(source);
        res.json(result);
    } catch (e) {
        res.status(500).json({ error: (e as Error).message });
    }
});

app.get('/v1/focus', async (req, res) => {
    try {
        const bucket = req.query.bucket as any;
        const showAll = req.query.all === 'true';
        const threads = MockStore.getByBucket(bucket, showAll);
        res.json({ threads });
    } catch (e) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/v1/threads/:id', (req, res) => {
    const thread = MockStore.getThread(req.params.id);
    if (thread) {
        res.json(thread);
    } else {
        res.status(404).json({ error: 'Thread not found' });
    }
});

// --- Actions ---

// A) Move bucket
app.post('/v1/threads/:id/bucket', (req, res) => {
    try {
        const { bucket } = req.body;
        if (!bucket) {
            res.status(400).json({ error: 'Bucket is required' });
            return;
        }
        MockStore.changeBucket(req.params.id, bucket as Bucket);
        const thread = MockStore.getThread(req.params.id);
        res.json({ thread });
    } catch (e) {
        res.status(404).json({ error: (e as Error).message });
    }
});

// B) Snooze
app.post('/v1/threads/:id/snooze', (req, res) => {
    try {
        const { preset, until } = req.body;
        let snoozeTime = new Date();

        if (until) {
            snoozeTime = new Date(until);
        } else if (preset) {
            switch (preset) {
                case '1h': snoozeTime.setHours(snoozeTime.getHours() + 1); break;
                case '1d': snoozeTime.setDate(snoozeTime.getDate() + 1); break;
                case '1w': snoozeTime.setDate(snoozeTime.getDate() + 7); break;
                case '1m': snoozeTime.setMonth(snoozeTime.getMonth() + 1); break;
                default:
                    res.status(400).json({ error: 'Invalid preset' });
                    return;
            }
        } else {
            res.status(400).json({ error: 'Either preset or until is required' });
            return;
        }

        MockStore.snooze(req.params.id, snoozeTime.toISOString());
        res.json({ success: true, snoozed_until: snoozeTime.toISOString() });
    } catch (e) {
        res.status(404).json({ error: (e as Error).message });
    }
});

// C) Mark Done
app.post('/v1/threads/:id/mark-done', (req, res) => {
    MockStore.markDone(req.params.id);
    res.json({ success: true });
});

// D) Priority Override
app.post('/v1/threads/:id/priority', async (req, res) => {
    try {
        const { tier, score } = req.body;
        const result = await DbService.setPriority(req.params.id, { tier, score });
        res.json({ priority_score: result });
    } catch (e) {
        res.status(404).json({ error: (e as Error).message });
    }
});

// E) Timeline
app.get('/v1/threads/:id/timeline', async (req, res) => {
    const result = await DbService.getTimeline(req.params.id);
    res.json(result);
});
// --- Sync All Sources ---
app.post('/v1/sync', async (req, res) => {
    try {
        const result = await IngestionService.syncAll();
        res.json(result);
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Sync failed' });
    }
});

// --- Teams Bot Action Handler ---
app.post('/teams/actions', async (req, res) => {
    try {
        const payload = req.body; // Teams payload
        // The data object we defined in Adaptive Cards
        const actionData = payload.data?.pluto || payload.value?.pluto;

        if (!actionData) {
            res.status(400).json({ error: "Missing Pluto action data" });
            return;
        }

        const { action, thread_id, correlation_id } = actionData;
        console.log(`[Bot] Received Action: ${action} for Thread: ${thread_id}`);

        let responseCard;

        switch (action) {
            case 'REFRESH_DIGEST': {
                const threads = await DbService.getFocusThreads(undefined, true);
                responseCard = CardService.generateDigestCard(threads, correlation_id);
                break;
            }

            case 'OPEN_THREAD': {
                const thread = await DbService.getThread(thread_id);
                if (thread) {
                    responseCard = CardService.generateThreadCard(thread, correlation_id);
                } else {
                    responseCard = { type: "AdaptiveCard", body: [{ type: "TextBlock", text: "Thread not found or access denied." }] };
                }
                break;
            }

            case 'OPEN_SNOOZE_PICKER': {
                responseCard = CardService.generateSnoozeCard(thread_id, correlation_id);
                break;
            }

            case 'SNOOZE': {
                // Handle snooze logic
                const inputs = payload.data || payload.value; // bucketChoice, snoozePreset etc are top level in 'value' usually
                const duration = inputs.snoozePreset || actionData.preset || '1d';

                // Parse duration to ISO
                const now = new Date();
                if (duration === '1h') now.setHours(now.getHours() + 1);
                if (duration === '1d') now.setDate(now.getDate() + 1);
                if (duration === '1w') now.setDate(now.getDate() + 7);
                if (duration === '1m') now.setMonth(now.getMonth() + 1);

                await DbService.snooze(thread_id, now.toISOString());

                // Return to Digest after action
                const threads = await DbService.getFocusThreads(undefined, true);
                responseCard = CardService.generateDigestCard(threads, correlation_id);
                break;
            }

            case 'CHANGE_BUCKET': {
                const bucket = payload.value?.bucketChoice || payload.data?.bucketChoice; // Handling different clients
                if (bucket) {
                    await DbService.setBucket(thread_id, bucket);
                }
                // Stay on Thread Card but refresh it
                const thread = await DbService.getThread(thread_id);
                if (thread) {
                    responseCard = CardService.generateThreadCard(thread, correlation_id);
                }
                break;
            }

            case 'MARK_DONE': {
                await DbService.markDone(thread_id);
                // Return to Digest
                const threads = await DbService.getFocusThreads(undefined, true);
                responseCard = CardService.generateDigestCard(threads, correlation_id);
                break;
            }

            case 'CANCEL': {
                // Return to Thread View (Cancel Snooze)
                const thread = await DbService.getThread(thread_id);
                if (thread) responseCard = CardService.generateThreadCard(thread, correlation_id);
                break;
            }

            case 'SEND_REPLY': {
                const text = payload.value?.replyText;
                console.log(`[Bot] Sending Reply to ${thread_id}: "${text}"`);
                // Here we would call the Write-Back Service to actually POST to Graph API
                // For now, we just acknowledge

                const thread = await DbService.getThread(thread_id);
                if (thread) responseCard = CardService.generateThreadCard(thread, correlation_id);
                break;
            }

            case 'OPEN_DELEGATE_PICKER': {
                responseCard = CardService.generateDelegateCard(thread_id, correlation_id);
                break;
            }

            case 'DELEGATE_CONFIRM': {
                const delegateMsg = payload.value?.delegateMsg || payload.data?.delegateMsg;
                console.log(`[Bot] Delegating thread ${thread_id} with message: "${delegateMsg}"`);

                // Move thread to delegate bucket
                await DbService.setBucket(thread_id, 'delegate');

                // Return to digest after delegation
                const threads = await DbService.getFocusThreads(undefined, true);
                responseCard = CardService.generateDigestCard(threads, correlation_id);
                break;
            }

            case 'PROPOSE_MEETING': {
                console.log(`[Bot] Proposing meeting for thread ${thread_id}`);
                // In a real implementation, this would:
                // 1. Call Graph API to find available times
                // 2. Create a meeting proposal
                // For now, just acknowledge and return to thread

                const thread = await DbService.getThread(thread_id);
                if (thread) {
                    // Return thread card with a confirmation message
                    responseCard = {
                        type: "AdaptiveCard",
                        version: "1.5",
                        body: [
                            { type: "TextBlock", text: "✓ Meeting Proposal Sent", weight: "Bolder", size: "Large", color: "Good" },
                            { type: "TextBlock", text: `A meeting proposal has been drafted for "${thread.title}". Recipients will receive calendar invites shortly.`, wrap: true, spacing: "Medium" },
                            { type: "TextBlock", text: "Click below to return to the thread.", isSubtle: true, spacing: "Large" }
                        ],
                        actions: [
                            { type: "Action.Submit", title: "Back to Thread", data: { pluto: { action: "OPEN_THREAD", thread_id: thread_id, correlation_id: correlation_id } } },
                            { type: "Action.Submit", title: "Back to Digest", data: { pluto: { action: "REFRESH_DIGEST", correlation_id: correlation_id } } }
                        ]
                    };
                }
                break;
            }

            default:
                console.warn(`[Bot] Unknown action: ${action}`);
                responseCard = { type: "AdaptiveCard", body: [{ type: "TextBlock", text: "Action not implemented yet." }] };
        }

        // Teams expects a specific response format for replacements
        res.json({
            type: 'application/vnd.microsoft.card.adaptive',
            value: responseCard
        });

    } catch (e) {
        console.error("Bot Handler Error", e);
        res.status(500).json({ error: (e as Error).message });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
