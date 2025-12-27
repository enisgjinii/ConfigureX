"use client";

import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Mail, Users, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { createAuditLog } from "@/lib/audit-log";

interface EmailModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    recipients: { id: string; email: string }[];
}

const EMAIL_TEMPLATES = [
    {
        id: "welcome",
        name: "Welcome",
        subject: "Welcome to ConfigureX!",
        body: `Hi there,

Welcome to ConfigureX! We're excited to have you on board.

Here are a few things you can do to get started:
- Explore our 3D model library
- Create your first customization
- Check out our premium features

If you have any questions, don't hesitate to reach out.

Best regards,
The ConfigureX Team`,
    },
    {
        id: "announcement",
        name: "Announcement",
        subject: "Important Update from ConfigureX",
        body: `Hi there,

We have an exciting announcement to share with you!

[Your announcement here]

Thank you for being a valued member of our community.

Best regards,
The ConfigureX Team`,
    },
    {
        id: "reminder",
        name: "Reminder",
        subject: "Don't forget to check out ConfigureX",
        body: `Hi there,

We noticed you haven't visited ConfigureX in a while. We've added some great new features we think you'll love!

[Feature highlights]

Come back and see what's new!

Best regards,
The ConfigureX Team`,
    },
    {
        id: "custom",
        name: "Custom",
        subject: "",
        body: "",
    },
];

export function EmailModal({ open, onOpenChange, recipients }: EmailModalProps) {
    const { user } = useAuth();
    const [template, setTemplate] = useState("custom");
    const [subject, setSubject] = useState("");
    const [body, setBody] = useState("");
    const [isSending, setIsSending] = useState(false);

    const handleTemplateChange = (templateId: string) => {
        setTemplate(templateId);
        const selected = EMAIL_TEMPLATES.find((t) => t.id === templateId);
        if (selected) {
            setSubject(selected.subject);
            setBody(selected.body);
        }
    };

    const handleSend = async () => {
        if (!subject || !body || recipients.length === 0 || !user) {
            toast.error("Please fill in all fields");
            return;
        }

        setIsSending(true);
        try {
            const response = await fetch("/api/admin/email", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    recipients: recipients.map((r) => r.email),
                    subject,
                    body,
                }),
            });

            if (!response.ok) {
                throw new Error("Failed to send emails");
            }

            const result = await response.json();

            await createAuditLog({
                action: "email.sent",
                actorId: user.uid,
                actorEmail: user.email || "unknown",
                details: {
                    recipientCount: recipients.length,
                    subject,
                    template,
                },
            });

            toast.success(`Emails sent to ${result.sent} recipients`);
            onOpenChange(false);
            setSubject("");
            setBody("");
            setTemplate("custom");
        } catch (error) {
            console.error("Failed to send emails:", error);
            toast.error("Failed to send emails");
        } finally {
            setIsSending(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Mail className="h-5 w-5" />
                        Send Bulk Email
                    </DialogTitle>
                    <DialogDescription>
                        Send an email to selected users
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {/* Recipients */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            Recipients
                        </label>
                        <div className="flex flex-wrap gap-1 p-2 border rounded-md bg-muted/50 max-h-20 overflow-y-auto">
                            {recipients.slice(0, 10).map((r) => (
                                <Badge key={r.id} variant="secondary" className="text-xs">
                                    {r.email}
                                </Badge>
                            ))}
                            {recipients.length > 10 && (
                                <Badge variant="outline" className="text-xs">
                                    +{recipients.length - 10} more
                                </Badge>
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {recipients.length} recipient(s) selected
                        </p>
                    </div>

                    {/* Template */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Template</label>
                        <Select value={template} onValueChange={handleTemplateChange}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a template" />
                            </SelectTrigger>
                            <SelectContent>
                                {EMAIL_TEMPLATES.map((t) => (
                                    <SelectItem key={t.id} value={t.id}>
                                        {t.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Subject */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Subject</label>
                        <Input
                            placeholder="Email subject..."
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                        />
                    </div>

                    {/* Body */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Message</label>
                        <Textarea
                            placeholder="Email body..."
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            rows={10}
                            className="resize-none"
                        />
                    </div>

                    {/* Warning */}
                    <div className="flex items-start gap-2 p-3 bg-amber-500/10 text-amber-600 rounded-lg text-sm">
                        <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                        <p>
                            This will send an email to {recipients.length} user(s). Make sure
                            the content is accurate before sending.
                        </p>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSend}
                        disabled={isSending || !subject || !body || recipients.length === 0}
                    >
                        {isSending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                        Send to {recipients.length} User(s)
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
