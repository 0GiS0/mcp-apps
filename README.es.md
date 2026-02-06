# 🚀 MCP Apps en VS Code Insiders: crea y ejecuta tu primera app

<div align="center">

[![YouTube Channel Subscribers](https://img.shields.io/youtube/channel/subscribers/UC140iBrEZbOtvxWsJ-Tb0lQ?style=for-the-badge&logo=youtube&logoColor=white&color=red)](https://www.youtube.com/c/GiselaTorres?sub_confirmation=1) [![GitHub followers](https://img.shields.io/github/followers/0GiS0?style=for-the-badge&logo=github&logoColor=white)](https://github.com/0GiS0) [![LinkedIn Follow](https://img.shields.io/badge/LinkedIn-Sígueme-blue?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/giselatorresbuitrago/) [![X Follow](https://img.shields.io/badge/X-Sígueme-black?style=for-the-badge&logo=x&logoColor=white)](https://twitter.com/0GiS0)

**[🇬🇧 Read in English](README.md)**

</div>

---

¡Hola developer 👋🏻! Este repo implementa un servidor MCP con herramientas para YouTube (get-video, get-channel, get-latest-video) y dos MC Apps (`video-render`, `channel-profile`) empaquetadas con Vite en un único HTML para mostrarlas en VS Code Insiders. Aprende a construir, servir y consumir MCP Apps ❤️

<a href="https://youtu.be/AeaMNYddZTE">
  <img src="https://img.youtube.com/vi/AeaMNYddZTE/maxresdefault.jpg" alt="🚀 MCP Apps en VS Code Insiders: crea y ejecuta tu primera app" width="100%" />
</a>

## 🚀 Características

- **get-video**: Busca un vídeo en YouTube por query y devuelve título, descripción y thumbnail (base64) con UI `video-render`
- **get-channel**: Obtiene info del canal (stats, thumbnail base64) y la muestra con UI `channel-profile`
- **get-latest-video**: Devuelve el último vídeo de un canal (usado en `channel-profile`)
- **Apps UI**:
  - `video-render`: Renderiza tarjeta del vídeo con enlaces
  - `channel-profile`: Renderiza perfil del canal y muestra el último vídeo

## 📋 Requisitos

- Node.js 18+
- npm o yarn
- Clave de YouTube Data API v3 (`YOUTUBE_API_KEY`)

## 🛠️ Instalación

```bash
# Clonar el repositorio
git clone https://github.com/0GiS0/mcp-apps.git
cd mcp-apps

# Instalar dependencias
npm install

# Configurar entorno
cp .env-sample .env
# Edita .env y define YOUTUBE_API_KEY
```

## 🏗️ Estructura del proyecto

```
src/
├── server.ts              # Servidor MCP con Express y herramientas YouTube
├── services/
│   └── youtube.ts         # Lógica de integración con YouTube Data API
└── apps/
    ├── channel-profile/   # UI perfil de canal
    │   ├── index.html
    │   ├── app.ts
    │   └── styles.css
    └── video-render/      # UI renderizador de vídeos
        ├── index.html
        ├── app.ts
        └── styles.css
```

## 🔧 Uso

### Compilar las apps

```bash
npm run build
```

### Iniciar el servidor MCP

```bash
npm run serve
```

El servidor se iniciará en `http://localhost:3001/mcp`

### Configurar en VS Code

Añade la siguiente configuración en tu archivo `.vscode/mcp.json`:

```json
{
  "servers": {
    "my-mcp-server": {
      "url": "http://localhost:3001/mcp"
    }
  }
}
```

## 📦 Dependencias principales

- `@modelcontextprotocol/sdk` - SDK del Model Context Protocol
- `@modelcontextprotocol/ext-apps` - Extensión para crear MCP Apps
- `express` - Servidor HTTP
- `cors` - Middleware CORS (runtime)
- `vite` + `vite-plugin-singlefile` - Bundling de las apps

## 🌐 Sígueme en Mis Redes Sociales

Si te ha gustado este proyecto y quieres ver más contenido como este, no olvides suscribirte a mi canal de YouTube y seguirme en mis redes sociales:

<div align="center">

[![YouTube Channel Subscribers](https://img.shields.io/youtube/channel/subscribers/UC140iBrEZbOtvxWsJ-Tb0lQ?style=for-the-badge&logo=youtube&logoColor=white&color=red)](https://www.youtube.com/c/GiselaTorres?sub_confirmation=1)
[![GitHub followers](https://img.shields.io/github/followers/0GiS0?style=for-the-badge&logo=github&logoColor=white)](https://github.com/0GiS0)
[![LinkedIn Follow](https://img.shields.io/badge/LinkedIn-Sígueme-blue?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/giselatorresbuitrago/)
[![X Follow](https://img.shields.io/badge/X-Sígueme-black?style=for-the-badge&logo=x&logoColor=white)](https://twitter.com/0GiS0)

</div>
