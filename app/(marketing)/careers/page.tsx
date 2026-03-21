"use client";

import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { ArrowRight, Briefcase, Clock, Coffee, Globe, GraduationCap, Heart, Home, MapPin, Sparkles, Users, Zap } from "lucide-react";

const POSITIONS = [
  {
    title: "Senior Graphics Engineer",
    department: "Engineering",
    location: "Remote",
    type: "Full-time",
    salary: "$150K - $200K",
  },
  {
    title: "Product Designer",
    department: "Design",
    location: "New York, NY",
    type: "Full-time",
    salary: "$120K - $160K",
  },
  {
    title: "Frontend Developer (React/3D)",
    department: "Engineering",
    location: "Remote",
    type: "Contract",
    salary: "$80 - $120/hr",
  },
  {
    title: "Enterprise Sales Manager",
    department: "Sales",
    location: "London, UK",
    type: "Full-time",
    salary: "£80K - £120K + Commission",
  },
  {
    title: "Developer Advocate",
    department: "Marketing",
    location: "Remote",
    type: "Full-time",
    salary: "$100K - $140K",
  },
];

const BENEFITS = [
  { icon: Home, title: "Remote First", description: "Work from anywhere in the world" },
  { icon: Heart, title: "Health & Wellness", description: "Comprehensive health coverage" },
  { icon: GraduationCap, title: "Learning Budget", description: "$2K annual learning stipend" },
  { icon: Clock, title: "Flexible Hours", description: "Work when you're most productive" },
  { icon: Coffee, title: "Equipment Budget", description: "$3K for your home office setup" },
  { icon: Globe, title: "Unlimited PTO", description: "Take the time you need" },
];

const CULTURE_ITEMS = [
  { emoji: "🚀", text: "Ship fast, iterate faster" },
  { emoji: "💡", text: "Ideas can come from anywhere" },
  { emoji: "🤝", text: "Collaboration over competition" },
  { emoji: "📈", text: "Growth mindset always" },
  { emoji: "🎯", text: "Focus on impact, not hours" },
  { emoji: "🌍", text: "Global team, inclusive culture" },
];

export default function CareersPage() {
  return (
    <div className="min-h-screen pt-32 pb-20 px-4 bg-background relative">
      {/* Background */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 h-[600px] w-[600px] rounded-full bg-primary/10 blur-[150px] opacity-20" />
        <div className="absolute bottom-0 left-0 h-[600px] w-[600px] rounded-full bg-secondary/10 blur-[150px] opacity-20" />
      </div>

      <div className="max-w-5xl mx-auto">
        {/* Hero */}
        <FadeIn>
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/10 text-primary border-none">We&apos;re Hiring</Badge>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/60">
              Join the Revolution
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Help us build the standard for 3D on the web. We are a team of passionate 
              creators, engineers, and dreamers shaping the future of e-commerce.
            </p>
          </div>
        </FadeIn>

        {/* Culture */}
        <section className="mb-20">
          <FadeIn>
            <h2 className="text-3xl font-bold text-center mb-8">Our Culture</h2>
          </FadeIn>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {CULTURE_ITEMS.map((item, i) => (
              <FadeIn key={item.text} delay={i * 0.05}>
                <div className="p-4 rounded-xl bg-card/5 border border-primary/10 text-center hover:border-primary/30 transition-all">
                  <span className="text-3xl mb-2 block">{item.emoji}</span>
                  <span className="text-sm font-medium">{item.text}</span>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* Benefits */}
        <section className="mb-20">
          <FadeIn>
            <h2 className="text-3xl font-bold text-center mb-4">Why Join Us?</h2>
            <p className="text-muted-foreground text-center mb-12 max-w-lg mx-auto">
              We take care of our team so they can focus on building amazing things.
            </p>
          </FadeIn>
          <StaggerContainer className="grid md:grid-cols-3 gap-6">
            {BENEFITS.map((benefit) => (
              <Card key={benefit.title} className="bg-card/5 border-primary/10 hover:border-primary/20 transition-all group text-center">
                <CardHeader>
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <benefit.icon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{benefit.title}</CardTitle>
                  <CardDescription>{benefit.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </StaggerContainer>
        </section>

        {/* Open Positions */}
        <section className="mb-20">
          <FadeIn>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold">Open Positions</h2>
              <Badge variant="outline" className="text-primary border-primary/30">
                {POSITIONS.length} openings
              </Badge>
            </div>
          </FadeIn>
          
          <StaggerContainer className="space-y-4">
            {POSITIONS.map((position, i) => (
              <Card
                key={i}
                className="bg-card/5 border-primary/10 hover:border-primary/30 transition-all group cursor-pointer"
              >
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold group-hover:text-primary transition-colors mb-2">
                        {position.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-4 h-4" /> {position.department}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" /> {position.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" /> {position.type}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-medium text-primary hidden md:block">{position.salary}</span>
                      <Link href={`/careers/apply?pos=${i}`}>
                        <Button className="rounded-full group/btn">
                          Apply Now <ArrowRight className="ml-2 w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </StaggerContainer>
        </section>

        {/* Application Process */}
        <section className="mb-20">
          <FadeIn>
            <h2 className="text-3xl font-bold text-center mb-12">Our Hiring Process</h2>
          </FadeIn>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: 1, title: "Apply", description: "Submit your application with resume and portfolio" },
              { step: 2, title: "Screen", description: "Quick intro call to learn about each other" },
              { step: 3, title: "Interview", description: "Technical or design challenge based on role" },
              { step: 4, title: "Offer", description: "Welcome to the team!" },
            ].map((item, i) => (
              <FadeIn key={item.step} delay={i * 0.1}>
                <div className="text-center relative">
                  <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground font-bold text-lg flex items-center justify-center mx-auto mb-4">
                    {item.step}
                  </div>
                  {i < 3 && (
                    <div className="hidden md:block absolute top-6 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-primary/50 to-primary/10" />
                  )}
                  <h3 className="font-bold mb-1">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="p-8 md:p-12 rounded-3xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20 text-center">
          <FadeIn>
            <Sparkles className="w-10 h-10 text-primary mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-3">Don&apos;t See Your Role?</h2>
            <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
              We&apos;re always looking for exceptional talent. Send us your resume and tell us how you can contribute.
            </p>
            <Link href="/contact">
              <Button size="lg" className="rounded-full">
                Send General Application <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </FadeIn>
        </section>
      </div>
    </div>
  );
}
