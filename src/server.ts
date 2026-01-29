// 🚀 src/server.ts - Servidor MCP con herramientas de YouTube

// 🔐 Carga las variables de entorno desde .env (ej: YOUTUBE_API_KEY)
import 'dotenv/config';

console.log("Starting MCP App server...");

// 📦 Importaciones del SDK de MCP
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from 'zod'; // 📋 Zod para validar los parámetros de entrada
import { searchVideo, getChannelInfo, listChannelVideos } from './services/youtube.js';
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

// 🎨 Importaciones para MCP Apps (herramientas con UI)
import {
  registerAppTool,    // 🔧 Registra una herramienta que tiene interfaz visual
  registerAppResource, // 📄 Registra el HTML que se mostrará al usuario
  RESOURCE_MIME_TYPE,  // 📝 Tipo MIME especial para recursos de MCP Apps
} from "@modelcontextprotocol/ext-apps/server";

// 🌐 Importaciones para el servidor HTTP
import cors from "cors";
import express from "express";
import fs from "node:fs/promises";
import path from "node:path";

// ⚙️ Creamos la instancia del servidor MCP
const server = new McpServer({
  name: "YouTube MCP Server",
  version: "1.0.0",
});

// 🔗 URIs de los recursos UI - El esquema ui:// indica al host que es un recurso de MCP App
// La estructura del path es arbitraria, organízala como tenga sentido para tu app
const videoResourceUri = "ui://get-video/video-render.html";
const channelResourceUri = "ui://get-channel/channel-profile.html";

// ============================================================================
// 🎬 HERRAMIENTA: get-video
// Busca un vídeo en YouTube y muestra una tarjeta con su información
// ============================================================================

// 🔧 Registramos la herramienta con UI asociada
registerAppTool(
  server,
  "get-video", // 📛 Nombre único de la herramienta
  {
    title: "Search video on YouTube",
    description: "Searches for a video on YouTube and returns its information.",
    // 📋 Esquema de entrada validado con Zod
    inputSchema: z.object({
      query: z.string().describe("Search query for the video"),
    }),
    // 🎨 Metadatos que vinculan esta herramienta con su recurso UI
    _meta: { ui: { resourceUri: videoResourceUri } },
  },
  // ⚡ Handler que se ejecuta cuando se invoca la herramienta
  async ({ query }) => {
    const video = await searchVideo(query);
    
    // ❌ Si no se encuentra el vídeo, devolvemos error
    if (!video) {
      return {
        content: [{ type: "text", text: JSON.stringify({ error: "No video found" }) }],
      };
    }
    
    // ✅ Devolvemos los datos del vídeo como JSON
    // El HTML del recurso UI recibirá estos datos para renderizarlos
    return {
      content: [{ type: "text", text: JSON.stringify({
        videoId: video.id,
        title: video.title,
        thumbnailBase64: video.thumbnailBase64,
        channelId: video.channelId,
        channelTitle: video.channelTitle,
        publishedAt: video.publishedAt,
      }) }],
    };
  },
);

// 📄 Registramos el recurso que sirve el HTML compilado para get-video
registerAppResource(
  server,
  videoResourceUri, // 🔗 URI del recurso
  videoResourceUri, // 📛 Nombre del recurso
  { mimeType: RESOURCE_MIME_TYPE }, // 📝 Tipo MIME especial
  // ⚡ Handler que lee y devuelve el HTML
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


// ============================================================================
// 📺 HERRAMIENTA: get-channel
// Obtiene información de un canal de YouTube y muestra su perfil
// ============================================================================

// 🔧 Registramos la herramienta con UI asociada
registerAppTool(
  server,
  "get-channel", // 📛 Nombre único de la herramienta
  {
    title: "Get YouTube Channel",
    description: "Gets information about a YouTube channel including avatar, description, subscriber count, and video count.",
    // 📋 Acepta ID de canal (UC...), handle (@nombre), o nombre del canal
    inputSchema: z.object({
      channelIdentifier: z.string().describe("Channel ID (UC...), handle (@name), or channel name"),
    }),
    // 🎨 Vinculamos con el recurso UI del perfil de canal
    _meta: { ui: { resourceUri: channelResourceUri } },
  },
  // ⚡ Handler que obtiene la info del canal
  async ({ channelIdentifier }) => {
    const channel = await getChannelInfo(channelIdentifier);
    
    // ❌ Si no se encuentra el canal, devolvemos error
    if (!channel) {
      return {
        content: [{ type: "text", text: JSON.stringify({ error: "Channel not found" }) }],
      };
    }
    
    // ✅ Devolvemos todos los datos del canal
    return {
      content: [{ type: "text", text: JSON.stringify(channel) }],
    };
  },
);

// 📄 Registramos el recurso que sirve el HTML del perfil de canal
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


// ============================================================================
// 🆕 HERRAMIENTA: get-latest-video
// Obtiene el vídeo más reciente de un canal (sin UI, solo datos)
// ============================================================================

// 🔧 Esta herramienta NO tiene UI, usa registerTool directamente
server.registerTool(
  "get-latest-video",
  {
    title: "Get Latest Video",
    description: "Gets the most recent video from a YouTube channel",
    inputSchema: z.object({
      channelIdentifier: z.string().describe("Channel ID (UC...), handle (@name), or channel name"),
    }),
  },
  async ({ channelIdentifier }) => {
    console.log("get-latest-video params:", JSON.stringify({ channelIdentifier }, null, 2));
    // 🔍 Obtenemos solo 1 vídeo (el más reciente)
    const videos = await listChannelVideos(channelIdentifier, 1);
    
    // ❌ Si no hay vídeos, devolvemos error
    if (!videos || videos.length === 0) {
      return {
        content: [{ type: "text", text: JSON.stringify({ error: "No video found" }) }],
      };
    }
    
    // ✅ Devolvemos el vídeo más reciente
    const video = videos[0];
    return {
      content: [{ type: "text", text: JSON.stringify({
        videoId: video.id,
        title: video.title,
        thumbnailBase64: video.thumbnailBase64,
        channelId: video.channelId,
        channelTitle: video.channelTitle,
        publishedAt: video.publishedAt,
      }) }],
    };
  }
);


// ============================================================================
// 🌐 SERVIDOR HTTP
// Exponemos el servidor MCP a través de HTTP con Express
// ============================================================================

const expressApp = express();
expressApp.use(cors());       // 🔓 Habilitamos CORS para peticiones cross-origin
expressApp.use(express.json()); // 📝 Parseamos el body como JSON

// 📡 Endpoint principal de MCP - todas las peticiones van aquí
expressApp.post("/mcp", async (req, res) => {
  // 🚀 Creamos un transporte HTTP para esta petición
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined, // Sin gestión de sesiones
    enableJsonResponse: true,      // Respuestas en JSON
  });
  
  // 🧹 Limpiamos el transporte cuando se cierre la conexión
  res.on("close", () => transport.close());
  
  // 🔌 Conectamos el servidor MCP al transporte
  await server.connect(transport);
  
  // ⚡ Procesamos la petición MCP
  await transport.handleRequest(req, res, req.body);
});

// 🎯 Arrancamos el servidor en el puerto 3001
expressApp.listen(3001, (err) => {
  if (err) {
    console.error("Error starting server:", err);
    process.exit(1);
  }
  console.log("Server listening on http://localhost:3001/mcp");
});
