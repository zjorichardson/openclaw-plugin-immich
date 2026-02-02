# @openclaw/immich

OpenClaw plugin for interacting with [Immich](https://immich.app) - a self-hosted photo and video backup solution.

## Features

- **Search** - Semantic search (CLIP-based) and metadata filtering
- **Albums** - List and browse albums
- **People** - View recognized faces
- **Assets** - Get photo/video details and URLs
- **Random** - Get random photos (great for "show me a memory")
- **Stats** - Server statistics and storage info

## Installation

```bash
# From npm (when published)
openclaw plugins install @openclaw/immich

# From local directory (for development)
openclaw plugins install -l ./openclaw-plugin-immich
```

## Configuration

Add to your OpenClaw config:

```json5
{
  plugins: {
    entries: {
      immich: {
        enabled: true,
        config: {
          url: "https://photos.example.com",
          apiKey: "your-immich-api-key"
        }
      }
    }
  }
}
```

### Getting an API Key

1. Log into your Immich instance
2. Go to **Account Settings** → **API Keys**
3. Create a new key and copy it

## Available Tools

### `immich_search`
Search for photos and videos by text, location, date, or person.

```
"Find photos from last Christmas"
"Show me pictures of the beach"
"Find videos taken in Paris"
```

### `immich_albums`
List all albums or get details of a specific album.

### `immich_asset`
Get details about a specific photo/video or its download URL.

### `immich_people`
List all recognized people in your library.

### `immich_stats`
Get server statistics (total photos, videos, storage).

### `immich_random`
Get random photos - perfect for "show me a random memory".

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Watch mode
npm run dev
```

## License

MIT
