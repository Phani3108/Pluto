'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Thread } from '@repo/shared';

interface DelegateModalProps {
    thread: Thread | null;
    open: boolean;
    onClose: () => void;
    onConfirm: (to: string, note: string) => Promise<void>;
}

export function DelegateModal({ thread, open, onClose, onConfirm }: DelegateModalProps) {
    const [to, setTo] = useState('');
    const [note, setNote] = useState('');
    const [loading, setLoading] = useState(false);

    // Initial draft generation (mock side-effect)
    // In a real app, we might call an endpoint to generate this draft.
    const defaultDraft = thread
        ? `Hi, can you please handle "${thread.title}"? \n\nContext: ${thread.summary}\n\nThanks.`
        : '';

    const handleConfirm = async () => {
        setLoading(true);
        await onConfirm(to, note || defaultDraft);
        setLoading(false);
        onClose();
        setTo('');
        setNote('');
    };

    return (
        <Dialog open={open} onOpenChange={(val) => !val && onClose()}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Delegate Thread</DialogTitle>
                    <DialogDescription>
                        Assign ownership to a team member. We'll draft a message for you.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="to">Assign To (Email)</Label>
                        <input
                            id="to"
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            placeholder="colleague@company.com"
                            value={to}
                            onChange={(e) => setTo(e.target.value)}
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="note">Message Preview (Editable)</Label>
                        <Textarea
                            id="note"
                            className="h-32"
                            defaultValue={defaultDraft}
                            onChange={(e) => setNote(e.target.value)}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleConfirm} disabled={!to || loading}>
                        {loading ? 'Delegating...' : 'Confirm & Send'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
