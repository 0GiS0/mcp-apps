# MCP Apps

<div align="center">

[![YouTube Channel Subscribers](https://img.shields.io/youtube/channel/subscribers/UC140iBrEZbOtvxWsJ-Tb0lQ?style=for-the-badge&logo=youtube&logoColor=white&color=red)](https://www.youtube.com/c/GiselaTorres?sub_confirmation=1)
[![GitHub followers](https://img.shields.io/github/followers/0GiS0?style=for-the-badge&logo=github&logoColor=white)](https://github.com/0GiS0)
[![LinkedIn Follow](https://img.shields.io/badge/LinkedIn-Sígueme-blue?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/giselatorresbuitrago/)
[![X Follow](https://img.shields.io/badge/X-Sígueme-black?style=for-the-badge&logo=x&logoColor=white)](https://twitter.com/0GiS0)

</div>

---

¡Hola developer 👋🏻! En este repositorio encontrarás ejemplos de cómo crear MCP Apps utilizando el SDK de Model Context Protocol. Aprenderás a construir herramientas interactivas con interfaz visual que pueden ser consumidas por cualquier cliente MCP compatible.

<a href="https://youtu.be/2_MXlt-_898">
  <img src="https://img.youtube.com/vi/2_MXlt-_898/maxresdefault.jpg" alt="Cómo crear MCP Apps con VS Code" width="100%" />
</a>

## 🚀 Características

- **get-time**: Herramienta que muestra la hora actual del servidor
- **get-video**: Herramienta que muestra el último vídeo de YouTube con thumbnail y enlaces

## 📋 Requisitos

- Node.js 18+
- npm o yarn

## 🛠️ Instalación

```bash
# Clonar el repositorio
git clone https://github.com/0GiS0/mcp-apps.git
cd mcp-apps

# Instalar dependencias
npm install
```

## 🏗️ Estructura del proyecto

```
src/
├── server.ts              # Servidor MCP con Express
└── apps/
    ├── mcp-app/           # App "Get Time"
    │   ├── index.html
    │   └── app.ts
    └── video-render/      # App "Get Video"
        ├── index.html
        └── app.ts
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
- `vite` + `vite-plugin-singlefile` - Bundling de las apps

## 🌐 Sígueme en Mis Redes Sociales

Si te ha gustado este proyecto y quieres ver más contenido como este, no olvides suscribirte a mi canal de YouTube y seguirme en mis redes sociales:

<div align="center">

[![YouTube Channel Subscribers](https://img.shields.io/youtube/channel/subscribers/UC140iBrEZbOtvxWsJ-Tb0lQ?style=for-the-badge&logo=youtube&logoColor=white&color=red)](https://www.youtube.com/c/GiselaTorres?sub_confirmation=1)
[![GitHub followers](https://img.shields.io/github/followers/0GiS0?style=for-the-badge&logo=github&logoColor=white)](https://github.com/0GiS0)
[![LinkedIn Follow](https://img.shields.io/badge/LinkedIn-Sígueme-blue?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/giselatorresbuitrago/)
[![X Follow](https://img.shields.io/badge/X-Sígueme-black?style=for-the-badge&logo=x&logoColor=white)](https://twitter.com/0GiS0)

</div>
