"use client"

import { FadeIn } from "@/components/ui/motion-wrapper"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea" // Assuming this exists or using simple textarea
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function ContactPage() {
    return (
        <div className="min-h-screen pt-32 pb-20 px-4 bg-background">
            <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12">

                <FadeIn>
                    <h1 className="text-5xl font-bold mb-6">Get in touch</h1>
                    <p className="text-xl text-muted-foreground mb-12">
                        Have a question about our enterprise plans? Need technical support? We're here to help.
                    </p>

                    <div className="space-y-8">
                        <div>
                            <h3 className="font-bold text-lg mb-2">Office</h3>
                            <p className="text-muted-foreground">123 Innovation Dr,<br />Tech City, TC 90210</p>
                        </div>
                        <div>
                            <h3 className="font-bold text-lg mb-2">Email</h3>
                            <p className="text-muted-foreground">hello@configurex.com</p>
                        </div>
                        <div>
                            <h3 className="font-bold text-lg mb-2">Support</h3>
                            <p className="text-muted-foreground">support@configurex.com</p>
                        </div>
                    </div>
                </FadeIn>

                <FadeIn delay={0.2}>
                    <Card className="bg-secondary/5 border-primary/10">
                        <CardHeader>
                            <CardTitle>Send us a message</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">First Name</label>
                                        <Input placeholder="John" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Last Name</label>
                                        <Input placeholder="Doe" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Email</label>
                                    <Input type="email" placeholder="john@company.com" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Message</label>
                                    <textarea
                                        className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                        placeholder="How can we help?"
                                    />
                                </div>
                                <Button type="submit" className="w-full">Send Message</Button>
                            </form>
                        </CardContent>
                    </Card>
                </FadeIn>

            </div>
        </div>
    )
}
