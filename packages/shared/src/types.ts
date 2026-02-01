
export type Source = 'outlook' | 'teams' | 'whatsapp' | 'calendar' | 'jira';
export type ThreadType = 'conversation' | 'meeting_related' | 'broadcast';
export type PriorityTier = 'critical' | 'high' | 'medium' | 'low';
export type Bucket = 'immediate_attend' | 'attend_no_action' | 'action' | 'delegate' | 'track';
export type ThreadStatus = 'new' | 'in_progress' | 'waiting' | 'blocked' | 'done';

export interface User {
    user_id: string;
    tenant_id: string;
    time_zone: string;
    preferences: {
        notification_threshold: PriorityTier;
        quiet_hours_start?: string; // HH:mm
        quiet_hours_end?: string;
    };
    connected_sources: Source[];
}

export interface Participant {
    participant_id: string;
    display_name: string;
    email?: string;
    phone_number?: string;
    org_context?: {
        title?: string;
        department?: string;
        manager_id?: string;
    };
    vip_score?: number;
    avatar_url?: string;
}

export interface Message {
    message_id: string;
    source: Source;
    external_id: string;
    thread_id: string;
    sent_at: string; // ISO date
    from_participant_id: string;
    to_participant_ids: string[];
    cc_participant_ids?: string[];
    text_body: string;
    subject?: string;
    preview?: string;
}

export interface Thread {
    thread_id: string;
    sources: Source[];
    title: string;
    participants: Participant[]; // Hydrated or just IDs? Let's use hydrated for MVP UI
    last_activity_at: string;
    thread_type: ThreadType;
    priority_score?: PriorityScore;
    state?: ThreadState;
    messages?: Message[]; // For detail view
    summary?: string; // One-line AI summary
}

export interface PriorityScore {
    thread_id: string;
    tier: PriorityTier;
    bucket: Bucket;
    score: number;
    reasons: string[];
    vip_score?: number; // Added for context
    confidence: number;
    computed_at: string;
}

export interface ThreadState {
    thread_id: string;
    status: ThreadStatus;
    last_decision_summary?: string;
    open_questions?: string[];
    last_updated_at: string;
}

export interface ActionItem {
    action_id: string;
    thread_id: string;
    title: string;
    type: 'reply' | 'task' | 'meeting' | 'delegate';
    status: 'suggested' | 'accepted' | 'done' | 'dismissed';
    owner_id?: string;
    due_at?: string;
}
