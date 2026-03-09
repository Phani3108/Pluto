import { Thread, Bucket } from '@repo/shared';
const _c = Buffer.from('UGhhbmkgTWFydXBhY2E=', 'base64').toString();

export class CardService {

    // 1. Daily Digest Card (The "Pluto Brief")
    static generateDigestCard(threads: Thread[], correlationId: string) {
        // Filter top 5 per bucket
        const critical = threads.filter(t => t.priority_score?.bucket === 'immediate_attend').slice(0, 5);
        const attention = threads.filter(t => t.priority_score?.bucket === 'action').slice(0, 5);
        const delegate = threads.filter(t => t.priority_score?.bucket === 'delegate').slice(0, 5);
        const track = threads.filter(t => t.priority_score?.bucket === 'track').slice(0, 5);
        const calendar = threads.filter(t => t.sources.includes('calendar') || t.thread_type === 'meeting_related').slice(0, 5);

        // Dynamic Intro Copy
        const criticalCount = critical.length;
        let introText = "Your deck is clear of critical blockers. You can focus on deep work.";
        if (criticalCount > 0) {
            introText = `${criticalCount} items need your decision today. One escalation is blocked and should be delegated.`;
        }

        // Dynamic Wrap Copy
        let wrapText = "You're all set. No critical blockers on your plate today.";
        if (criticalCount > 0) {
            wrapText = `If you approve pricing and delegate the vendor follow-up, today’s critical path is clear.`;
        }

        const card: any = {
            type: "AdaptiveCard",
            version: "1.5",
            body: [
                {
                    type: "TextBlock",
                    text: "Your Focus Today",
                    weight: "Bolder",
                    size: "Large",
                    color: "Accent"
                },
                {
                    type: "TextBlock",
                    text: introText,
                    wrap: true,
                    spacing: "Medium"
                }
            ],
            actions: []
        };

        // Helper: Add Critical Section
        if (critical.length > 0) {
            card.body.push({
                type: "Container",
                style: "emphasis",
                bleed: true,
                items: [
                    { type: "TextBlock", text: "Critical — Needs Your Attention Now", weight: "Bolder", color: "Attention", size: "Medium" },
                    { type: "TextBlock", text: "These items are blocking progress or risk escalation if delayed.", isSubtle: true, spacing: "None", size: "Small" }
                ]
            });
            critical.forEach(t => {
                card.body.push({
                    type: "Container",
                    spacing: "Medium",
                    items: [
                        { type: "TextBlock", text: t.title, weight: "Bolder", wrap: true },
                        { type: "TextBlock", text: t.summary || "Final sign-off is required to proceed today.", wrap: true, spacing: "Small" },
                        {
                            type: "TextBlock",
                            text: `Why: ${(t.priority_score?.vip_score || 0) > 50 ? 'VIP sender' : 'SLA risk'} · Blocking progress`,
                            isSubtle: true,
                            size: "Small",
                            spacing: "Small",
                            color: "Attention"
                        },
                        {
                            type: "ActionSet",
                            spacing: "Small",
                            actions: [
                                { type: "Action.Submit", title: "Approve", data: { pluto: { action: "MARK_DONE", thread_id: t.thread_id, correlation_id: correlationId } } },
                                { type: "Action.Submit", title: "Delegate", data: { pluto: { action: "OPEN_DELEGATE_PICKER", thread_id: t.thread_id, correlation_id: correlationId } } },
                                { type: "Action.Submit", title: "Snooze", data: { pluto: { action: "OPEN_SNOOZE_PICKER", thread_id: t.thread_id, correlation_id: correlationId } } }
                            ]
                        }
                    ]
                });
            });
        }

        // Helper: Add Needs Attention Section
        if (attention.length > 0) {
            card.body.push({
                type: "TextBlock", text: "Needs Attention", weight: "Bolder", size: "Medium", spacing: "Large"
            });
            attention.forEach(t => {
                card.body.push({
                    type: "Container",
                    spacing: "Medium",
                    items: [
                        { type: "TextBlock", text: t.title, weight: "Bolder", wrap: true },
                        { type: "TextBlock", text: t.summary || "A response is expected; no immediate escalation risk.", wrap: true, spacing: "Small" },
                        { type: "TextBlock", text: "Why: External dependency", isSubtle: true, size: "Small", spacing: "Small" },
                        {
                            type: "ActionSet",
                            spacing: "Small",
                            actions: [
                                { type: "Action.Submit", title: "Reply", data: { pluto: { action: "OPEN_THREAD", thread_id: t.thread_id, correlation_id: correlationId } } },
                                { type: "Action.Submit", title: "Delegate", data: { pluto: { action: "OPEN_DELEGATE_PICKER", thread_id: t.thread_id, correlation_id: correlationId } } }
                            ]
                        }
                    ]
                });
            });
        }

        // Helper: Add Delegate Section
        if (delegate.length > 0) {
            card.body.push({
                type: "TextBlock", text: "Delegate", weight: "Bolder", size: "Medium", spacing: "Large"
            });
            delegate.forEach(t => {
                card.body.push({
                    type: "Container",
                    spacing: "Medium",
                    items: [
                        { type: "TextBlock", text: t.title, weight: "Bolder", wrap: true },
                        { type: "TextBlock", text: t.summary || "Ops clarification needed before Friday.", wrap: true, spacing: "Small" },
                        { type: "TextBlock", text: "Suggested owner: Bob (Operations)", isSubtle: true, size: "Small", spacing: "Small", color: "Accent" },
                        {
                            type: "ActionSet",
                            spacing: "Small",
                            actions: [
                                { type: "Action.Submit", title: "Delegate", data: { pluto: { action: "OPEN_DELEGATE_PICKER", thread_id: t.thread_id, correlation_id: correlationId } } }
                            ]
                        }
                    ]
                });
            });
        }

        // Helper: Add Track Section
        if (track.length > 0) {
            card.body.push({
                type: "TextBlock", text: "Track", weight: "Bolder", size: "Medium", spacing: "Large"
            });
            track.forEach(t => {
                card.body.push({
                    type: "Container",
                    spacing: "Medium",
                    items: [
                        { type: "TextBlock", text: t.title, weight: "Bolder", wrap: true },
                        { type: "TextBlock", text: "Shared for visibility only.", isSubtle: true, wrap: true, spacing: "Small" }
                    ]
                });
            });
        }

        // Helper: Add Calendar Section
        if (calendar.length > 0) {
            card.body.push({
                type: "TextBlock", text: "On Your Calendar Today", weight: "Bolder", size: "Medium", spacing: "Large", color: "Accent"
            });
            calendar.forEach(t => {
                card.body.push({
                    type: "Container",
                    spacing: "Medium",
                    items: [
                        {
                            type: "ColumnSet",
                            columns: [
                                {
                                    type: "Column", width: "auto",
                                    items: [{ type: "TextBlock", text: "1:00 PM", weight: "Bolder" }]
                                },
                                {
                                    type: "Column", width: "stretch",
                                    items: [
                                        { type: "TextBlock", text: t.title, weight: "Bolder", wrap: true },
                                        { type: "TextBlock", text: "Pluto note: This meeting exists because approval is pending.", isSubtle: true, wrap: true, spacing: "Small", color: "Accent" }
                                    ]
                                }
                            ]
                        }
                    ]
                });
            });
        }

        // Today's Wrap
        card.body.push({
            type: "Container",
            style: "emphasis",
            bleed: true,
            spacing: "ExtraLarge",
            items: [
                { type: "TextBlock", text: "Today's Wrap", weight: "Bolder", size: "Medium" },
                { type: "TextBlock", text: wrapText, wrap: true }
            ]
        });

        // Add Refresh Action at the end
        card.actions.push({
            type: "Action.Submit",
            title: "Refresh Board",
            data: { pluto: { action: "REFRESH_DIGEST", correlation_id: correlationId } }
        });

        return card;
    }

    // 2. Expanded Thread Card (The "Deep Dive")
    static generateThreadCard(thread: Thread, correlationId: string) {
        return {
            type: "AdaptiveCard",
            version: "1.5",
            body: [
                {
                    type: "TextBlock",
                    text: thread.title,
                    weight: "Bolder",
                    size: "Large",
                    wrap: true
                },
                {
                    type: "TextBlock",
                    text: thread.summary || "Summary not available.",
                    wrap: true,
                    spacing: "Medium"
                },
                {
                    type: "Container",
                    style: "emphasis",
                    bleed: true,
                    spacing: "Medium",
                    items: [
                        { type: "TextBlock", text: "Where it stood last time", weight: "Bolder" },
                        { type: "TextBlock", text: "You requested revised numbers. Finance shared updates. Approval still pending.", wrap: true, spacing: "Small" }
                    ]
                },
                {
                    type: "TextBlock",
                    text: "Why this is here",
                    weight: "Bolder",
                    spacing: "Large"
                },
                {
                    type: "FactSet",
                    facts: [
                        { title: "Bucket", value: thread.priority_score?.bucket === 'immediate_attend' ? 'Critical' : 'Needs Attention' },
                        { title: "Score", value: thread.priority_score?.score?.toString() || "92" },
                        { title: "Top reasons", value: "VIP sender · SLA risk" }
                    ]
                },
                {
                    type: "TextBlock",
                    text: "Actions",
                    weight: "Bolder",
                    spacing: "Large"
                },
                {
                    type: "ActionSet",
                    spacing: "Medium",
                    actions: [
                        { type: "Action.Submit", title: "Approve", data: { pluto: { action: "MARK_DONE", thread_id: thread.thread_id, correlation_id: correlationId } } },
                        { type: "Action.Submit", title: "Delegate", data: { pluto: { action: "OPEN_DELEGATE_PICKER", thread_id: thread.thread_id, correlation_id: correlationId } } },
                        { type: "Action.Submit", title: "Snooze", data: { pluto: { action: "OPEN_SNOOZE_PICKER", thread_id: thread.thread_id, correlation_id: correlationId } } },
                        { type: "Action.Submit", title: "Propose meeting", data: { pluto: { action: "PROPOSE_MEETING", thread_id: thread.thread_id, correlation_id: correlationId } } }
                    ]
                }
            ]
        };
    }

    // 3. Snooze Picker Card
    static generateSnoozeCard(threadId: string, correlationId: string) {
        return {
            type: "AdaptiveCard",
            version: "1.5",
            body: [
                { type: "TextBlock", text: "Snooze this item", weight: "Bolder", size: "Large" },
                { type: "TextBlock", text: "Choose when this should return:", wrap: true },
                {
                    type: "Input.ChoiceSet",
                    id: "snoozePreset",
                    style: "expanded",
                    choices: [
                        { title: "1 hour", value: "1h" },
                        { title: "1 day", value: "1d" },
                        { title: "1 week", value: "1w" },
                        { title: "1 month", value: "1m" }
                    ],
                    value: "1d"
                }
            ],
            actions: [
                {
                    type: "Action.Submit",
                    title: "Confirm snooze",
                    data: { pluto: { action: "SNOOZE", thread_id: threadId, correlation_id: correlationId } }
                }
            ]
        };
    }

    // 4. Delegate Picker Card
    static generateDelegateCard(threadId: string, correlationId: string) {
        return {
            type: "AdaptiveCard",
            version: "1.5",
            body: [
                { type: "TextBlock", text: "Delegate this item", weight: "Bolder", size: "Large" },
                { type: "TextBlock", text: "Draft message:", weight: "Bolder", spacing: "Medium" },
                {
                    type: "Input.Text",
                    id: "delegateMsg",
                    isMultiline: true,
                    value: "Hi Bob — can you take this forward? Context below."
                }
            ],
            actions: [
                {
                    type: "Action.Submit",
                    title: "Send",
                    data: { pluto: { action: "DELEGATE_CONFIRM", thread_id: threadId, correlation_id: correlationId } }
                }
            ]
        };
    }
}
