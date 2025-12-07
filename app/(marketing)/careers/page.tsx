"use client"

import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

const positions = [
    {
        title: "Senior Graphics Engineer",
        department: "Engineering",
        location: "Remote",
        type: "Full-time"
    },
    {
        title: "Product Designer",
        department: "Design",
        location: "New York, NY",
        type: "Full-time"
    },
    {
        title: "Frontend Developer (React/3D)",
        department: "Engineering",
        location: "Remote",
        type: "Contract"
    },
    {
        title: "Enterprise Sales Manager",
        department: "Sales",
        location: "London, UK",
        type: "Full-time"
    }
]

export default function CareersPage() {
    return (
        <div className="min-h-screen pt-32 pb-20 px-4 bg-background">
            <div className="max-w-5xl mx-auto">
                <FadeIn>
                    <div className="text-center mb-20">
                        <Badge className="mb-4 bg-primary/10 text-primary hover:bg-primary/20 transition-colors">We're Hiring</Badge>
                        <h1 className="text-5xl font-bold mb-6">Join the Revolution</h1>
                        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                            Help us build the standard for 3D on the web. We are a team of passionate creators, engineers, and dreamers.
                        </p>
                    </div>
                </FadeIn>

                <StaggerContainer className="space-y-4">
                    {positions.map((p, i) => (
                        <div key={i} className="flex flex-col md:flex-row items-center justify-between p-6 bg-card/10 border border-primary/10 rounded-xl hover:border-primary/30 transition-all cursor-default group">
                            <div className="mb-4 md:mb-0 text-center md:text-left">
                                <h3 className="text-xl font-bold group-hover:text-primary transition-colors">{p.title}</h3>
                                <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2 justify-center md:justify-start">
                                    <span>{p.department}</span>
                                    <span>•</span>
                                    <span>{p.location}</span>
                                    <span>•</span>
                                    <span>{p.type}</span>
                                </div>
                            </div>
                            <Link href={`/careers/apply?pos=${i}`}>
                                <Button variant="outline" className="opacity-0 group-hover:opacity-100 transition-opacity">Apply Now</Button>
                            </Link>
                        </div>
                    ))}
                </StaggerContainer>

            </div>
        </div>
    )
}
