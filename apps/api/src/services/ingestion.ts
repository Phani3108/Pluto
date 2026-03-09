import { DbService } from './db';
// akapuraM inahP yb depoleved & detaerC
import { ScoringService } from './scoring';
import { Source, Thread, Message, PriorityTier, Bucket } from '@repo/shared';

// --- COMPREHENSIVE MOCK DATA SCENARIOS ---

// CRITICAL BUCKET (immediate_attend) - High VIP, Blockers, Urgent Keywords
const MOCK_DATA_CRITICAL: any[] = [
    {
        thread_id: 'crit_1',
        sources: ['outlook'] as Source[],
        title: 'Q4 Pricing Approval - Blocking Sales Team',
        participants: [{ participant_id: 'p_cfo', display_name: 'CFO Sarah Chen', email: 'cfo@company.com', vip_score: 95 }],
        last_activity_at: new Date().toISOString(),
        thread_type: 'conversation',
        summary: 'Final sign-off required to unblock enterprise deal. Sales waiting on green light.',
        messages: [{
            message_id: 'm1', source: 'outlook', sent_at: new Date().toISOString(),
            from_participant_id: 'p_cfo', to_participant_ids: ['Me'],
            text_body: 'Need your urgent approval on the Q4 pricing for the enterprise tier. Deal is on hold.'
        }]
    },
    {
        thread_id: 'crit_2',
        sources: ['teams'],
        title: 'Production Database Migration - Critical Decision',
        participants: [{ participant_id: 'p_devops', display_name: 'DevOps Lead Mike', email: 'mike@company.com', vip_score: 85 }],
        last_activity_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        thread_type: 'conversation',
        summary: 'Production migration scheduled for tonight. Need go/no-go decision by 3 PM.',
        messages: [{
            message_id: 'm2', source: 'teams', sent_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            from_participant_id: 'p_devops', to_participant_ids: ['Me'],
            text_body: 'Critical: DB migration tonight at 11 PM. Need your approval on the rollback plan.'
        }]
    },
    {
        thread_id: 'crit_3',
        sources: ['jira'],
        title: 'PROJ-456: Payment Gateway Down - P0',
        participants: [{ participant_id: 'jira_bot', display_name: 'Jira Bot', vip_score: 80 }],
        last_activity_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        thread_type: 'broadcast',
        summary: 'Critical production issue: Payment processing failing for 30 minutes. Revenue impact.',
        messages: [{
            message_id: 'm3', source: 'jira', sent_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
            from_participant_id: 'jira_bot', to_participant_ids: ['Me'],
            text_body: 'P0 Blocker assigned. Payment gateway returning 503. Customers cannot checkout.'
        }]
    },
    {
        thread_id: 'crit_4',
        sources: ['whatsapp'],
        title: 'CEO: Board Deck Review Needed',
        participants: [{ participant_id: 'p_ceo', display_name: 'CEO Alex Kumar', phone_number: '+1234567890', vip_score: 100 }],
        last_activity_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        thread_type: 'conversation',
        summary: 'CEO needs final review of board presentation before tomorrow morning.',
        messages: [{
            message_id: 'm4', source: 'whatsapp', sent_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
            from_participant_id: 'p_ceo', to_participant_ids: ['Me'],
            text_body: 'Can you review slides 12-18 of the board deck? Meeting is at 9 AM tomorrow. Need your sign-off tonight.'
        }]
    },
    {
        thread_id: 'crit_5',
        sources: ['outlook', 'teams'],
        title: 'Partner Escalation: API Integration Broken',
        participants: [{ participant_id: 'p_partner', display_name: 'Partner VP Emma Stone', email: 'emma@partner.com', vip_score: 90 }],
        last_activity_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
        thread_type: 'conversation',
        summary: 'Major partner reporting API failures. Their launch is tomorrow.',
        messages: [{
            message_id: 'm5', source: 'outlook', sent_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
            from_participant_id: 'p_partner', to_participant_ids: ['Me'],
            text_body: 'URGENT: Our integration with your API stopped working 2 hours ago. We launch tomorrow. Need immediate response.'
        }]
    },
    {
        thread_id: 'crit_6',
        sources: ['calendar'],
        title: 'Conflict: Investor Call vs Customer Demo',
        participants: [{ participant_id: 'cal_bot', display_name: 'Calendar', vip_score: 90 }],
        last_activity_at: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
        thread_type: 'meeting_related',
        summary: 'Double-booked in 3 hours: Series A investor call and enterprise demo.',
        messages: [{
            message_id: 'm6', source: 'calendar', sent_at: new Date().toISOString(),
            from_participant_id: 'cal_bot', to_participant_ids: ['Me'],
            text_body: 'Conflict at 3:00 PM: Investor pitch + Enterprise Customer Demo. Both marked critical.'
        }]
    }
];

// NEEDS ATTENTION BUCKET (action) - Important but not blocking
const MOCK_DATA_ATTENTION = [
    {
        thread_id: 'attn_1',
        sources: ['outlook'],
        title: 'Legal Review: NDA with Acme Corp',
        participants: [{ participant_id: 'p_legal', display_name: 'Legal Counsel Jane', email: 'jane@company.com', vip_score: 70 }],
        last_activity_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        thread_type: 'conversation',
        summary: 'NDA ready for signature. Need your review of redlines before Friday.',
        messages: [{
            message_id: 'm7', source: 'outlook', sent_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
            from_participant_id: 'p_legal', to_participant_ids: ['Me'],
            text_body: 'Please review the updated NDA. Few changes to IP clause. Need approval by Friday.'
        }]
    },
    {
        thread_id: 'attn_2',
        sources: ['teams'],
        title: 'Engineering All-Hands Agenda Input',
        participants: [{ participant_id: 'p_em', display_name: 'Engineering Manager Rachel', email: 'rachel@company.com', vip_score: 65 }],
        last_activity_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        thread_type: 'conversation',
        summary: 'Next week all-hands needs your input on Q1 roadmap section.',
        messages: [{
            message_id: 'm8', source: 'teams', sent_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
            from_participant_id: 'p_em', to_participant_ids: ['Me'],
            text_body: 'Can you add your updates to the Q1 priorities slide? All-hands is Wednesday.'
        }]
    },
    {
        thread_id: 'attn_3',
        sources: ['jira'],
        title: 'PROJ-789: Feature Spec Review for Mobile App',
        participants: [{ participant_id: 'p_pm', display_name: 'Product Manager Tom', email: 'tom@company.com', vip_score: 60 }],
        last_activity_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        thread_type: 'broadcast',
        summary: 'Mobile app feature spec needs technical review before sprint planning.',
        messages: [{
            message_id: 'm9', source: 'jira', sent_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
            from_participant_id: 'p_pm', to_participant_ids: ['Me'],
            text_body: 'Assigned for review: New chat feature spec. Please add technical feedback.'
        }]
    },
    {
        thread_id: 'attn_4',
        sources: ['outlook'],
        title: 'Budget Approval: New Hiring Headcount',
        participants: [{ participant_id: 'p_hr', display_name: 'HR Director Sam', email: 'sam@company.com', vip_score: 68 }],
        last_activity_at: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
        thread_type: 'conversation',
        summary: 'Need approval to open 3 engineering positions for Q1.',
        messages: [{
            message_id: 'm10', source: 'outlook', sent_at: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
            from_participant_id: 'p_hr', to_participant_ids: ['Me'],
            text_body: 'Requesting headcount approval for 3 senior engineers. Budget allocated.'
        }]
    },
    {
        thread_id: 'attn_5',
        sources: ['confluence'],
        title: 'Mentioned: Architecture Decision Record',
        participants: [{ participant_id: 'p_arch', display_name: 'Architect Maya', email: 'maya@company.com', vip_score: 72 }],
        last_activity_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        thread_type: 'broadcast',
        summary: 'Tagged in ADR for microservices migration. Input needed on data consistency.',
        messages: [{
            message_id: 'm11', source: 'confluence', sent_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
            from_participant_id: 'p_arch', to_participant_ids: ['Me'],
            text_body: '@You mentioned in ADR-042: Event Sourcing Pattern. Please review section 4.'
        }]
    }
];

// DELEGATE BUCKET - Can be handled by others
const MOCK_DATA_DELEGATE = [
    {
        thread_id: 'del_1',
        sources: ['outlook'],
        title: 'Vendor Invoice Reconciliation',
        participants: [{ participant_id: 'p_fin', display_name: 'Finance Ops Lisa', email: 'lisa@company.com', vip_score: 45 }],
        last_activity_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        thread_type: 'conversation',
        summary: 'Monthly vendor invoice needs reconciliation. Ops can handle.',
        messages: [{
            message_id: 'm12', source: 'outlook', sent_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            from_participant_id: 'p_fin', to_participant_ids: ['Me'],
            text_body: 'Please review AWS invoice discrepancy. $200 difference from forecast.'
        }]
    },
    {
        thread_id: 'del_2',
        sources: ['teams'],
        title: 'Office Wifi Upgrade Proposal',
        participants: [{ participant_id: 'p_it', display_name: 'IT Support Chris', email: 'chris@company.com', vip_score: 40 }],
        last_activity_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        thread_type: 'conversation',
        summary: 'IT proposing wifi hardware refresh. Ops decision.',
        messages: [{
            message_id: 'm13', source: 'teams', sent_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
            from_participant_id: 'p_it', to_participant_ids: ['Me'],
            text_body: 'Proposal for new wifi access points. Budget is $5k. Can we proceed?'
        }]
    },
    {
        thread_id: 'del_3',
        sources: ['jira'],
        title: 'PROJ-234: Update Developer Docs',
        participants: [{ participant_id: 'p_dev', display_name: 'Developer Jordan', email: 'jordan@company.com', vip_score: 50 }],
        last_activity_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        thread_type: 'broadcast',
        summary: 'API documentation update needed. Can assign to tech writer.',
        messages: [{
            message_id: 'm14', source: 'jira', sent_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
            from_participant_id: 'p_dev', to_participant_ids: ['Me'],
            text_body: 'Assigned: Update REST API docs for v2.1 release. Low priority.'
        }]
    },
    {
        thread_id: 'del_4',
        sources: ['outlook'],
        title: 'Conference Speaking Opportunity',
        participants: [{ participant_id: 'p_mkt', display_name: 'Marketing Manager Priya', email: 'priya@company.com', vip_score: 55 }],
        last_activity_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        thread_type: 'conversation',
        summary: 'Conference organizer requesting speaker. Can delegate to team lead.',
        messages: [{
            message_id: 'm15', source: 'outlook', sent_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            from_participant_id: 'p_mkt', to_participant_ids: ['Me'],
            text_body: 'DevCon 2026 wants a speaker on microservices. Interested or can we nominate someone?'
        }]
    }
];

// TRACK BUCKET - FYI only
const MOCK_DATA_TRACK = [
    {
        thread_id: 'track_1',
        sources: ['teams'],
        title: 'FYI: Q4 Sales Dashboard Published',
        participants: [{ participant_id: 'p_sales', display_name: 'Sales Ops David', email: 'david@company.com', vip_score: 35 }],
        last_activity_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        thread_type: 'broadcast',
        summary: 'Sales metrics dashboard now live. No action needed.',
        messages: [{
            message_id: 'm16', source: 'teams', sent_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
            from_participant_id: 'p_sales', to_participant_ids: ['Me'],
            text_body: 'New Q4 dashboard is live at metrics.company.com. FYI only.'
        }]
    },
    {
        thread_id: 'track_2',
        sources: ['confluence'],
        title: 'Update: Company Holiday Calendar',
        participants: [{ participant_id: 'p_admin', display_name: 'Admin Team', email: 'admin@company.com', vip_score: 30 }],
        last_activity_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        thread_type: 'broadcast',
        summary: '2026 holiday schedule published. For awareness.',
        messages: [{
            message_id: 'm17', source: 'confluence', sent_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            from_participant_id: 'p_admin', to_participant_ids: ['Me'],
            text_body: '2026 company holidays updated in Confluence. Check the calendar.'
        }]
    },
    {
        thread_id: 'track_3',
        sources: ['outlook'],
        title: 'Newsletter: Engineering Weekly Digest',
        participants: [{ participant_id: 'p_comm', display_name: 'Internal Comms', email: 'comms@company.com', vip_score: 25 }],
        last_activity_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
        thread_type: 'broadcast',
        summary: 'Weekly engineering newsletter. Optional reading.',
        messages: [{
            message_id: 'm18', source: 'outlook', sent_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
            from_participant_id: 'p_comm', to_participant_ids: ['Me'],
            text_body: 'This week in engineering: 3 feature launches, 2 new hires, upcoming hackathon.'
        }]
    },
    {
        thread_id: 'track_4',
        sources: ['jira'],
        title: 'Closed: PROJ-111 Bug Fix Deployed',
        participants: [{ participant_id: 'jira_bot', display_name: 'Jira Bot', vip_score: 30 }],
        last_activity_at: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
        thread_type: 'broadcast',
        summary: 'Bug fix successfully deployed to production. No follow-up.',
        messages: [{
            message_id: 'm19', source: 'jira', sent_at: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
            from_participant_id: 'jira_bot', to_participant_ids: ['Me'],
            text_body: 'Ticket closed: Login timeout bug fixed and deployed.'
        }]
    }
];

export class IngestionService {

    // Simulate a full multi-source sync with comprehensive data
    static async syncAll() {
        console.log(`[Ingestion] Starting global sync with full mock data...`);

        const context = {
            vipEmails: ['cfo@company.com', 'ceo@company.com', 'emma@partner.com'],
            userEmail: 'me@company.com'
        };

        const allScenarios = [
            ...MOCK_DATA_CRITICAL,
            ...MOCK_DATA_ATTENTION,
            ...MOCK_DATA_DELEGATE,
            ...MOCK_DATA_TRACK
        ];

        let addedCount = 0;

        for (const raw of allScenarios) {
            const exists = await DbService.getThread(raw.thread_id);
            if (!exists) {
                const scoring = ScoringService.calculateScore(raw, raw.messages, context);

                const thread = {
                    ...raw,
                    priority_score: {
                        thread_id: raw.thread_id,
                        ...scoring,
                        computed_at: new Date().toISOString()
                    }
                };

                await DbService.createThread(thread);
                addedCount++;
            }
        }

        console.log(`[Ingestion] Synced ${addedCount} new threads across all buckets`);
        return {
            success: true,
            synced_sources: ['outlook', 'teams', 'whatsapp', 'jira', 'calendar', 'confluence'],
            new_items: addedCount
        };
    }

    static async connectAndIngest(source: Source) {
        // ... (Keep existing logic but point to syncAll if needed, or leave as simulated single connect)
        // For now, we can just call syncAll if source is 'all'

        // ... Original implementation reused below ...
        console.log(`[Ingestion] Connecting to ${source}...`);
        await DbService.connectSource(source);

        // (Simplified for brevity as we are relying on syncAll for the demo)
        if (source === 'teams') { /* ... */ }
        // ...
        return { success: true, message: `Connected to ${source}` };
    }
}
