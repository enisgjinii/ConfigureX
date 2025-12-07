"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { FiverrIcon } from "@/components/icons"
import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper"
import Link from "next/link"
import { cn } from "@/lib/utils"

const testimonials = [
    {
        name: "dennis_si",
        role: "United Kingdom",
        content: "Enis is an absolute legend! He created a product configurator for my new business and did an exceptional job. His understanding of the trade, attention to detail, and overall execution... outstanding.",
        avatar: "DS",
        flag: "🇬🇧",
        rating: 5
    },
    {
        name: "mikemiami",
        role: "Thailand",
        content: "Amazing experience working with Enis. I'd highly recommend working with him because he is professional, works very hard to complete the task, his communication is excellent.",
        avatar: "MM",
        flag: "🇹🇭",
        rating: 5
    },
    {
        name: "casperfluffens",
        role: "Sweden",
        content: "10/10 Guy!!! He is a real magician. Solved complex technical challenges that others couldn't. Will definitely work with him again.",
        avatar: "CF",
        flag: "🇸🇪",
        rating: 5
    },
    {
        name: "tmagnum1974",
        role: "Germany",
        content: "Just great! Fast delivery and high quality work. Deep understanding of 3D web technologies.",
        avatar: "TM",
        flag: "🇩🇪",
        rating: 5
    },
    {
        name: "checko05",
        role: "Morocco",
        content: "Best work! He delivered top quality stuff. Very impressed with the results.",
        avatar: "CH",
        flag: "🇲🇦",
        rating: 5
    }
]

export function Testimonials() {
    return (
        <section className="py-32 bg-secondary/5 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl" />

            <div className="container px-4 md:px-6 mx-auto relative z-10">
                <FadeIn>
                    <div className="flex flex-col items-center justify-center text-center space-y-6 mb-20">
                        <div className="inline-flex items-center rounded-full border border-primary/20 px-4 py-1.5 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 bg-primary/10 text-primary hover:bg-primary/20 backdrop-blur-sm">
                            <FiverrIcon className="mr-2 h-4 w-4" />
                            Verified Fiverr Reviews
                        </div>
                        <h2 className="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl text-foreground max-w-2xl bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/50">
                            Trusted by clients worldwide
                        </h2>
                        <p className="max-w-[700px] text-muted-foreground md:text-xl/relaxed">
                            Consistently rated 5 stars for communication, quality, and expertise.
                        </p>
                    </div>
                </FadeIn>

                <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {testimonials.map((testimonial, index) => (
                        <FadeIn key={index}>
                            <Card className="h-full bg-card/50 backdrop-blur-md border border-primary/5 hover:border-primary/20 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1 group">
                                <CardHeader className="p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-12 w-12 border-2 border-background shadow-sm">
                                                <AvatarFallback className="bg-gradient-to-br from-primary/10 to-primary/30 text-primary font-bold">{testimonial.avatar}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-bold text-sm leading-none flex items-center gap-2">
                                                    {testimonial.name}
                                                    <span className="text-xs font-normal opacity-50">via Fiverr</span>
                                                </p>
                                                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                                                    <span className="text-lg leading-none">{testimonial.flag}</span>
                                                    {testimonial.role}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex gap-0.5">
                                            {Array.from({ length: 5 }).map((_, i) => (
                                                <svg
                                                    key={i}
                                                    className={cn("w-4 h-4", i < testimonial.rating ? "text-yellow-400 fill-yellow-400 drop-shadow-sm" : "text-muted-foreground")}
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                >
                                                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                                </svg>
                                            ))}
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-6 pt-0">
                                    <p className="text-muted-foreground leading-relaxed italic relative">
                                        <span className="absolute -top-4 -left-2 text-4xl text-primary/10 font-serif">"</span>
                                        {testimonial.content}
                                        <span className="absolute -bottom-4 -right-2 text-4xl text-primary/10 font-serif">"</span>
                                    </p>
                                </CardContent>
                            </Card>
                        </FadeIn>
                    ))}
                    {/* CTA Card */}
                    <FadeIn>
                        <Link href="https://www.fiverr.com/enisgjini" target="_blank">
                            <Card className="h-full bg-primary/5 border-dashed border-primary/30 hover:bg-primary/10 transition-colors cursor-pointer flex flex-col items-center justify-center p-8 text-center min-h-[250px] group">
                                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                                    <FiverrIcon className="w-8 h-8 text-primary" />
                                </div>
                                <h3 className="font-bold text-lg mb-2">See all 12 reviews</h3>
                                <p className="text-muted-foreground text-sm max-w-[200px]">Check out my full profile and gig ratings on Fiverr</p>
                            </Card>
                        </Link>
                    </FadeIn>
                </StaggerContainer>
            </div>
        </section>
    )
}

