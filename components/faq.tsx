"use client"

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"
import { FadeIn } from "@/components/ui/motion-wrapper"
import { cn } from "@/lib/utils"

interface FAQItem {
    question: string
    answer: string
}

interface FAQProps {
    items: FAQItem[]
    title?: string
    description?: string
    className?: string
}

export function FAQ({
    items,
    title = "Frequently Asked Questions",
    description = "Find answers to common questions about our services and process.",
    className
}: FAQProps) {
    return (
        <section className={cn("w-full py-12", className)}>
            <div className="max-w-3xl mx-auto">
                <FadeIn>
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-bold mb-4">{title}</h2>
                        <p className="text-muted-foreground">{description}</p>
                    </div>

                    <Accordion type="single" collapsible className="w-full">
                        {items.map((item, index) => (
                            <AccordionItem key={index} value={`item-${index}`}>
                                <AccordionTrigger className="text-left font-semibold text-lg">
                                    {item.question}
                                </AccordionTrigger>
                                <AccordionContent className="text-muted-foreground text-base leading-relaxed">
                                    {item.answer}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </FadeIn>
            </div>
        </section>
    )
}
