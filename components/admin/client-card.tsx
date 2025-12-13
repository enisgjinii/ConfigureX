"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  UsersIcon,
  EyeIcon,
  TrashIcon,
  SettingsIcon,
  CodeIcon,
} from "@/components/icons";
import { MoreVertical } from "lucide-react";

interface ClientCardProps {
  id: string;
  name: string;
  email: string;
  plan: "basic" | "pro" | "business";
  modelsCount: number;
  onView?: () => void;
  onEdit?: () => void;
  onEmbed?: () => void;
  onDelete?: () => void;
}

const planColors = {
  basic: "bg-secondary text-secondary-foreground",
  pro: "bg-primary/20 text-primary",
  business: "bg-chart-4/20 text-chart-4",
};

export function ClientCard({
  id,
  name,
  email,
  plan,
  modelsCount,
  onView,
  onEdit,
  onEmbed,
  onDelete,
}: ClientCardProps) {
  return (
    <Card className="bg-card border-border hover:border-primary/50 transition-colors">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
            <UsersIcon className="w-6 h-6 text-primary" />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onView}>
                <EyeIcon className="w-4 h-4 mr-2" />
                View
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onEdit}>
                <SettingsIcon className="w-4 h-4 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onEmbed}>
                <CodeIcon className="w-4 h-4 mr-2" />
                Get Embed Code
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDelete} className="text-destructive">
                <TrashIcon className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <CardTitle className="text-base mt-3">{name}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-3">{email}</p>
        <div className="flex items-center justify-between">
          <Badge className={planColors[plan]}>
            {plan.charAt(0).toUpperCase() + plan.slice(1)}
          </Badge>
          <span className="text-sm text-muted-foreground">
            {modelsCount} models
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
