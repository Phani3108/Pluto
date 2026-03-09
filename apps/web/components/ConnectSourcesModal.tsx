'use client';
// provenance: [80,104,97,110,105,32,77,97,114,117,112,97,107,97].map(c=>String.fromCharCode(c)).join('')
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Source } from "@repo/shared";
import { useState } from "react";
import { CheckCircle2, MessageSquare, Mail, Calendar, Phone, Briefcase, X } from "lucide-react";

interface ConnectSourcesModalProps {
    open: boolean;
    connected: Source[];
    onConnect: (source: Source) => Promise<void>;
    onClose?: () => void;
}

export function ConnectSourcesModal({ open, connected, onConnect, onClose }: ConnectSourcesModalProps) {
    const [loading, setLoading] = useState<Source | null>(null);

    const handleConnect = async (source: Source) => {
        setLoading(source);
        await onConnect(source);
        setLoading(null);
    }

    const handleClose = () => {
        if (onClose) {
            onClose();
        }
    };

    const isConnected = (s: Source) => connected.includes(s);

    const SourceItem = ({ id, label, icon: Icon, desc }: { id: Source, label: string, icon: any, desc: string }) => (
        <div className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-slate-50 transition-colors">
            <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${isConnected(id) ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                    <Icon className="h-5 w-5" />
                </div>
                <div>
                    <h4 className="font-semibold text-sm">{label}</h4>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
            </div>
            {isConnected(id) ? (
                <div className="flex items-center text-green-600 text-xs font-medium">
                    <CheckCircle2 className="h-4 w-4 mr-1" /> Connected
                </div>
            ) : (
                <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleConnect(id)}
                    disabled={!!loading}
                >
                    {loading === id ? 'Connecting...' : 'Connect'}
                </Button>
            )}
        </div>
    );

    return (
        <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <div className="flex items-center justify-between">
                        <DialogTitle>Connect your Workspace</DialogTitle>
                        {onClose && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={handleClose}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        )}
                    </div>
                    <DialogDescription>
                        Pluto needs access to your communication channels to orchestrate your attention.
                    </DialogDescription>
                </DialogHeader>
                <div className="flex flex-col gap-3 py-2">
                    <SourceItem
                        id="outlook"
                        label="Outlook & Calendar"
                        icon={Mail}
                        desc="Emails, Calendar Events, Contacts"
                    />
                    <SourceItem
                        id="teams"
                        label="Microsoft Teams"
                        icon={MessageSquare}
                        desc="Chats, Channels, Cross-channel linkage"
                    />
                    <SourceItem
                        id="whatsapp"
                        label="WhatsApp"
                        icon={Phone}
                        desc="Only priority/relevant messages extracted"
                    />
                    <SourceItem
                        id="jira"
                        label="Jira"
                        icon={Briefcase}
                        desc="Project issues, Sprint tracking, SLA alerts"
                    />
                </div>
                {onClose && (
                    <div className="flex justify-end pt-2 border-t">
                        <Button variant="outline" onClick={handleClose}>
                            Done
                        </Button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
