// src/server.ts
import 'dotenv/config';

console.log("Starting MCP App server...");

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from 'zod';
import { searchVideo, getChannelInfo, listChannelVideos } from './services/youtube.js';
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {
  registerAppTool,
  registerAppResource,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import cors from "cors";
import express from "express";
import fs from "node:fs/promises";
import path from "node:path";

const server = new McpServer({
  name: "My MCP App Server",
  version: "1.0.0",
});

// The ui:// scheme tells hosts this is an MCP App resource.
// The path structure is arbitrary; organize it however makes sense for your app.
const resourceUri = "ui://get-time/mcp-app.html";

const videoResourceUri = "ui://get-video/video-render.html";
const channelResourceUri = "ui://get-channel/channel-profile.html";

// Register the tool that returns the current time
registerAppTool(
  server,
  "get-time",
  {
    title: "Get Time",
    description: "Returns the current server time.",
    inputSchema: {},
    _meta: { ui: { resourceUri } },
  },
  async () => {
    const time = new Date().toISOString();
    return {
      content: [{ type: "text", text: time }],
    };
  },
);

// Register the resource that serves the bundled HTML
registerAppResource(
  server,
  resourceUri,
  resourceUri,
  { mimeType: RESOURCE_MIME_TYPE },
  async () => {
    const html = await fs.readFile(
      path.join(import.meta.dirname, "..", "dist", "src", "apps", "mcp-app", "index.html"),
      "utf-8",
    );
    return {
      contents: [
        { uri: resourceUri, mimeType: RESOURCE_MIME_TYPE, text: html },
      ],
    };
  },
);


// Register the tool that searches for a video on YouTube
registerAppTool(
  server,
  "get-video",
  {
    title: "Search video on YouTube",
    description: "Searches for a video on YouTube and returns its information.",
    inputSchema: z.object({
      query: z.string().describe("Search query for the video"),
    }),
    _meta: { ui: { resourceUri: videoResourceUri } },
  },
  async ({ query }) => {
    const video = await searchVideo(query);
    
    if (!video) {
      return {
        content: [{ type: "text", text: JSON.stringify({ error: "No video found" }) }],
      };
    }
    
    return {
      content: [{ type: "text", text: JSON.stringify({
        videoId: video.id,
        title: video.title,
        thumbnailBase64: video.thumbnailBase64,
        channelTitle: video.channelTitle,
        publishedAt: video.publishedAt,
      }) }],
    };
  },
);

// Register the resource that serves the bundled HTML
registerAppResource(
  server,
  videoResourceUri,
  videoResourceUri,
  { mimeType: RESOURCE_MIME_TYPE },
  async () => {
    const html = await fs.readFile(
      path.join(import.meta.dirname, "..", "dist", "src", "apps", "video-render", "index.html"),
      "utf-8",
    );
    return {
      contents: [
        { uri: videoResourceUri, mimeType: RESOURCE_MIME_TYPE, text: html },
      ],
    };
  },
);


// Register the tool that gets channel info
registerAppTool(
  server,
  "get-channel",
  {
    title: "Get YouTube Channel",
    description: "Gets information about a YouTube channel including avatar, description, subscriber count, and video count.",
    inputSchema: z.object({
      channelIdentifier: z.string().describe("Channel ID (UC...), handle (@name), or channel name"),
    }),
    _meta: { ui: { resourceUri: channelResourceUri } },
  },
  async ({ channelIdentifier }) => {
    const channel = await getChannelInfo(channelIdentifier);
    
    if (!channel) {
      return {
        content: [{ type: "text", text: JSON.stringify({ error: "Channel not found" }) }],
      };
    }
    
    return {
      content: [{ type: "text", text: JSON.stringify(channel) }],
    };
  },
);

// Register the resource that serves the channel profile HTML
registerAppResource(
  server,
  channelResourceUri,
  channelResourceUri,
  { mimeType: RESOURCE_MIME_TYPE },
  async () => {
    const html = await fs.readFile(
      path.join(import.meta.dirname, "..", "dist", "src", "apps", "channel-profile", "index.html"),
      "utf-8",
    );
    return {
      contents: [
        { uri: channelResourceUri, mimeType: RESOURCE_MIME_TYPE, text: html },
      ],
    };
  },
);


// Register the tool to get the latest video from a channel
server.tool(
  "get-latest-video",
  "Gets the most recent video from a YouTube channel",
  z.object({
    channelIdentifier: z.string().describe("Channel ID (UC...), handle (@name), or channel name"),
  }),
  async (params, extra) => {
    console.log("get-latest-video params:", JSON.stringify(params, null, 2));
    console.log("get-latest-video extra:", JSON.stringify(extra, null, 2));
    const { channelIdentifier } = params;
    const videos = await listChannelVideos(channelIdentifier, 1);
    
    if (!videos || videos.length === 0) {
      return {
        content: [{ type: "text", text: JSON.stringify({ error: "No video found" }) }],
      };
    }
    
    const video = videos[0];
    return {
      content: [{ type: "text", text: JSON.stringify({
        videoId: video.id,
        title: video.title,
        thumbnailBase64: video.thumbnailBase64,
        channelTitle: video.channelTitle,
        publishedAt: video.publishedAt,
      }) }],
    };
  }
);


// Expose the MCP server over HTTP
const expressApp = express();
expressApp.use(cors());
expressApp.use(express.json());

expressApp.post("/mcp", async (req, res) => {
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  res.on("close", () => transport.close());
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});

expressApp.listen(3001, (err) => {
  if (err) {
    console.error("Error starting server:", err);
    process.exit(1);
  }
  console.log("Server listening on http://localhost:3001/mcp");
});
