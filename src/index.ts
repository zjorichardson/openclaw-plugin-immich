import { Type } from "@sinclair/typebox";
import { ImmichClient } from "./client.js";
import type { PluginApi, PluginConfig } from "./types.js";

export interface ImmichPluginConfig {
  url: string;
  apiKey: string;
}

function getConfig(api: PluginApi): ImmichPluginConfig | null {
  const config = api.config.plugins?.entries?.immich?.config as
    | PluginConfig
    | undefined;
  if (!config?.url || !config?.apiKey) {
    return null;
  }
  return { url: config.url, apiKey: config.apiKey };
}

export default function register(api: PluginApi) {
  // immich_search - Search for photos/videos
  api.registerTool({
    name: "immich_search",
    description:
      "Search for photos and videos in Immich by text query, date range, or location. Returns matching assets with metadata.",
    parameters: Type.Object({
      query: Type.Optional(
        Type.String({ description: "Text to search for (CLIP-based semantic search)" })
      ),
      personName: Type.Optional(
        Type.String({ description: "Search for photos of a specific person by name" })
      ),
      city: Type.Optional(Type.String({ description: "Filter by city" })),
      state: Type.Optional(Type.String({ description: "Filter by state" })),
      country: Type.Optional(Type.String({ description: "Filter by country" })),
      takenAfter: Type.Optional(
        Type.String({ description: "ISO date string - only assets taken after this date" })
      ),
      takenBefore: Type.Optional(
        Type.String({ description: "ISO date string - only assets taken before this date" })
      ),
      type: Type.Optional(
        Type.Union([Type.Literal("IMAGE"), Type.Literal("VIDEO")], {
          description: "Filter by asset type",
        })
      ),
      limit: Type.Optional(
        Type.Number({ description: "Maximum results to return (default 20)", default: 20 })
      ),
    }),
    async execute(_id, params) {
      const cfg = getConfig(api);
      if (!cfg) {
        return {
          content: [{ type: "text", text: "Immich plugin not configured. Set url and apiKey in plugins.entries.immich.config" }],
        };
      }

      const client = new ImmichClient(cfg.url, cfg.apiKey);
      const results = await client.search(params);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(results, null, 2),
          },
        ],
      };
    },
  });

  // immich_albums - List or get album details
  api.registerTool({
    name: "immich_albums",
    description: "List all albums or get details of a specific album including its assets.",
    parameters: Type.Object({
      albumId: Type.Optional(
        Type.String({ description: "Get details for a specific album by ID" })
      ),
      shared: Type.Optional(
        Type.Boolean({ description: "If true, list only shared albums" })
      ),
    }),
    async execute(_id, params) {
      const cfg = getConfig(api);
      if (!cfg) {
        return {
          content: [{ type: "text", text: "Immich plugin not configured." }],
        };
      }

      const client = new ImmichClient(cfg.url, cfg.apiKey);
      const albumId = params.albumId as string | undefined;
      const shared = params.shared as boolean | undefined;

      if (albumId) {
        const album = await client.getAlbum(albumId);
        return { content: [{ type: "text", text: JSON.stringify(album, null, 2) }] };
      }

      const albums = await client.listAlbums(shared);
      return { content: [{ type: "text", text: JSON.stringify(albums, null, 2) }] };
    },
  });

  // immich_asset - Get asset details or download URL
  api.registerTool({
    name: "immich_asset",
    description: "Get details about a specific asset (photo/video) or its thumbnail/original URL.",
    parameters: Type.Object({
      assetId: Type.String({ description: "The asset ID" }),
      action: Type.Optional(
        Type.Union(
          [
            Type.Literal("info"),
            Type.Literal("thumbnail"),
            Type.Literal("original"),
          ],
          { description: "What to retrieve: info (default), thumbnail URL, or original URL" }
        )
      ),
    }),
    async execute(_id, params) {
      const cfg = getConfig(api);
      if (!cfg) {
        return {
          content: [{ type: "text", text: "Immich plugin not configured." }],
        };
      }

      const client = new ImmichClient(cfg.url, cfg.apiKey);
      const assetId = params.assetId as string;
      const action = (params.action as "info" | "thumbnail" | "original") || "info";

      if (action === "info") {
        const asset = await client.getAsset(assetId);
        return { content: [{ type: "text", text: JSON.stringify(asset, null, 2) }] };
      }

      const url = client.getAssetUrl(assetId, action);
      return { content: [{ type: "text", text: url }] };
    },
  });

  // immich_people - List recognized people
  api.registerTool({
    name: "immich_people",
    description: "List all recognized people in Immich with their photo counts.",
    parameters: Type.Object({
      withHidden: Type.Optional(
        Type.Boolean({ description: "Include hidden people (default false)" })
      ),
    }),
    async execute(_id, params) {
      const cfg = getConfig(api);
      if (!cfg) {
        return {
          content: [{ type: "text", text: "Immich plugin not configured." }],
        };
      }

      const client = new ImmichClient(cfg.url, cfg.apiKey);
      const withHidden = params.withHidden as boolean | undefined;
      const people = await client.listPeople(withHidden);
      return { content: [{ type: "text", text: JSON.stringify(people, null, 2) }] };
    },
  });

  // immich_stats - Get server statistics
  api.registerTool({
    name: "immich_stats",
    description: "Get Immich server statistics including total photos, videos, and storage usage.",
    parameters: Type.Object({}),
    async execute() {
      const cfg = getConfig(api);
      if (!cfg) {
        return {
          content: [{ type: "text", text: "Immich plugin not configured." }],
        };
      }

      const client = new ImmichClient(cfg.url, cfg.apiKey);
      const stats = await client.getStats();
      return { content: [{ type: "text", text: JSON.stringify(stats, null, 2) }] };
    },
  });

  // immich_random - Get random assets (good for "show me a random photo")
  api.registerTool({
    name: "immich_random",
    description: "Get random photos/videos from the library. Great for 'show me a random photo' requests.",
    parameters: Type.Object({
      count: Type.Optional(
        Type.Number({ description: "Number of random assets (default 1, max 100)" })
      ),
    }),
    async execute(_id, params) {
      const cfg = getConfig(api);
      if (!cfg) {
        return {
          content: [{ type: "text", text: "Immich plugin not configured." }],
        };
      }

      const client = new ImmichClient(cfg.url, cfg.apiKey);
      const count = (params.count as number | undefined) || 1;
      const assets = await client.getRandom(count) as Array<{ id: string; [key: string]: unknown }>;
      
      // Include both metadata and URLs for easy display
      const results = assets.map((asset) => ({
        ...asset,
        thumbnailUrl: client.getAssetUrl(asset.id, "thumbnail"),
        originalUrl: client.getAssetUrl(asset.id, "original"),
      }));

      return { content: [{ type: "text", text: JSON.stringify(results, null, 2) }] };
    },
  });

  api.logger.info("Immich plugin registered");
}
