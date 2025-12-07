"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { motion } from "framer-motion"

const testimonials = [
    {
        name: "Alex Rivera",
        role: "Prop Shop Manager",
        company: "Cinematic Props Co.",
        content: "ConfigureX revolutionized how we pitch to directors. Being able to show a 3D model that they can tweak on their phone in real-time has doubled our approval rate.",
    },
    {
        name: "Sarah Chen",
        role: "E-commerce Director",
        company: "Luxe Furniture",
        content: "The implementation was ridiculously easy. We went from static images to full 3D interaction in less than a week. Sales increased by 22% in the first month.",
    },
    {
        name: "Marcus Thorne",
        role: "Lead Designer",
        company: "AutoMod Kits",
        content: "Finally, a configurator that handles complex dependencies without breaking. The material fidelity is top-notch, rendering carbon fiber perfectly.",
    },
]

export function Testimonials() {
    return (
        <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
                <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    viewport={{ once: true }}
                >
                    <Card className="h-full bg-card/30 border-primary/10 backdrop-blur-md hover:bg-card/50 transition-colors">
                        <CardHeader className="pb-4">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                                    {t.name[0]}
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm">{t.name}</h4>
                                    <p className="text-xs text-muted-foreground">{t.role} at {t.company}</p>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground leading-relaxed">"{t.content}"</p>
                        </CardContent>
                    </Card>
                </motion.div>
            ))}
        </div>
    )
}
