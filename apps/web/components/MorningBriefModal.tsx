'use client';

import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Thread } from '@repo/shared';
import { Flame, Bell, Send, Eye } from 'lucide-react';
import {
    PlutoBrief,
    FocusSection,
    FocusItemCard,
    CalendarSection,
    TodaysWrap,
    FocusItemProps
} from './pluto/PlutoComponents';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface MorningBriefModalProps {
    criticalThreads: Thread[];
    attentionThreads: Thread[];
    delegateThreads: Thread[];
    trackThreads: Thread[];
    calendarThreads: Thread[];
    isOpen: boolean;
    onClose: () => void;
    onApprove?: (threadId: string) => Promise<void>;
    onDelegate?: (threadId: string) => void;
    onSnooze?: (threadId: string) => Promise<void>;
    onReply?: (threadId: string) => void;
    onTrack?: (threadId: string) => Promise<void>;
    onOpenThread?: (threadId: string) => void;
}

export function MorningBriefModal({
    criticalThreads,
    attentionThreads,
    delegateThreads,
    trackThreads,
    calendarThreads,
    isOpen,
    onClose,
    onApprove,
    onDelegate,
    onSnooze,
    onReply,
    onTrack,
    onOpenThread
}: MorningBriefModalProps) {
    const [loadingAction, setLoadingAction] = useState<string | null>(null);

    if (criticalThreads.length === 0 && attentionThreads.length === 0) return null;

    // --- Action Handlers ---
    const handleApprove = async (threadId: string) => {
        if (onApprove) {
            setLoadingAction(`approve-${threadId}`);
            try {
                await onApprove(threadId);
            } finally {
                setLoadingAction(null);
            }
        }
    };

    const handleDelegate = (threadId: string) => {
        if (onDelegate) {
            onDelegate(threadId);
        }
    };

    const handleSnooze = async (threadId: string) => {
        if (onSnooze) {
            setLoadingAction(`snooze-${threadId}`);
            try {
                await onSnooze(threadId);
            } finally {
                setLoadingAction(null);
            }
        }
    };

    const handleReply = (threadId: string) => {
        if (onReply) {
            onReply(threadId);
        } else if (onOpenThread) {
            onOpenThread(threadId);
            onClose();
        }
    };

    const handleTrack = async (threadId: string) => {
        if (onTrack) {
            setLoadingAction(`track-${threadId}`);
            try {
                await onTrack(threadId);
            } finally {
                setLoadingAction(null);
            }
        }
    };

    const handleReviewDraft = (threadId: string) => {
        if (onOpenThread) {
            onOpenThread(threadId);
            onClose();
        }
    };

    // --- Dynamic Copy Generation ---
    const criticalCount = criticalThreads.length;

    // "One Sentence Summary"
    const generateSummary = () => {
        if (criticalCount > 0) {
            return `${criticalCount} items need your decision today. Clear these to unblock the team, then the rest can wait.`;
        }
        return "Your deck is clear of critical blockers. You can focus on deep work or strategic planning today.";
    };

    // "Today's Wrap"
    const generateWrap = () => {
        if (criticalCount > 0) {
            return `If you tackle the ${criticalCount} critical items and delegate the rest, today's critical path is clear. Remaining items can be reviewed tomorrow without risk.`;
        }
        return "You're all set. No critical blockers on your plate today.";
    };

    // --- Render Helpers ---

    const renderCriticalItem = (thread: Thread) => {
        // Mocking logic for "Why it's here"
        const reasons = [];
        if (thread.priority_score?.vip_score > 50) reasons.push("VIP sender");
        if (thread.sources?.includes('jira')) reasons.push("SLA risk");
        if (reasons.length === 0) reasons.push("Blocking progress");

        const isLoading = loadingAction?.startsWith(`approve-${thread.thread_id}`) || 
                          loadingAction?.startsWith(`snooze-${thread.thread_id}`);

        return (
            <FocusItemCard
                key={thread.thread_id}
                title={thread.title}
                summary={thread.summary}
                reasons={reasons}
                isCritical={true}
                primaryAction={{ 
                    label: loadingAction === `approve-${thread.thread_id}` ? 'Approving...' : 'Approve', 
                    variant: 'default', 
                    onClick: () => handleApprove(thread.thread_id) 
                }}
                secondaryActions={[
                    { label: 'Delegate', variant: 'outline', onClick: () => handleDelegate(thread.thread_id) },
                    { label: loadingAction === `snooze-${thread.thread_id}` ? 'Snoozing...' : 'Snooze', variant: 'ghost', onClick: () => handleSnooze(thread.thread_id) }
                ]}
            />
        );
    };

    const renderAttentionItem = (thread: Thread) => (
        <FocusItemCard
            key={thread.thread_id}
            title={thread.title}
            summary={thread.summary}
            reasons={["External dependency"]}
            primaryAction={{ label: 'Reply', variant: 'secondary', onClick: () => handleReply(thread.thread_id) }}
            secondaryActions={[
                { label: loadingAction === `track-${thread.thread_id}` ? 'Moving...' : 'Track', variant: 'ghost', onClick: () => handleTrack(thread.thread_id) }
            ]}
        />
    );

    const renderDelegateItem = (thread: Thread) => (
        <FocusItemCard
            key={thread.thread_id}
            title={thread.title}
            summary={thread.summary}
            reasons={["Progress needed"]}
            primaryAction={{ label: 'Delegate', variant: 'outline', onClick: () => handleDelegate(thread.thread_id) }}
            secondaryActions={[
                { label: 'Review draft', variant: 'ghost', onClick: () => handleReviewDraft(thread.thread_id) }
            ]}
        />
    );

    const renderTrackItem = (thread: Thread) => (
        <FocusItemCard
            key={thread.thread_id}
            title={thread.title}
            summary={thread.summary}
            reasons={[]}
        // No actions by default for Track
        />
    );

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[800px] max-h-[95vh] overflow-y-auto border-none shadow-2xl bg-white p-0 gap-0 flex flex-col">

                {/* 1. PLUTO BRIEF */}
                <PlutoBrief summaryText={generateSummary()} />

                <div className="p-8 space-y-12">

                    {/* 2. CRITICAL */}
                    <FocusSection
                        title="Critical — Needs Your Attention Now"
                        helperText="These items are blocking progress or risk escalation if delayed."
                        icon={Flame}
                        iconColorClass="text-rose-600"
                        items={criticalThreads}
                        renderItem={renderCriticalItem}
                    />

                    {/* 3. NEEDS ATTENTION */}
                    <FocusSection
                        title="Needs Attention"
                        helperText="Important items that need a response, but are not blocking progress today."
                        icon={Bell}
                        iconColorClass="text-amber-600"
                        items={attentionThreads}
                        renderItem={renderAttentionItem}
                    />

                    {/* 4. DELEGATE */}
                    <FocusSection
                        title="Delegate"
                        helperText="These items need progress, but do not require your direct involvement."
                        icon={Send}
                        iconColorClass="text-indigo-600"
                        items={delegateThreads}
                        renderItem={renderDelegateItem}
                    />

                    {/* 5. TRACK */}
                    <FocusSection
                        title="Track"
                        helperText="For awareness only. No action is expected unless circumstances change."
                        icon={Eye}
                        iconColorClass="text-slate-500"
                        items={trackThreads}
                        renderItem={renderTrackItem}
                    />

                    {/* 6. CALENDAR */}
                    <CalendarSection threads={calendarThreads} />

                </div>

                {/* 7. WRAP */}
                <div onClick={onClose}>
                    <TodaysWrap text={generateWrap()} />
                </div>

            </DialogContent>
        </Dialog>
    );
}
