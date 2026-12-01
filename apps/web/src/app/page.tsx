import { Layers, Server, ShieldCheck } from "lucide-react";
import { ApiStatusCard } from "@/components/api-status-card";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const mvpMilestones = [
  {
    title: "Frontend Foundation",
    description:
      "Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui primitives, TanStack Query, and Storybook.",
    icon: Layers,
  },
  {
    title: "Backend API Foundation",
    description:
      "Express TypeScript service with Zod validation, central error handling, and health check.",
    icon: Server,
  },
  {
    title: "Upcoming Integrations",
    description:
      "Supabase PostgreSQL, Supabase Auth, Socket.io real-time notifications, and Cloudinary media.",
    icon: ShieldCheck,
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col justify-center gap-8 px-4 py-12 sm:px-6 lg:px-8">
      <header className="space-y-4">
        <Badge variant="outline">MVP Scaffolding • In Development</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Twitter Clone MVP
        </h1>
        <p className="max-w-2xl text-base text-muted-foreground">
          A social networking application under active development. This initial
          milestone establishes the separated Next.js frontend and Express
          backend foundation before implementing authentication, profiles,
          posts, follows, feed, likes, replies, and real-time notifications.
        </p>
      </header>

      <section aria-label="Backend connectivity">
        <ApiStatusCard />
      </section>

      <section
        aria-label="Architecture overview"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        {mvpMilestones.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title}>
              <CardHeader className="pb-3">
                <Icon
                  className="mb-2 h-5 w-5 text-primary"
                  aria-hidden="true"
                />
                <CardTitle className="text-base">{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{item.description}</CardDescription>
              </CardContent>
            </Card>
          );
        })}
      </section>
    </main>
  );
}
