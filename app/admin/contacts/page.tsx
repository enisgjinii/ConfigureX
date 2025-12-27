"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Mail, Clock, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

// Mock data
const MOCK_MESSAGES = [
    {
        id: "1",
        from: "john.doe@example.com",
        subject: "Enterprise Inquiry",
        message: "Hi, I'm interested in the Enterprise plan for my team of 20 designers...",
        date: "2 hours ago",
        status: "unread"
    },
    {
        id: "2",
        from: "sarah@designclub.io",
        subject: "Feature Request: Export to USDZ",
        message: "Love the app! Just wondering if you plan to support Apple USDZ format soon?",
        date: "1 day ago",
        status: "read"
    },
];

export default function ContactsPage() {
    const [messages, setMessages] = useState(MOCK_MESSAGES);

    const markAsRead = (id: string, currentStatus: string) => {
        if (currentStatus === 'read') return;
        setMessages(messages.map(m => m.id === id ? { ...m, status: 'read' } : m));
    };

    return (
        <div className="p-6 lg:p-8 max-w-4xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Contact Inquiries</h1>
                <p className="text-muted-foreground mt-1">
                    Messages from the contact form
                </p>
            </div>

            <div className="grid gap-4">
                {messages.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                        No messages yet.
                    </div>
                ) : (
                    messages.map((msg) => (
                        <Card
                            key={msg.id}
                            className={`transition-all hover:shadow-md ${msg.status === 'unread' ? 'border-primary/50 bg-primary/5' : ''}`}
                            onClick={() => markAsRead(msg.id, msg.status)}
                        >
                            <CardHeader className="flex flex-row items-start justify-between pb-2">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        {msg.status === 'unread' && (
                                            <span className="h-2 w-2 rounded-full bg-primary" />
                                        )}
                                        <CardTitle className="text-base">{msg.subject}</CardTitle>
                                    </div>
                                    <CardDescription className="flex items-center gap-2 text-xs">
                                        <Mail className="h-3 w-3" />
                                        {msg.from}
                                    </CardDescription>
                                </div>
                                <div className="flex items-center text-xs text-muted-foreground whitespace-nowrap">
                                    <Clock className="h-3 w-3 mr-1" />
                                    {msg.date}
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-foreground/80 leading-relaxed">
                                    {msg.message}
                                </p>
                                <div className="flex justify-end mt-4 gap-2">
                                    <Button size="sm" variant="outline" onClick={(e) => {
                                        e.stopPropagation();
                                        window.open(`mailto:${msg.from}?subject=Re: ${msg.subject}`);
                                    }}>
                                        Reply via Email
                                    </Button>
                                    {msg.status === 'unread' && (
                                        <Button size="sm" variant="ghost" onClick={(e) => {
                                            e.stopPropagation();
                                            markAsRead(msg.id, msg.status);
                                        }}>
                                            <CheckCircle className="h-4 w-4 mr-2" />
                                            Mark Read
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
