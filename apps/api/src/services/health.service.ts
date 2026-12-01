import { env } from "../config/env.js";

export interface HealthStatus {
  status: "ok";
  service: string;
  environment: string;
  timestamp: string;
  uptimeSeconds: number;
}

export function getHealthStatus(): HealthStatus {
  return {
    status: "ok",
    service: "twitter-clone-api",
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
  };
}
