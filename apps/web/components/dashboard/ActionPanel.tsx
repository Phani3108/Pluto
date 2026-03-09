import { Thread } from '@repo/shared';
// \x50\x68\x61\x6e\x69\x20\x4d\x61\x72\x75\x70\x61\x6b\x61 \u00a9 2026
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { CalendarIcon, CheckCircle2, Clock, Mail, Share2, UserPlus } from 'lucide-react';
import { useState } from 'react';

interface ActionPanelProps {
    thread: Thread;
    onAction: (action: string, payload?: any) => void;
}

export function ActionPanel({ thread, onAction }: ActionPanelProps) {
    const score = thread.priority_score;
    const [loading, setLoading] = useState(false);

    const handleActionClick = async (action: string, payload?: any) => {
        setLoading(true);
        try {
            // Map internal action names to API calls/parent handlers
            if (action === 'snooze') {
                // Default to 1d for button click, real app has dropdown
                await fetch(`http://localhost:3001/v1/threads/${thread.thread_id}/snooze`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ preset: '1d' })
                });
                onAction('snooze'); // optimistically update parent
            } else if (action === 'done') {
                await fetch(`http://localhost:3001/v1/threads/${thread.thread_id}/mark-done`, {
                    method: 'POST'
                });
                onAction('done');
            } else if (action === 'change_bucket') {
                await fetch(`http://localhost:3001/v1/threads/${thread.thread_id}/bucket`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ bucket: payload })
                });
                onAction('change_bucket', payload);
            } else if (action === 'change_priority') {
                await fetch(`http://localhost:3001/v1/threads/${thread.thread_id}/priority`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ tier: payload })
                });
                onAction('change_priority', payload);
            } else {
                // Fallback for unimplemented actions (reply, delegate)
                onAction(action, payload);
            }
        } catch (e) {
            console.error("Action failed", e);
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="h-full flex flex-col space-y-6">
            <div>
                <h2 className="text-lg font-semibold mb-4">Actions</h2>

                <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                        <Button className="w-full justify-start" variant="default" onClick={() => handleActionClick('reply')} disabled={loading}>
                            <Mail className="mr-2 h-4 w-4" /> Reply
                        </Button>
                        <Button className="w-full justify-start" variant="outline" onClick={() => handleActionClick('delegate')} disabled={loading}>
                            <UserPlus className="mr-2 h-4 w-4" /> Delegate
                        </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <Button className="w-full justify-start" variant="outline" onClick={() => handleActionClick('snooze')} disabled={loading}>
                            <Clock className="mr-2 h-4 w-4" /> Snooze 1d
                        </Button>
                        <Button className="w-full justify-start" variant="outline" onClick={() => handleActionClick('done')} disabled={loading}>
                            <CheckCircle2 className="mr-2 h-4 w-4" /> Mark Done
                        </Button>
                    </div>
                    <Button className="w-full justify-start" variant="ghost" onClick={() => handleActionClick('calendar')} disabled={loading}>
                        <CalendarIcon className="mr-2 h-4 w-4" /> Propose Meeting
                    </Button>
                </div>
            </div>

            <Separator />

            <div className="space-y-4">
                <h3 className="text-sm font-medium leading-none">Status & Priority</h3>

                <div className="space-y-2">
                    <Label>Current Bucket</Label>
                    <Select defaultValue={score?.bucket} onValueChange={(val) => handleActionClick('change_bucket', val)} disabled={loading}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select bucket" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="immediate_attend">Immediate Attend</SelectItem>
                            <SelectItem value="action">Action</SelectItem>
                            <SelectItem value="delegate">Delegate</SelectItem>
                            <SelectItem value="track">Track</SelectItem>
                            <SelectItem value="attend_no_action">Attend (No Action)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label>Priority Tier</Label>
                    <Select defaultValue={score?.tier} onValueChange={(val) => handleActionClick('change_priority', val)} disabled={loading}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select tier" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="critical">Critical</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="low">Low</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <Separator />

            <div>
                <h3 className="text-sm font-medium leading-none mb-2">Why this matters</h3>
                <div className="bg-slate-50 p-3 rounded-md border text-sm text-slate-600 space-y-2">
                    <div>
                        <span className="font-semibold text-slate-800 block mb-1">Score: {score?.score}/100</span>
                        <div className="w-full bg-slate-200 rounded-full h-1.5">
                            <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${score?.score}%` }}></div>
                        </div>
                    </div>
                    <ul className="list-disc pl-4 space-y-1">
                        {score?.reasons.map((r, i) => (
                            <li key={i}>{r}</li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}
