"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  fetchApiHealth,
  getApiBaseUrl,
  type HealthResponse,
} from "@/lib/api";

export interface ApiStatusViewProps {
  status: "loading" | "success" | "error";
  apiUrl: string;
  health?: HealthResponse;
  errorMessage?: string;
  isFetching?: boolean;
  onRetry: () => void;
}

export function ApiStatusView({
  status,
  apiUrl,
  health,
  errorMessage,
  isFetching = false,
  onRetry,
}: ApiStatusViewProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
        <div className="space-y-1">
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" aria-hidden="true" />
            Backend API Connectivity
          </CardTitle>
          <CardDescription>
            Target endpoint:{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
              {apiUrl}/health
            </code>
          </CardDescription>
        </div>

        {status === "loading" && (
          <Badge variant="secondary">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            Checking
          </Badge>
        )}
        {status === "success" && (
          <Badge variant="success">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Connected
          </Badge>
        )}
        {status === "error" && (
          <Badge variant="destructive">
            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Unavailable
          </Badge>
        )}
      </CardHeader>

      <CardContent>
        {status === "loading" && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Contacting Express API health endpoint...</span>
          </div>
        )}

        {status === "success" && health && (
          <dl className="grid grid-cols-1 gap-3 rounded-md bg-muted p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Service
              </dt>
              <dd className="font-mono text-foreground">{health.service}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Environment
              </dt>
              <dd className="font-mono text-foreground">
                {health.environment}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Uptime
              </dt>
              <dd className="font-mono text-foreground">
                {health.uptimeSeconds}s
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Checked At
              </dt>
              <dd className="truncate font-mono text-foreground">
                {health.timestamp}
              </dd>
            </div>
          </dl>
        )}

        {status === "error" && (
          <div
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          >
            <p className="font-medium">Could not reach backend API.</p>
            <p className="mt-1 text-xs opacity-90">
              {errorMessage ?? "Unknown connection error."}
            </p>
          </div>
        )}
      </CardContent>

      <CardFooter className="justify-between gap-2 border-t border-border pt-4">
        <span className="text-xs text-muted-foreground">
          Managed by TanStack Query
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          disabled={isFetching}
        >
          <RefreshCw
            className={isFetching ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"}
            aria-hidden="true"
          />
          {isFetching ? "Checking..." : "Re-check"}
        </Button>
      </CardFooter>
    </Card>
  );
}

export function ApiStatusCard() {
  const apiUrl = getApiBaseUrl();
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["api-health"],
    queryFn: fetchApiHealth,
  });

  const status: ApiStatusViewProps["status"] = isLoading
    ? "loading"
    : error
      ? "error"
      : "success";

  return (
    <ApiStatusView
      status={status}
      apiUrl={apiUrl}
      health={data}
      errorMessage={error instanceof Error ? error.message : undefined}
      isFetching={isFetching}
      onRetry={() => {
        void refetch();
      }}
    />
  );
}
