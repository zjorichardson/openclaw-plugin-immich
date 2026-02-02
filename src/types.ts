/**
 * Type definitions for OpenClaw plugin API
 * These are simplified types - the full API is more extensive
 */

import type { TObject } from "@sinclair/typebox";

export interface PluginConfig {
  url?: string;
  apiKey?: string;
}

export interface ToolResult {
  content: Array<{ type: "text"; text: string } | { type: "image"; data: string; mimeType: string }>;
  isError?: boolean;
}

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: TObject;
  execute: (id: string, params: Record<string, unknown>) => Promise<ToolResult>;
}

export interface PluginApi {
  config: {
    plugins?: {
      entries?: {
        [key: string]: {
          enabled?: boolean;
          config?: PluginConfig;
        };
      };
    };
  };
  logger: {
    info: (msg: string) => void;
    warn: (msg: string) => void;
    error: (msg: string) => void;
    debug: (msg: string) => void;
  };
  registerTool: (tool: ToolDefinition, options?: { optional?: boolean }) => void;
}
