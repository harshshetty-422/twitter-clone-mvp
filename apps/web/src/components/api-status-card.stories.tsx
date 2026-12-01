import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ApiStatusView } from "./api-status-card";

const meta: Meta<typeof ApiStatusView> = {
  title: "System/ApiStatusView",
  component: ApiStatusView,
  tags: ["autodocs"],
  args: {
    apiUrl: "http://localhost:4000",
    onRetry: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof ApiStatusView>;

export const Loading: Story = {
  args: {
    status: "loading",
    isFetching: true,
  },
};

export const Connected: Story = {
  args: {
    status: "success",
    health: {
      status: "ok",
      service: "twitter-clone-api",
      environment: "development",
      timestamp: "2026-12-01T10:00:00.000Z",
      uptimeSeconds: 42,
    },
  },
};

export const Unavailable: Story = {
  args: {
    status: "error",
    errorMessage:
      "Unable to reach API at http://localhost:4000/health. Ensure the backend server is running.",
  },
};
