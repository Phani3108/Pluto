import { Thread } from '@repo/shared';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

// --- Types ---

export interface FocusAction {
    label: string;
    variant: 'default' | 'secondary' | 'outline' | 'ghost';
    onClick: () => void;
}

export interface FocusItemProps {
    title: string;
    summary: string;
    reasons: string[]; // e.g. ["VIP sender", "SLA risk"]
    primaryAction?: FocusAction;
    secondaryActions?: FocusAction[];
    isCritical?: boolean;
}

// --- Components ---

export function PlutoBrief({ summaryText }: { summaryText: string }) {
    return (
        <div className="p-8 pb-6 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center gap-3 mb-4">
                <div className="bg-slate-900 text-white w-10 h-10 flex items-center justify-center rounded-lg shadow-sm">
                    <span className="font-serif italic text-xl">P</span>
                </div>
                <div>
                    <h2 className="text-xl font-bold tracking-tight text-slate-900">Your Focus Today</h2>
                </div>
            </div>
            <div className="text-lg text-slate-700 font-medium leading-relaxed border-l-4 border-slate-900 pl-4 py-1">
                {summaryText}
            </div>
        </div>
    );
}

export function FocusItemCard({
    title,
    summary,
    reasons,
    primaryAction,
    secondaryActions,
    isCritical
}: FocusItemProps) {
    return (
        <div className={cn(
            "group relative pl-4 border-l-2 transition-colors py-1",
            isCritical ? "border-rose-500 hover:border-rose-600" : "border-transparent hover:border-slate-300"
        )}>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                    <h4 className="font-bold text-slate-900 leading-snug">{title}</h4>
                    <p className="text-slate-600 text-sm leading-relaxed max-w-2xl">{summary}</p>

                    {reasons.length > 0 && (
                        <div className={cn(
                            "flex items-center gap-2 pt-1 text-xs font-medium",
                            isCritical ? "text-rose-700" : "text-slate-500"
                        )}>
                            <span>Why:</span>
                            {reasons.map((reason, i) => (
                                <span key={i} className="flex items-center">
                                    {i > 0 && <span className="mx-1 opacity-50">·</span>}
                                    {reason}
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    {primaryAction && (
                        <Button
                            size="sm"
                            variant={primaryAction.variant as any}
                            className={cn("h-8 text-xs font-medium", isCritical && "bg-rose-600 hover:bg-rose-700 text-white")}
                            onClick={primaryAction.onClick}
                        >
                            {primaryAction.label}
                        </Button>
                    )}
                    {secondaryActions?.map((action, i) => (
                        <Button
                            key={i}
                            size="sm"
                            variant={action.variant as any}
                            className="h-8 text-xs font-medium text-slate-600 hover:text-slate-900"
                            onClick={action.onClick}
                        >
                            {action.label}
                        </Button>
                    ))}
                </div>
            </div>
        </div>
    );
}

export function FocusSection({
    title,
    helperText,
    icon: Icon,
    iconColorClass,
    items,
    renderItem
}: {
    title: string;
    helperText?: string;
    icon: any;
    iconColorClass: string;
    items: Thread[];
    renderItem: (thread: Thread) => React.ReactNode;
}) {
    if (items.length === 0) return null;

    const [isExpanded, setIsExpanded] = useState(false);
    const visibleItems = isExpanded ? items : items.slice(0, 5);
    const hasMore = items.length > 5;

    return (
        <div className="space-y-4">
            <div className={`flex items-center gap-2 ${iconColorClass} border-b border-slate-100 pb-2`}>
                <Icon className="h-5 w-5" />
                <div>
                    <h3 className="font-bold text-sm uppercase tracking-wide text-current">{title}</h3>
                    {helperText && <p className="text-xs text-slate-400 font-normal normal-case mt-0.5">{helperText}</p>}
                </div>
            </div>

            <div className="grid gap-6">
                {visibleItems.map(item => renderItem(item))}
            </div>

            {hasMore && (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="w-full text-xs text-slate-400 hover:text-slate-600 h-8"
                >
                    {isExpanded ? (
                        <span className="flex items-center gap-1">Show less <ChevronUp className="h-3 w-3" /></span>
                    ) : (
                        <span className="flex items-center gap-1">View all {items.length} items <ChevronDown className="h-3 w-3" /></span>
                    )}
                </Button>
            )}
        </div>
    );
}

export function CalendarSection({ threads }: { threads: Thread[] }) {
    if (threads.length === 0) return null;

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 text-blue-600 border-b border-slate-100 pb-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-calendar"><path d="M8 2v4" /><path d="M16 2v4" /><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M3 10h18" /></svg>
                <h3 className="font-bold text-sm uppercase tracking-wide">On Your Calendar Today</h3>
            </div>
            <div className="space-y-4">
                {threads.slice(0, 3).map(thread => (
                    <div key={thread.thread_id} className="flex gap-4 text-sm group">
                        <div className="font-bold text-slate-900 w-16 text-right whitespace-nowrap">10:00 AM</div>
                        <div className="border-l-2 border-blue-200 pl-4 py-0.5 flex-1">
                            <div className="font-semibold text-slate-800">{thread.title}</div>
                            <div className="text-xs text-blue-600 font-medium mt-1">
                                <span className="text-slate-500">Pluto note: </span>
                                This meeting exists because pricing approval is pending.
                            </div>
                            <div className="text-xs text-slate-500 font-medium mt-1 bg-blue-50 inline-block px-1.5 py-0.5 rounded">
                                Prep: Decide pricing approach.
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function TodaysWrap({ text }: { text: string }) {
    return (
        <div className="p-8 bg-slate-900 text-slate-300 text-sm flex flex-col sm:flex-row justify-between items-center gap-6">
            <div className="flex gap-4 items-start">
                <div className="bg-slate-800 p-2 rounded text-slate-400">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                </div>
                <div className="space-y-1">
                    <h4 className="font-bold text-white text-base">Today's Wrap</h4>
                    <p className="leading-relaxed text-slate-400 max-w-xl">
                        {text}
                    </p>
                </div>
            </div>
            <Button className="bg-white text-slate-900 hover:bg-slate-100 font-semibold px-6 min-w-[140px]">
                Close Brief
            </Button>
        </div>
    );
}
