'use client';
// \u0043\u0072\u0065\u0061\u0074\u0065\u0064 \u0026 \u0064\u0065\u0076\u0065\u006c\u006f\u0070\u0065\u0064 \u0062\u0079 \u0050\u0068\u0061\u006e\u0069 \u004d\u0061\u0072\u0075\u0070\u0061\u006b\u0061

import { useEffect, useState, useCallback } from 'react';
import { Thread, Bucket, User, Source } from '@repo/shared';
import { ThreadCard } from './ThreadCard';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { ThreadDetail } from './ThreadDetail';
import { ActionPanel } from './ActionPanel';
import { ConnectSourcesModal } from '@/components/ConnectSourcesModal';
import { DelegateModal } from '@/components/DelegateModal';
import { MorningBriefModal } from '@/components/MorningBriefModal';

const BUCKETS: { id: Bucket; label: string }[] = [
    { id: 'immediate_attend', label: 'Critical' },
    { id: 'action', label: 'Needs Attention' },
    { id: 'delegate', label: 'Delegate' },
    { id: 'track', label: 'Track' },
];

export function FocusBoard() {
    const [threads, setThreads] = useState<Thread[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedThread, setSelectedThread] = useState<Thread | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [showAll, setShowAll] = useState(false);

    // Morning Brief State
    const [showBrief, setShowBrief] = useState(true);

    // Connect Sources Modal State
    const [showSourcesModal, setShowSourcesModal] = useState(false);

    // Top 5 Constraint State
    const [expandedBuckets, setExpandedBuckets] = useState<Record<string, boolean>>({});

    const toggleBucket = (bucketId: string) => {
        setExpandedBuckets(prev => ({ ...prev, [bucketId]: !prev[bucketId] }));
    };

    const fetchThreads = useCallback(async () => {
        try {
            const res = await fetch(`http://localhost:3001/v1/focus?all=${showAll}`);
            const data = await res.json();
            setThreads(data.threads);
        } catch (e) {
            console.error("Failed to fetch threads", e);
        }
    }, [showAll]);

    const fetchUser = useCallback(async () => {
        try {
            const res = await fetch('http://localhost:3001/v1/me');
            const data = await res.json();
            setUser(data);
        } catch (e) {
            console.error("Failed to fetch user", e);
        }
    }, []);

    useEffect(() => {
        Promise.all([fetchThreads(), fetchUser()]).finally(() => setLoading(false));
    }, [fetchThreads, fetchUser]);

    const getThreadsByBucket = (bucket: Bucket) =>
        threads.filter(t => t.priority_score?.bucket === bucket);

    const [delegatingThread, setDelegatingThread] = useState<Thread | null>(null);

    const handleAction = async (action: string, payload?: any) => {
        console.log(`Action completed: ${action}`, payload);

        if (action === 'delegate' && selectedThread) {
            setDelegatingThread(selectedThread);
            return; // Don't refresh yet, wait for modal confirm
        }

        // Refresh list to show move/snooze/done
        await fetchThreads();

        // Only close sheet if we are NOT in showAll mode 
        if (!showAll && (action === 'snooze' || action === 'done')) {
            setSelectedThread(null);
        }
    };

    const handleDelegateConfirm = async (to: string, note: string) => {
        if (!delegatingThread) return;

        try {
            // Simulate API call to delegate
            const res = await fetch(`http://localhost:3001/v1/threads/${delegatingThread.thread_id}/bucket`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ bucket: 'delegate' })
            });
            // We could also log the "message sent" in a real backend
            console.log(`Delegated to ${to} with note: ${note}`);

            await fetchThreads();
            setSelectedThread(null); // Close main sheet
        } catch (e) {
            console.error("Delegation failed", e);
        }
    };

    const handleConnect = async (source: Source) => {
        try {
            await fetch('http://localhost:3001/auth/connect', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ source })
            });
            // Refresh
            await fetchUser();
            await fetchThreads();
        } catch (e) {
            console.error("Connect failed", e);
        }
    };

    // --- Morning Brief Action Handlers ---
    const handleBriefApprove = async (threadId: string) => {
        try {
            await fetch(`http://localhost:3001/v1/threads/${threadId}/mark-done`, {
                method: 'POST'
            });
            await fetchThreads();
        } catch (e) {
            console.error("Approve failed", e);
        }
    };

    const handleBriefDelegate = (threadId: string) => {
        const thread = threads.find(t => t.thread_id === threadId);
        if (thread) {
            setShowBrief(false);
            setDelegatingThread(thread);
        }
    };

    const handleBriefSnooze = async (threadId: string) => {
        try {
            await fetch(`http://localhost:3001/v1/threads/${threadId}/snooze`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ preset: '1d' })
            });
            await fetchThreads();
        } catch (e) {
            console.error("Snooze failed", e);
        }
    };

    const handleBriefTrack = async (threadId: string) => {
        try {
            await fetch(`http://localhost:3001/v1/threads/${threadId}/bucket`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ bucket: 'track' })
            });
            await fetchThreads();
        } catch (e) {
            console.error("Track failed", e);
        }
    };

    const handleBriefOpenThread = (threadId: string) => {
        const thread = threads.find(t => t.thread_id === threadId);
        if (thread) {
            setShowBrief(false);
            setSelectedThread(thread);
        }
    };

    // Show modal if sources button clicked or critical sources are disconnected
    const isMissingSources = showSourcesModal || (!!user && Array.isArray(user.connected_sources) && (!user.connected_sources.includes('teams') || !user.connected_sources.includes('whatsapp')));

    return (
        <div className="h-full flex flex-col p-6 space-y-4">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <h1 className="text-2xl font-bold tracking-tight">Pluto</h1>
                    <div className="flex items-center space-x-2 border-l pl-4 border-slate-200">
                        <button
                            onClick={() => setShowSourcesModal(true)}
                            className="text-xs flex items-center gap-1 bg-slate-900 text-white px-3 py-1.5 rounded-md hover:bg-slate-800 disabled:opacity-50 transition-colors"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" /><path d="M16 16h5v5" /></svg>
                            Sync Sources
                        </button>
                    </div>
                </div>
                <div className="text-sm text-muted-foreground">
                    {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </div>
            </div>

            {user && (
                <ConnectSourcesModal
                    open={isMissingSources}
                    connected={user.connected_sources}
                    onConnect={handleConnect}
                    onClose={() => setShowSourcesModal(false)}
                />
            )}

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 h-[calc(100vh-150px)]">
                {BUCKETS.map((bucket) => {
                    const bucketThreads = getThreadsByBucket(bucket.id);
                    const isExpanded = !!expandedBuckets[bucket.id];
                    // Audit Mode (showAll) shouldn't break the visual layout, so we still slice unless expanded
                    const visibleThreads = isExpanded ? bucketThreads : bucketThreads.slice(0, 5);
                    const hasMore = bucketThreads.length > 5;

                    return (
                        <div key={bucket.id} className="flex flex-col bg-slate-50/50 rounded-lg p-2 border border-slate-100 h-full">
                            <div className="flex items-center justify-between px-2 py-3 mb-2">
                                <h3 className="font-semibold text-sm text-slate-700 uppercase tracking-wider">{bucket.label}</h3>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-mono bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">
                                        {bucketThreads.length}
                                    </span>
                                </div>
                            </div>
                            <ScrollArea className="flex-1 px-1">
                                <div className="space-y-3 pb-4">
                                    {visibleThreads.map(thread => (
                                        <ThreadCard
                                            key={thread.thread_id}
                                            thread={thread}
                                            onClick={() => setSelectedThread(thread)}
                                        />
                                    ))}

                                    {hasMore && !isExpanded && (
                                        <button
                                            onClick={() => toggleBucket(bucket.id)}
                                            className="w-full py-2 text-xs text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded border border-dashed border-slate-300 transition-colors flex items-center justify-center gap-1"
                                        >
                                            <span>Show {bucketThreads.length - 5} more</span>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                                        </button>
                                    )}

                                    {isExpanded && hasMore && (
                                        <button
                                            onClick={() => toggleBucket(bucket.id)}
                                            className="w-full py-2 text-xs text-slate-400 hover:text-slate-600 rounded transition-colors"
                                        >
                                            Show less
                                        </button>
                                    )}

                                    {bucketThreads.length === 0 && (
                                        <div className="text-center py-10 text-slate-400 text-sm italic">
                                            Nothing to {bucket.label.toLowerCase()}
                                        </div>
                                    )}
                                </div>
                            </ScrollArea>
                        </div>
                    );
                })}
            </div>

            <Sheet open={!!selectedThread} onOpenChange={(open) => !open && setSelectedThread(null)}>
                <SheetContent className="w-[85vw] sm:max-w-[85vw] md:max-w-[75vw] lg:max-w-[60vw] flex p-0 overflow-hidden">
                    <SheetHeader className="sr-only">
                        <SheetTitle>Thread Details</SheetTitle>
                    </SheetHeader>
                    {selectedThread && (
                        <div className="flex w-full h-full divide-x">
                            <div className="flex-1 p-6 overflow-hidden flex flex-col">
                                <ThreadDetail thread={selectedThread} />
                            </div>
                            <div className="w-[300px] p-6 bg-slate-50/50 overflow-y-auto">
                                <ActionPanel thread={selectedThread} onAction={handleAction} />
                            </div>
                        </div>
                    )}
                </SheetContent>
            </Sheet>

            <DelegateModal
                open={!!delegatingThread}
                thread={delegatingThread}
                onClose={() => setDelegatingThread(null)}
                onConfirm={handleDelegateConfirm}
            />

            <MorningBriefModal
                isOpen={showBrief}
                onClose={() => setShowBrief(false)}
                criticalThreads={getThreadsByBucket('immediate_attend')}
                attentionThreads={getThreadsByBucket('action')}
                delegateThreads={getThreadsByBucket('delegate')}
                trackThreads={getThreadsByBucket('track')}
                calendarThreads={threads.filter(t => t.sources.includes('calendar') || t.thread_type === 'meeting_related')}
                onApprove={handleBriefApprove}
                onDelegate={handleBriefDelegate}
                onSnooze={handleBriefSnooze}
                onTrack={handleBriefTrack}
                onOpenThread={handleBriefOpenThread}
            />
        </div>
    );
}
