"use client"

import { FadeIn } from "@/components/ui/motion-wrapper"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { FAQ } from "@/components/faq"

export default function ContactPage() {
    return (
        <div className="min-h-screen pt-32 pb-20 px-4 bg-background">
            <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12">

                <FadeIn>
                    <h1 className="text-5xl font-bold mb-6">Let's build something amazing</h1>
                    <p className="text-xl text-muted-foreground mb-12">
                        I help businesses and individuals bring their ideas to life with high-quality web solutions.
                    </p>

                    <div className="space-y-8">
                        <div className="flex items-start gap-6 p-6 rounded-2xl bg-secondary/5 border border-primary/10">
                            <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-primary/20 shrink-0">
                                <img
                                    src="https://enis-gjini.netlify.app/assets/profile.jpg"
                                    alt="Enis Gjini"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div>
                                <h3 className="font-bold text-xl mb-1">Enis Gjini</h3>
                                <p className="text-muted-foreground mb-4">Full Stack Developer</p>
                                <div className="flex flex-wrap gap-3">
                                    <Link href="https://www.fiverr.com/enisgjini" target="_blank" rel="noopener noreferrer">
                                        <Button size="sm" className="bg-[#1DBF73] hover:bg-[#19a463] text-white font-bold rounded-full">
                                            Hire me on Fiverr
                                        </Button>
                                    </Link>
                                    <Link href="mailto:egjini17@gmail.com">
                                        <Button size="sm" variant="outline" className="rounded-full">
                                            Contact Email
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <h3 className="font-bold text-lg mb-2">Direct Contact</h3>
                                <a href="mailto:egjini17@gmail.com" className="text-lg text-primary hover:underline">
                                    egjini17@gmail.com
                                </a>
                            </div>

                            <div>
                                <h3 className="font-bold text-lg mb-2">Services</h3>
                                <ul className="list-disc list-inside text-muted-foreground space-y-1">
                                    <li>3D Configurator Development</li>
                                    <li>Full Stack Web Applications</li>
                                    <li>Interactive Landing Pages</li>
                                    <li>Custom E-commerce Solutions</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </FadeIn>

                <FadeIn delay={0.2}>
                    <Card className="bg-secondary/5 border-primary/10">
                        <CardHeader>
                            <CardTitle className="text-2xl">Request a Quote</CardTitle>
                            <CardDescription>
                                Tell me about your project and I'll get back to you with an estimate.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="firstName">First Name</Label>
                                        <Input id="firstName" placeholder="John" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="lastName">Last Name</Label>
                                        <Input id="lastName" placeholder="Doe" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input id="email" type="email" placeholder="john@company.com" />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Project Type</Label>
                                        <Select>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="configurator">3D Configurator</SelectItem>
                                                <SelectItem value="website">Full Website</SelectItem>
                                                <SelectItem value="ecommerce">E-commerce</SelectItem>
                                                <SelectItem value="webapp">Web Application</SelectItem>
                                                <SelectItem value="other">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Budget Range</Label>
                                        <Select>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select range" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="small">$500 - $1k</SelectItem>
                                                <SelectItem value="medium">$1k - $5k</SelectItem>
                                                <SelectItem value="large">$5k - $10k</SelectItem>
                                                <SelectItem value="enterprise">$10k+</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="details">Project Details</Label>
                                    <textarea
                                        id="details"
                                        className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                        placeholder="Describe your project requirements, goals, and any reference sites..."
                                    />
                                </div>
                                <Button type="submit" className="w-full text-base font-bold h-12">
                                    Get Quote
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </FadeIn>


            </div>

            <div className="mt-32">
                <FAQ
                    title="Common Questions"
                    description="Everything you need to know about working with me."
                    items={[
                        {
                            question: "How long does a typical project take?",
                            answer: "Timelines vary depending on complexity. A simple configurator might take 2-3 weeks, while a full-scale e-commerce solution could take 2-3 months. I'll provide a detailed timeline during our initial consultation."
                        },
                        {
                            question: "Do you offer post-launch support?",
                            answer: "Yes! I offer 30 days of free support after launch to ensure everything runs smoothly. After that, we can discuss a maintenance package if you need ongoing updates and security checks."
                        },
                        {
                            question: "Can you sign an NDA?",
                            answer: "Absolutely. I respect your intellectual property and am happy to sign a Non-Disclosure Agreement before discussing sensitive project details."
                        },
                        {
                            question: "What if I don't have a 3D model?",
                            answer: "No problem. I work with talented 3D artists who can create high-quality assets for your product. Alternatively, I can help you source stock models if applicable."
                        },
                        {
                            question: "What are your payment terms?",
                            answer: "Typically, I require a 50% deposit to start work, with the remaining 50% due upon project completion and your final approval. For larger projects, we can structure milestone-based payments."
                        }
                    ]}
                />
            </div>
        </div>
    )
}
