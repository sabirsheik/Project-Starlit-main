
import {
  MessageSquare,
  Settings,
  Briefcase,
  Lightbulb,
  FileText,
  Clapperboard,
  BookOpen,
  Mic,
  Presentation,
  Package,
} from "lucide-react";

export const navItems = [
  { href: "/dashboard", icon: MessageSquare, label: "My Sessions" },
  { href: "/dashboard/business-profile", icon: Briefcase, label: "Business Profile" },
  { href: "/dashboard/offer-studio", icon: Lightbulb, label: "Offer Studio" },
  { href: "/dashboard/content-studio", icon: FileText, label: "Content Studio" },
  { href: "/dashboard/leadgen-studio", icon: Clapperboard, label: "Leadgen Studio" },
  { href: "/dashboard/book-studio", icon: BookOpen, label: "Book Studio" },
  { href: "/dashboard/podcast-studio", icon: Mic, label: "Podcast Studio" },
  { href: "/dashboard/stage-sale-workplace", icon: Presentation, label: "Stage Sale Workplace" },
  { href: "/dashboard/fulfillment-studio", icon: Package, label: "Fulfillment Studio" },
  { href: "/dashboard/settings", icon: Settings, label: "Settings" },
];
