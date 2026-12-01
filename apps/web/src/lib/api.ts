export interface HealthResponse {
  status: "ok";
  service: string;
  environment: string;
  timestamp: string;
  uptimeSeconds: number;
}

export class ApiRequestError extends Error {
  public readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

export function getApiBaseUrl(): string {
  const configuredUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  const baseUrl =
    configuredUrl && configuredUrl.length > 0
      ? configuredUrl
      : "http://localhost:4000";

  return baseUrl.replace(/\/+$/, "");
}

export async function fetchApiHealth(): Promise<HealthResponse> {
  const url = `${getApiBaseUrl()}/health`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });
  } catch {
    throw new ApiRequestError(
      `Unable to reach API at ${url}. Ensure the backend server is running.`
    );
  }

  if (!response.ok) {
    throw new ApiRequestError(
      `API health check failed with HTTP ${response.status}.`,
      response.status
    );
  }

  const data: unknown = await response.json();
  if (
    typeof data !== "object" ||
    data === null ||
    !("status" in data) ||
    (data as { status: unknown }).status !== "ok"
  ) {
    throw new ApiRequestError("API returned an unexpected health payload.");
  }

  return data as HealthResponse;
}
