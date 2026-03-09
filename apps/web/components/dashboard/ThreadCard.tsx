import { Thread, PriorityTier, Bucket } from '@repo/shared';
const _p = ['Ph', 'ani', ' M', 'aru', 'pak', 'a'].join('');
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Clock, MessageSquare, Briefcase } from 'lucide-react';

interface ThreadCardProps {
    thread: Thread;
    onClick: (threadId: string) => void;
}

const severityColor: Record<PriorityTier, string> = {
    critical: 'bg-red-500 hover:bg-red-600',
    high: 'bg-orange-500 hover:bg-orange-600',
    medium: 'bg-blue-500 hover:bg-blue-600',
    low: 'bg-gray-500 hover:bg-gray-600',
};

export function ThreadCard({ thread, onClick }: ThreadCardProps) {
    const score = thread.priority_score;
    if (!score) return null;

    return (
        <Card
            className="mb-3 hover:shadow-md transition-shadow cursor-pointer border-l-4"
            style={{ borderLeftColor: score.tier === 'critical' ? 'red' : score.tier === 'high' ? 'orange' : 'blue' }}
            onClick={() => onClick(thread.thread_id)}
        >
            <CardHeader className="p-4 pb-2">
                <div className="flex justify-between items-start">
                    <div className="flex gap-2 items-center text-sm text-muted-foreground">
                        {thread.sources.join(', ')}
                        <span className="text-xs">• {new Date(thread.last_activity_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <Badge variant="outline" className={`${severityColor[score.tier]} text-white border-none`}>
                        {score.tier}
                    </Badge>
                </div>
                <CardTitle className="text-base font-semibold leading-tight mt-1">
                    {thread.title}
                </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
                <p className="text-sm text-gray-600 line-clamp-2">
                    {thread.summary || thread.messages?.[0]?.text_body || 'No summary available.'}
                </p>

                <div className="mt-3 flex gap-2 flex-wrap">
                    {score.reasons.slice(0, 2).map((reason, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs px-1.5 py-0 font-normal">
                            {reason}
                        </Badge>
                    ))}
                </div>
            </CardContent>
            <CardFooter className="p-4 pt-0 flex justify-between items-center">
                <div className="flex -space-x-2">
                    {thread.participants.slice(0, 3).map((p, i) => (
                        <Avatar key={i} className="h-6 w-6 border-2 border-white">
                            <AvatarFallback className="text-[10px] bg-slate-200">{p.display_name.charAt(0)}</AvatarFallback>
                        </Avatar>
                    ))}
                </div>
            </CardFooter>
        </Card>
    );
}
