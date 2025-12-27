"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Users,
    UserPlus,
    Copy,
    Check,
    Link2,
    X,
    Crown,
    Eye,
    Edit3,
    MessageSquare,
    Send,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSubscription } from "@/lib/subscription";
import { FeatureLock, PremiumBadge } from "@/components/ui/feature-lock";

interface TeamMember {
    id: string;
    name: string;
    email: string;
    role: "owner" | "editor" | "viewer";
    avatar: string;
    online: boolean;
}

const MOCK_TEAM: TeamMember[] = [
    { id: "1", name: "You", email: "you@company.com", role: "owner", avatar: "Y", online: true },
    { id: "2", name: "Sarah Designer", email: "sarah@company.com", role: "editor", avatar: "S", online: true },
    { id: "3", name: "Mike Marketing", email: "mike@company.com", role: "viewer", avatar: "M", online: false },
];

interface CollaborationPanelProps {
    onClose?: () => void;
}

export function CollaborationPanel({ onClose }: CollaborationPanelProps) {
    const { tier, canAccessFeature } = useSubscription();
    const [team] = useState<TeamMember[]>(MOCK_TEAM);
    const [inviteEmail, setInviteEmail] = useState("");
    const [linkCopied, setLinkCopied] = useState(false);

    const shareLink = "https://configurex.io/share/abc123xyz";

    const handleCopyLink = () => {
        navigator.clipboard.writeText(shareLink);
        setLinkCopied(true);
        setTimeout(() => setLinkCopied(false), 2000);
    };

    const roleIcons = {
        owner: Crown,
        editor: Edit3,
        viewer: Eye,
    };

    return (
        <div className="w-80 bg-background/95 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[500px]">
            {/* Header */}
            <div className="p-3 border-b border-border flex items-center justify-between bg-gradient-to-r from-green-500/5 to-transparent">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                        <Users className="w-4 h-4 text-green-500" />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold flex items-center gap-2">
                            Collaboration
                            <PremiumBadge tier="business" size="xs" />
                        </h3>
                        <p className="text-[10px] text-muted-foreground">
                            Share with your team
                        </p>
                    </div>
                </div>
                {onClose && (
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
                        <X className="w-4 h-4" />
                    </Button>
                )}
            </div>

            <FeatureLock featureId="collaboration">
                {/* Share Link */}
                <div className="p-3 border-b border-border/50">
                    <span className="text-xs font-medium text-muted-foreground mb-2 block">
                        Share Link
                    </span>
                    <div className="flex gap-2">
                        <div className="flex-1 flex items-center gap-2 px-2 py-1.5 bg-muted/50 rounded-lg text-xs truncate">
                            <Link2 className="w-3 h-3 text-muted-foreground shrink-0" />
                            <span className="truncate text-muted-foreground">{shareLink}</span>
                        </div>
                        <Button
                            size="sm"
                            variant="outline"
                            className="h-8 gap-1"
                            onClick={handleCopyLink}
                        >
                            {linkCopied ? (
                                <>
                                    <Check className="w-3 h-3 text-green-500" />
                                    Copied
                                </>
                            ) : (
                                <>
                                    <Copy className="w-3 h-3" />
                                    Copy
                                </>
                            )}
                        </Button>
                    </div>
                </div>

                {/* Invite */}
                <div className="p-3 border-b border-border/50">
                    <span className="text-xs font-medium text-muted-foreground mb-2 block">
                        Invite Team Member
                    </span>
                    <div className="flex gap-2">
                        <Input
                            placeholder="email@company.com"
                            value={inviteEmail}
                            onChange={(e) => setInviteEmail(e.target.value)}
                            className="h-8 text-xs"
                        />
                        <Button size="sm" className="h-8 gap-1">
                            <UserPlus className="w-3 h-3" />
                            Invite
                        </Button>
                    </div>
                </div>

                {/* Team Members */}
                <div className="flex-1 overflow-y-auto p-3">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-muted-foreground">
                            Team ({team.length})
                        </span>
                        <span className="text-[10px] text-green-500">
                            {team.filter((m) => m.online).length} online
                        </span>
                    </div>
                    <div className="space-y-2">
                        {team.map((member) => {
                            const RoleIcon = roleIcons[member.role];
                            return (
                                <div
                                    key={member.id}
                                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted/50 transition-colors"
                                >
                                    <div className="relative">
                                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
                                            {member.avatar}
                                        </div>
                                        <div
                                            className={cn(
                                                "absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-background",
                                                member.online ? "bg-green-500" : "bg-gray-400"
                                            )}
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-xs font-medium truncate">{member.name}</div>
                                        <div className="text-[10px] text-muted-foreground truncate">
                                            {member.email}
                                        </div>
                                    </div>
                                    <div
                                        className={cn(
                                            "flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-medium",
                                            member.role === "owner" && "bg-amber-500/10 text-amber-500",
                                            member.role === "editor" && "bg-blue-500/10 text-blue-500",
                                            member.role === "viewer" && "bg-gray-500/10 text-gray-500"
                                        )}
                                    >
                                        <RoleIcon className="w-2.5 h-2.5" />
                                        {member.role}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Comments Shortcut */}
                <div className="p-2 border-t border-border bg-muted/20">
                    <Button size="sm" variant="outline" className="w-full h-8 text-xs gap-1">
                        <MessageSquare className="w-3 h-3" />
                        View Comments (3)
                    </Button>
                </div>
            </FeatureLock>
        </div>
    );
}
