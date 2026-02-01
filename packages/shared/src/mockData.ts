import { Thread, Source, Participant, Message, PriorityScore, ThreadState } from "./types";

const now = new Date().toISOString();

export const MOCK_THREADS: Thread[] = [
    // ---------- CRITICAL (6 items) ----------
    {
        thread_id: "th_critical_1",
        title: "Q4 Pricing Approval pending",
        sources: ["outlook" as Source, "teams" as Source],
        participants: [
            { participant_id: "p_elisa", display_name: "Elisa Beckett (VP Finance)", email: "elisa@company.com", vip_score: 95 },
            { participant_id: "me", display_name: "You", email: "you@company.com" }
        ],
        last_activity_at: now,
        thread_type: "conversation",
        summary: "Final pricing approval required today to unblock finance and sales.",
        priority_score: {
            thread_id: "th_critical_1",
            tier: "critical",
            bucket: "immediate_attend",
            score: 92,
            reasons: ["VIP sender", "SLA risk"],
            vip_score: 95,
            confidence: 0.94,
            computed_at: now
        },
        messages: [
            {
                message_id: "m1",
                source: "outlook" as Source,
                external_id: "email_1",
                thread_id: "th_critical_1",
                sent_at: now,
                from_participant_id: "p_elisa",
                to_participant_ids: ["me"],
                text_body: "Can you approve the revised Q4 pricing today? Sales is waiting.",
                subject: "Q4 Pricing Approval",
                preview: "Can you approve the revised Q4 pricing..."
            }
        ]
    },
    {
        thread_id: "th_critical_2",
        title: "Production Database Migration - Go/No-Go",
        sources: ["teams" as Source],
        participants: [
            { participant_id: "p_devops", display_name: "Mike Chen (DevOps)", email: "mike@company.com", vip_score: 85 }
        ],
        last_activity_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        thread_type: "conversation",
        summary: "Production migration scheduled tonight. Need go/no-go decision by 3 PM.",
        priority_score: {
            thread_id: "th_critical_2",
            tier: "critical",
            bucket: "immediate_attend",
            score: 88,
            reasons: ["Blocker", "Time-sensitive"],
            vip_score: 85,
            confidence: 0.91,
            computed_at: now
        },
        messages: [
            {
                message_id: "m2",
                source: "teams" as Source,
                external_id: "teams_msg_1",
                thread_id: "th_critical_2",
                sent_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                from_participant_id: "p_devops",
                to_participant_ids: ["me"],
                text_body: "Critical: DB migration tonight at 11 PM. Need your approval on the rollback plan.",
                preview: "Critical: DB migration tonight..."
            }
        ]
    },
    {
        thread_id: "th_critical_3",
        title: "PROJ-456: Payment Gateway Down - P0",
        sources: ["jira" as Source],
        participants: [
            { participant_id: "jira_bot", display_name: "Jira Bot", vip_score: 80 }
        ],
        last_activity_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        thread_type: "broadcast",
        summary: "Critical production issue: Payment processing failing. Revenue impact.",
        priority_score: {
            thread_id: "th_critical_3",
            tier: "critical",
            bucket: "immediate_attend",
            score: 95,
            reasons: ["Production outage", "Revenue impact"],
            vip_score: 80,
            confidence: 0.98,
            computed_at: now
        },
        messages: []
    },
    {
        thread_id: "th_critical_4",
        title: "CEO: Board Deck Review Needed",
        sources: ["whatsapp" as Source],
        participants: [
            { participant_id: "p_ceo", display_name: "CEO Alex Kumar", phone_number: "+1234567890", vip_score: 100 }
        ],
        last_activity_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        thread_type: "conversation",
        summary: "CEO needs final review of board presentation before tomorrow.",
        priority_score: {
            thread_id: "th_critical_4",
            tier: "critical",
            bucket: "immediate_attend",
            score: 98,
            reasons: ["VIP sender", "Urgent deadline"],
            vip_score: 100,
            confidence: 0.96,
            computed_at: now
        },
        messages: []
    },
    {
        thread_id: "th_critical_5",
        title: "Partner Escalation: API Integration Broken",
        sources: ["outlook" as Source, "teams" as Source],
        participants: [
            { participant_id: "p_partner", display_name: "Emma Stone (Partner VP)", email: "emma@partner.com", vip_score: 90 }
        ],
        last_activity_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
        thread_type: "conversation",
        summary: "Major partner reporting API failures. Their launch is tomorrow.",
        priority_score: {
            thread_id: "th_critical_5",
            tier: "critical",
            bucket: "immediate_attend",
            score: 91,
            reasons: ["VIP sender", "Partner dependency"],
            vip_score: 90,
            confidence: 0.93,
            computed_at: now
        },
        messages: []
    },
    {
        thread_id: "th_critical_6",
        title: "Conflict: Investor Call vs Customer Demo",
        sources: ["calendar" as Source],
        participants: [
            { participant_id: "cal_bot", display_name: "Calendar", vip_score: 90 }
        ],
        last_activity_at: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
        thread_type: "meeting_related",
        summary: "Double-booked in 3 hours: Series A investor call and enterprise demo.",
        priority_score: {
            thread_id: "th_critical_6",
            tier: "critical",
            bucket: "immediate_attend",
            score: 87,
            reasons: ["Calendar conflict", "VIP meetings"],
            vip_score: 90,
            confidence: 0.89,
            computed_at: now
        },
        messages: []
    },

    // ---------- NEEDS ATTENTION (5 items) ----------
    {
        thread_id: "th_attention_1",
        title: "Partner escalation follow-up",
        sources: ["teams" as Source],
        participants: [
            { participant_id: "p_raj", display_name: "Raj Malhotra (Partner Lead)", email: "raj@company.com", vip_score: 70 }
        ],
        last_activity_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        thread_type: "conversation",
        summary: "Partner expects response; no immediate SLA breach but tone is escalating.",
        priority_score: {
            thread_id: "th_attention_1",
            tier: "high",
            bucket: "action",
            score: 74,
            reasons: ["External dependency"],
            vip_score: 70,
            confidence: 0.87,
            computed_at: now
        },
        messages: []
    },
    {
        thread_id: "th_attention_2",
        title: "Legal Review: NDA with Acme Corp",
        sources: ["outlook" as Source],
        participants: [
            { participant_id: "p_legal", display_name: "Jane Smith (Legal)", email: "jane@company.com", vip_score: 68 }
        ],
        last_activity_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        thread_type: "conversation",
        summary: "NDA ready for signature. Need review of redlines before Friday.",
        priority_score: {
            thread_id: "th_attention_2",
            tier: "high",
            bucket: "action",
            score: 71,
            reasons: ["Legal dependency", "Deadline approaching"],
            vip_score: 68,
            confidence: 0.84,
            computed_at: now
        },
        messages: []
    },
    {
        thread_id: "th_attention_3",
        title: "Engineering All-Hands Agenda Input",
        sources: ["teams" as Source],
        participants: [
            { participant_id: "p_rachel", display_name: "Rachel Park (EM)", email: "rachel@company.com", vip_score: 65 }
        ],
        last_activity_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        thread_type: "conversation",
        summary: "Next week all-hands needs your input on Q1 roadmap section.",
        priority_score: {
            thread_id: "th_attention_3",
            tier: "high",
            bucket: "action",
            score: 68,
            reasons: ["Team dependency"],
            vip_score: 65,
            confidence: 0.81,
            computed_at: now
        },
        messages: []
    },
    {
        thread_id: "th_attention_4",
        title: "PROJ-789: Feature Spec Review for Mobile",
        sources: ["jira" as Source],
        participants: [
            { participant_id: "p_tom", display_name: "Tom Wilson (PM)", email: "tom@company.com", vip_score: 60 }
        ],
        last_activity_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        thread_type: "broadcast",
        summary: "Mobile app feature spec needs technical review before sprint planning.",
        priority_score: {
            thread_id: "th_attention_4",
            tier: "high",
            bucket: "action",
            score: 66,
            reasons: ["Sprint dependency"],
            vip_score: 60,
            confidence: 0.78,
            computed_at: now
        },
        messages: []
    },
    {
        thread_id: "th_attention_5",
        title: "Budget Approval: New Hiring Headcount",
        sources: ["outlook" as Source],
        participants: [
            { participant_id: "p_sam", display_name: "Sam Rodriguez (HR)", email: "sam@company.com", vip_score: 62 }
        ],
        last_activity_at: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
        thread_type: "conversation",
        summary: "Need approval to open 3 engineering positions for Q1.",
        priority_score: {
            thread_id: "th_attention_5",
            tier: "high",
            bucket: "action",
            score: 64,
            reasons: ["Budget decision"],
            vip_score: 62,
            confidence: 0.76,
            computed_at: now
        },
        messages: []
    },

    // ---------- DELEGATE (4 items) ----------
    {
        thread_id: "th_delegate_1",
        title: "Vendor contract clarification",
        sources: ["jira" as Source],
        participants: [
            { participant_id: "p_bob", display_name: "Bob Chen (Operations)", email: "bob@company.com", vip_score: 50 }
        ],
        last_activity_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        thread_type: "conversation",
        summary: "Ops clarification needed before Friday. Can be delegated.",
        priority_score: {
            thread_id: "th_delegate_1",
            tier: "medium",
            bucket: "delegate",
            score: 58,
            reasons: ["Ops dependency"],
            vip_score: 50,
            confidence: 0.72,
            computed_at: now
        },
        messages: []
    },
    {
        thread_id: "th_delegate_2",
        title: "Office Wifi Upgrade Proposal",
        sources: ["teams" as Source],
        participants: [
            { participant_id: "p_chris", display_name: "Chris Lee (IT)", email: "chris@company.com", vip_score: 40 }
        ],
        last_activity_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        thread_type: "conversation",
        summary: "IT proposing wifi hardware refresh. Ops decision.",
        priority_score: {
            thread_id: "th_delegate_2",
            tier: "medium",
            bucket: "delegate",
            score: 52,
            reasons: ["IT decision"],
            vip_score: 40,
            confidence: 0.68,
            computed_at: now
        },
        messages: []
    },
    {
        thread_id: "th_delegate_3",
        title: "PROJ-234: Update Developer Docs",
        sources: ["jira" as Source],
        participants: [
            { participant_id: "p_jordan", display_name: "Jordan Taylor (Dev)", email: "jordan@company.com", vip_score: 45 }
        ],
        last_activity_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        thread_type: "broadcast",
        summary: "API documentation update. Can assign to tech writer.",
        priority_score: {
            thread_id: "th_delegate_3",
            tier: "medium",
            bucket: "delegate",
            score: 48,
            reasons: ["Documentation task"],
            vip_score: 45,
            confidence: 0.64,
            computed_at: now
        },
        messages: []
    },
    {
        thread_id: "th_delegate_4",
        title: "Conference Speaking Opportunity",
        sources: ["outlook" as Source],
        participants: [
            { participant_id: "p_priya", display_name: "Priya Sharma (Marketing)", email: "priya@company.com", vip_score: 55 }
        ],
        last_activity_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        thread_type: "conversation",
        summary: "Conference organizer requesting speaker. Can delegate to team lead.",
        priority_score: {
            thread_id: "th_delegate_4",
            tier: "medium",
            bucket: "delegate",
            score: 54,
            reasons: ["Marketing decision"],
            vip_score: 55,
            confidence: 0.70,
            computed_at: now
        },
        messages: []
    },

    // ---------- TRACK (4 items) ----------
    {
        thread_id: "th_track_1",
        title: "Org update: Hiring plan finalized",
        sources: ["outlook" as Source],
        participants: [
            { participant_id: "p_hr", display_name: "HR Team", email: "hr@company.com", vip_score: 30 }
        ],
        last_activity_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        thread_type: "broadcast",
        summary: "Hiring plan shared for visibility. No action required.",
        priority_score: {
            thread_id: "th_track_1",
            tier: "low",
            bucket: "track",
            score: 32,
            reasons: ["FYI only"],
            vip_score: 30,
            confidence: 0.95,
            computed_at: now
        },
        messages: []
    },
    {
        thread_id: "th_track_2",
        title: "FYI: Q4 Sales Dashboard Published",
        sources: ["teams" as Source],
        participants: [
            { participant_id: "p_david", display_name: "David Lee (Sales Ops)", email: "david@company.com", vip_score: 35 }
        ],
        last_activity_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        thread_type: "broadcast",
        summary: "Sales metrics dashboard now live. No action needed.",
        priority_score: {
            thread_id: "th_track_2",
            tier: "low",
            bucket: "track",
            score: 28,
            reasons: ["FYI only"],
            vip_score: 35,
            confidence: 0.92,
            computed_at: now
        },
        messages: []
    },
    {
        thread_id: "th_track_3",
        title: "Newsletter: Engineering Weekly Digest",
        sources: ["outlook" as Source],
        participants: [
            { participant_id: "p_comms", display_name: "Internal Comms", email: "comms@company.com", vip_score: 25 }
        ],
        last_activity_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
        thread_type: "broadcast",
        summary: "Weekly engineering newsletter. Optional reading.",
        priority_score: {
            thread_id: "th_track_3",
            tier: "low",
            bucket: "track",
            score: 24,
            reasons: ["Newsletter"],
            vip_score: 25,
            confidence: 0.88,
            computed_at: now
        },
        messages: []
    },
    {
        thread_id: "th_track_4",
        title: "Closed: PROJ-111 Bug Fix Deployed",
        sources: ["jira" as Source],
        participants: [
            { participant_id: "jira_bot2", display_name: "Jira Bot", vip_score: 30 }
        ],
        last_activity_at: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
        thread_type: "broadcast",
        summary: "Bug fix successfully deployed. No follow-up needed.",
        priority_score: {
            thread_id: "th_track_4",
            tier: "low",
            bucket: "track",
            score: 20,
            reasons: ["Completed task"],
            vip_score: 30,
            confidence: 0.90,
            computed_at: now
        },
        messages: []
    }
];
