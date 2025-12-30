"use client";

import { FadeIn } from "@/components/ui/motion-wrapper";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { FAQ } from "@/components/faq";
import { CheckIcon } from "@/components/icons";
import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Linkedin, Github, Twitter, Mail, MapPin } from "lucide-react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";
import { useState } from "react";

const contactSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  company: z.string().optional(),
  website: z.string().optional(),
  projectType: z.string().min(1, "Project type is required"),
  budget: z.string().min(1, "Budget range is required"),
  timeline: z.string().min(1, "Timeline is required"),
  details: z.string().min(10, "Please provide more details about your project"),
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      company: "",
      website: "",
      projectType: "",
      budget: "",
      timeline: "",
      details: "",
    },
  });

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Failed to send message");
      }

      toast.success("Message sent successfully!", {
        description: "I'll get back to you as soon as possible.",
      });
      reset();
    } catch (error) {
      toast.error("Something went wrong.", {
        description: "Please try again later or email me directly.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-4 bg-background relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary/10 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-40 left-10 w-96 h-96 bg-secondary/20 rounded-full blur-[120px]" />
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px_32px]" />
      </div>

      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 relative z-10">
        <FadeIn>
          <h1 className="text-5xl font-bold mb-6 tracking-tight">
            Let&apos;s build something{" "}
            <span className="text-primary">extraordinary</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-12 leading-relaxed">
            I help businesses and individuals bring their ideas to life with
            high-quality, custom web solutions. From 3D configurators to
            full-scale e-commerce platforms.
          </p>

          <div className="space-y-8">
            <div className="flex items-start gap-6 p-6 rounded-2xl bg-secondary/5 border border-primary/10 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <Avatar className="w-20 h-20 border-2 border-primary/20 shrink-0 z-10">
                <AvatarImage
                  src="https://enis-gjini.netlify.app/assets/profile.jpg"
                  alt="Enis Gjini"
                />
                <AvatarFallback>EG</AvatarFallback>
              </Avatar>
              <div className="z-10">
                <h3 className="font-bold text-xl mb-1">Enis Gjini</h3>
                <p className="text-muted-foreground mb-4">
                  Full Stack Developer
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href="https://www.fiverr.com/enisgjini"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button
                      size="sm"
                      className="bg-[#1DBF73] hover:bg-[#19a463] text-white font-bold rounded-full gap-2"
                    >
                      <Image
                        src="/fiverr-logo.jpg"
                        alt="Fiverr"
                        width={16}
                        height={16}
                        className="rounded-full"
                      />
                      Hire me on Fiverr
                    </Button>
                  </Link>
                  <Link href="mailto:egjini17@gmail.com">
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full"
                    >
                      Contact Email
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div>
                <h3 className="font-bold text-lg mb-4">
                  What I can help you with:
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    "3D Configurator Development",
                    "Interactive Landing Pages",
                    "React / Next.js Web Apps",
                    "Custom E-commerce Solutions",
                    "UI/UX Design Implementation",
                    "Performance Optimization",
                  ].map((service) => (
                    <div
                      key={service}
                      className="flex items-center gap-2 text-muted-foreground"
                    >
                      <CheckIcon className="w-4 h-4 text-primary" />
                      <span className="text-sm">{service}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 rounded-xl bg-card border border-border">
                <div className="flex items-center gap-4 mb-3">
                  <Image
                    src="/fiverr-logo.jpg"
                    alt="Fiverr"
                    width={32}
                    height={32}
                    className="rounded-sm"
                  />
                  <div>
                    <p className="font-bold">Top Rated Service</p>
                    <p className="text-xs text-muted-foreground">
                      Verified Freelancer on Fiverr
                    </p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Check out my profile for verified reviews and past project
                  showcases.
                </p>
              </div>

              {/* Social Links */}
              <div className="flex flex-wrap gap-3 pt-4">
                <Link
                  href="https://linkedin.com/in/enisgjini"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#0077B5]/10 text-[#0077B5] hover:bg-[#0077B5]/20 transition-colors"
                >
                  <Linkedin className="w-4 h-4" />
                  <span className="text-sm font-medium">LinkedIn</span>
                </Link>
                <Link
                  href="https://github.com/enisgjini"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted hover:bg-muted/80 transition-colors"
                >
                  <Github className="w-4 h-4" />
                  <span className="text-sm font-medium">GitHub</span>
                </Link>
                <Link
                  href="https://twitter.com/enisgjini"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#1DA1F2]/10 text-[#1DA1F2] hover:bg-[#1DA1F2]/20 transition-colors"
                >
                  <Twitter className="w-4 h-4" />
                  <span className="text-sm font-medium">Twitter</span>
                </Link>
              </div>
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.2}>
          <Card className="bg-secondary/5 border-primary/10 sticky top-32">
            <CardHeader>
              <CardTitle className="text-2xl">Request a Quote</CardTitle>
              <CardDescription>
                Tell me about your project and I&apos;ll get back to you with an
                estimate within 24 hours.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      placeholder="John"
                      {...register("firstName")}
                    />
                    {errors.firstName && (
                      <p className="text-xs text-red-500">
                        {errors.firstName.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      placeholder="Doe"
                      {...register("lastName")}
                    />
                    {errors.lastName && (
                      <p className="text-xs text-red-500">
                        {errors.lastName.message}
                      </p>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@company.com"
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="text-xs text-red-500">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+1 (555) 123-4567"
                      {...register("phone")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company">Company</Label>
                    <Input
                      id="company"
                      placeholder="Your Company"
                      {...register("company")}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    type="url"
                    placeholder="https://yourwebsite.com"
                    {...register("website")}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Project Type</Label>
                    <Controller
                      name="projectType"
                      control={control}
                      render={({ field }) => (
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="configurator">
                              3D Configurator
                            </SelectItem>
                            <SelectItem value="website">
                              Full Website
                            </SelectItem>
                            <SelectItem value="ecommerce">
                              E-commerce
                            </SelectItem>
                            <SelectItem value="webapp">
                              Web Application
                            </SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {errors.projectType && (
                      <p className="text-xs text-red-500">
                        {errors.projectType.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>Budget Range</Label>
                    <Controller
                      name="budget"
                      control={control}
                      render={({ field }) => (
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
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
                      )}
                    />
                    {errors.budget && (
                      <p className="text-xs text-red-500">
                        {errors.budget.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Timeline *</Label>
                  <Controller
                    name="timeline"
                    control={control}
                    render={({ field }) => (
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="When do you need this?" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="asap">ASAP</SelectItem>
                          <SelectItem value="1month">Within 1 month</SelectItem>
                          <SelectItem value="3months">1-3 months</SelectItem>
                          <SelectItem value="6months">3-6 months</SelectItem>
                          <SelectItem value="flexible">Flexible</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.timeline && (
                    <p className="text-xs text-red-500">
                      {errors.timeline.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="details">Project Details</Label>
                  <textarea
                    id="details"
                    className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="Describe your project requirements, goals, and any reference sites..."
                    {...register("details")}
                  />
                  {errors.details && (
                    <p className="text-xs text-red-500">
                      {errors.details.message}
                    </p>
                  )}
                </div>
                <Button
                  type="submit"
                  className="w-full text-base font-bold h-12"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Sending..." : "Get Free Quote"}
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
              answer:
                "Timelines vary depending on complexity. A simple configurator might take 2-3 weeks, while a full-scale e-commerce solution could take 2-3 months. I'll provide a detailed timeline during our initial consultation.",
            },
            {
              question: "Do you offer post-launch support?",
              answer:
                "Yes! I offer 30 days of free support after launch to ensure everything runs smoothly. After that, we can discuss a maintenance package if you need ongoing updates and security checks.",
            },
            {
              question: "Can you sign an NDA?",
              answer:
                "Absolutely. I respect your intellectual property and am happy to sign a Non-Disclosure Agreement before discussing sensitive project details.",
            },
            {
              question: "What if I don't have a 3D model?",
              answer:
                "No problem. I work with talented 3D artists who can create high-quality assets for your product. Alternatively, I can help you source stock models if applicable.",
            },
            {
              question: "What are your payment terms?",
              answer:
                "Typically, I require a 50% deposit to start work, with the remaining 50% due upon project completion and your final approval. For larger projects, we can structure milestone-based payments.",
            },
          ]}
        />
      </div>
    </div>
  );
}
