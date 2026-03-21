"use client";

import { FadeIn, SlideIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart, Lightbulb, Target, Users, Zap, Globe, Award, Linkedin, Twitter, Github } from "lucide-react";

const TIMELINE = [
  { year: "2024", title: "Founded", description: "Started with a vision to democratize 3D packaging design." },
  { year: "2024", title: "First 100 Users", description: "Reached our first milestone of early adopters." },
  { year: "2025", title: "AI Studio Launch", description: "Introduced AI-powered texture generation." },
  { year: "2025", title: "10K Models Created", description: "Community created over 10,000 packaging mockups." },
  { year: "2026", title: "Enterprise Launch", description: "Launched enterprise solutions for agencies." },
];

const VALUES = [
  {
    icon: Lightbulb,
    title: "Innovation First",
    description: "We push the boundaries of what's possible in the browser, leveraging WebGL and WebGPU.",
  },
  {
    icon: Heart,
    title: "Customer Obsession",
    description: "We succeed only when our customers sell more. Your metrics are our metrics.",
  },
  {
    icon: Zap,
    title: "Speed & Quality",
    description: "Fast iterations without compromising on visual fidelity and performance.",
  },
  {
    icon: Users,
    title: "Community Driven",
    description: "Built by designers, for designers. Your feedback shapes our roadmap.",
  },
];

const TEAM = [
  {
    name: "Enis Gjini",
    role: "Founder & Lead Engineer",
    bio: "Full stack developer with a passion for 3D graphics and interactive web experiences.",
    image: "https://enis-gjini.netlify.app/assets/profile.jpg",
    linkedin: "https://linkedin.com/in/enisgjini",
    twitter: "https://twitter.com/enisgjini",
    github: "https://github.com/enisgjini",
  },
];

const STATS = [
  { value: "500+", label: "Active Users" },
  { value: "10K+", label: "Models Created" },
  { value: "50+", label: "Templates" },
  { value: "24/7", label: "Support" },
];

export default function AboutPage() {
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
          <div className="text-center mb-20">
            <Badge className="mb-4 bg-primary/10 text-primary border-none">About Us</Badge>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/60">
              We&apos;re on a mission to<br />
              <span className="text-primary">democratize 3D</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              ConfigureX was founded in 2024 with a simple belief: every e-commerce product 
              deserves to be experienced in 3D. We are building the infrastructure that powers 
              the next generation of shopping experiences.
            </p>
          </div>
        </FadeIn>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-20">
          {STATS.map((stat, i) => (
            <FadeIn key={stat.label} delay={i * 0.1}>
              <div className="p-6 rounded-2xl bg-card/5 border border-primary/10 text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            </FadeIn>
          ))}
        </div>

        {/* Values */}
        <section className="mb-20">
          <FadeIn>
            <h2 className="text-3xl font-bold text-center mb-12">Our Values</h2>
          </FadeIn>
          <StaggerContainer className="grid md:grid-cols-2 gap-6">
            {VALUES.map((value) => (
              <Card key={value.title} className="bg-card/5 border-primary/10 hover:border-primary/20 transition-all group">
                <CardHeader>
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <value.icon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{value.title}</CardTitle>
                  <CardDescription className="text-base">{value.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </StaggerContainer>
        </section>

        {/* Timeline */}
        <section className="mb-20">
          <FadeIn>
            <h2 className="text-3xl font-bold text-center mb-12">Our Journey</h2>
          </FadeIn>
          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary/50 via-primary/30 to-transparent" />
            
            <div className="space-y-8">
              {TIMELINE.map((item, i) => (
                <SlideIn key={i} direction={i % 2 === 0 ? "left" : "right"} delay={i * 0.1}>
                  <div className={`relative flex items-center gap-6 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                    <div className={`flex-1 ${i % 2 === 0 ? 'md:text-right' : 'md:text-left'} hidden md:block`}>
                      <div className="p-6 rounded-2xl bg-card/5 border border-primary/10 inline-block">
                        <Badge className="mb-2 bg-primary/10 text-primary border-none">{item.year}</Badge>
                        <h3 className="text-lg font-bold mb-1">{item.title}</h3>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                    
                    <div className="absolute left-4 md:left-1/2 w-4 h-4 rounded-full bg-primary border-4 border-background -translate-x-1/2 z-10" />
                    
                    <div className="flex-1 pl-12 md:pl-0 md:hidden">
                      <Badge className="mb-2 bg-primary/10 text-primary border-none">{item.year}</Badge>
                      <h3 className="text-lg font-bold mb-1">{item.title}</h3>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </div>
                    
                    <div className="flex-1 hidden md:block" />
                  </div>
                </SlideIn>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="mb-20">
          <FadeIn>
            <h2 className="text-3xl font-bold text-center mb-4">Meet the Team</h2>
            <p className="text-muted-foreground text-center mb-12 max-w-lg mx-auto">
              A small but mighty team dedicated to building the future of 3D on the web.
            </p>
          </FadeIn>
          
          <div className="max-w-md mx-auto">
            {TEAM.map((member) => (
              <FadeIn key={member.name}>
                <Card className="bg-card/5 border-primary/10 overflow-hidden">
                  <div className="p-8 text-center">
                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-primary/20 mx-auto mb-6 ring-4 ring-primary/10 ring-offset-4 ring-offset-background">
                      <Image
                        src={member.image}
                        alt={member.name}
                        width={128}
                        height={128}
                        className="w-full h-full object-cover"
                        priority
                      />
                    </div>
                    <h3 className="text-2xl font-bold mb-1">{member.name}</h3>
                    <Badge className="mb-4 bg-primary/10 text-primary border-none">{member.role}</Badge>
                    <p className="text-muted-foreground mb-6 max-w-sm mx-auto">{member.bio}</p>
                    <div className="flex justify-center gap-3">
                      <Link href={member.linkedin} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="icon" className="rounded-full w-10 h-10">
                          <Linkedin className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Link href={member.twitter} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="icon" className="rounded-full w-10 h-10">
                          <Twitter className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Link href={member.github} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="icon" className="rounded-full w-10 h-10">
                          <Github className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* Awards/Recognition */}
        <section className="mb-20">
          <FadeIn>
            <div className="p-8 md:p-12 rounded-3xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20 text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-6">
                <Award className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold mb-3">Recognized Excellence</h2>
              <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
                Featured on ProductHunt, recognized by industry leaders, and trusted by designers worldwide.
              </p>
              <div className="flex justify-center gap-8 text-4xl">
                <span title="Product Hunt">🏆</span>
                <span title="Awwwards">⭐</span>
                <span title="CSS Design Awards">🎨</span>
              </div>
            </div>
          </FadeIn>
        </section>

        {/* CTA */}
        <section className="text-center border-t border-primary/10 pt-12">
          <FadeIn>
            <h2 className="text-2xl font-bold mb-4">Want to join us?</h2>
            <p className="text-muted-foreground mb-6">
              We are always looking for talented engineers and designers.
            </p>
            <div className="flex justify-center gap-4">
              <Link href="/careers">
                <Button variant="outline" className="rounded-full">
                  View Open Positions
                </Button>
              </Link>
              <Link href="/contact">
                <Button className="rounded-full">
                  Get in Touch <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </div>
          </FadeIn>
        </section>
      </div>
    </div>
  );
}
