import { Thread, Message } from '@repo/shared';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useEffect, useState } from 'react';

interface ThreadDetailProps {
    thread: Thread;
}

export function ThreadDetail({ thread }: ThreadDetailProps) {
    const [messages, setMessages] = useState<Message[]>(thread.messages || []);
    const [loading, setLoading] = useState(false);

    // Fetch timeline if messages are missing
    useEffect(() => {
        async function fetchTimeline() {
            if (thread.messages && thread.messages.length > 0) {
                setMessages(thread.messages);
                return;
            }

            setLoading(true);
            try {
                const res = await fetch(`http://localhost:3001/v1/threads/${thread.thread_id}/timeline`);
                const data = await res.json();
                setMessages(data.messages);
            } catch (e) {
                console.error("Failed to fetch timeline", e);
            } finally {
                setLoading(false);
            }
        }

        fetchTimeline();
    }, [thread.thread_id, thread.messages]);

    return (
        <div className="flex flex-col h-full">
            <div className="mb-6">
                <div className="flex gap-2 items-center text-sm text-muted-foreground mb-2">
                    {thread.sources.map(s => <Badge variant="outline" key={s} className="capitalize">{s}</Badge>)}
                    <span>• {new Date(thread.last_activity_at).toLocaleString()}</span>
                </div>
                <h1 className="text-2xl font-bold text-slate-900">{thread.title}</h1>
            </div>

            <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100 mb-6">
                <h3 className="text-sm font-semibold text-blue-900 mb-1">AI Summary</h3>
                <p className="text-sm text-blue-800 leading-relaxed">{thread.summary}</p>
            </div>

            <Separator className="mb-4" />

            <h3 className="font-semibold mb-4">Timeline</h3>
            <ScrollArea className="flex-1 pr-4">
                <div className="space-y-6">
                    {loading && <div className="text-sm text-muted-foreground">Loading timeline...</div>}

                    {!loading && messages.length > 0 ? (
                        messages.map(msg => (
                            <div key={msg.message_id} className="flex gap-3">
                                <Avatar className="h-8 w-8">
                                    <AvatarFallback>{msg.from_participant_id.charAt(0).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1 space-y-1">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium">{msg.from_participant_id}</span>
                                        <span className="text-xs text-muted-foreground">{new Date(msg.sent_at).toLocaleTimeString()}</span>
                                    </div>
                                    <div className="text-sm text-slate-700 bg-slate-50 p-3 rounded-md border">
                                        {msg.text_body}
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        !loading && (
                            <div className="text-center text-slate-400 italic py-10">
                                No messages found.
                            </div>
                        )
                    )}
                </div>
            </ScrollArea>
        </div>
    );
}
