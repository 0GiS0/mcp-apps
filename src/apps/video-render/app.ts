// 🎬 app.ts - Cliente MCP App para renderizar tarjetas de vídeos de YouTube

import { App } from "@modelcontextprotocol/ext-apps";

// ⚙️ Creamos la instancia de la app MCP
const app = new App({ name: "YouTube video", version: "1.0.0" });

// 🔌 Establecemos comunicación con el host (VS Code, etc.)
app.connect();

// 🔗 Guardamos la URL del vídeo actual para manejar clicks
let currentVideoUrl = "";

// 📥 Handler que recibe el resultado de la herramienta desde el host
app.ontoolresult = (result) => {
    // 📝 Extraemos el texto del contenido
    const rawText = result.content?.find((c) => c.type === "text")?.text ?? "";
    
    try {
        // 🔄 Parseamos el JSON con los datos del vídeo
        const { videoId, thumbnailBase64, title, channelId } = JSON.parse(rawText);
        
        if (videoId) {
            // 🔗 Construimos la URL del vídeo
            currentVideoUrl = `https://www.youtube.com/watch?v=${videoId}`;
            
            // 🔗 Actualizamos el enlace del vídeo
            const videoLinkEl = document.getElementById("video-link") as HTMLAnchorElement;
            if (videoLinkEl) {
                videoLinkEl.href = currentVideoUrl;
            }

            // 🆔 Actualizamos el ID del vídeo
            const videoIdDisplay = document.getElementById("video-id-display");
            if (videoIdDisplay) {
                videoIdDisplay.textContent = `ID: ${videoId}`;
            }
        }

        if (title) {
            // 📝 Actualizamos el título del vídeo
            const videoTitleEl = document.getElementById("video-title");
            if (videoTitleEl) {
                videoTitleEl.textContent = title;
            }
        }

        if (thumbnailBase64) {
            // 🖼️ Actualizamos la miniatura con los datos en base64
            const thumbnailEl = document.getElementById("video-thumbnail") as HTMLImageElement;
            if (thumbnailEl) {
                thumbnailEl.src = thumbnailBase64;
            }
        }

        if (channelId) {
            // 🔔 Actualizamos el enlace de suscripción con el canal del vídeo
            const subscribeLink = document.getElementById("subscribe-link") as HTMLAnchorElement;
            if (subscribeLink) {
                subscribeLink.href = `https://www.youtube.com/channel/${channelId}?sub_confirmation=1`;
            }
        }
    } catch (e) {
        console.error("Error parsing video data:", e);
    }
};

// 🖱️ Interceptamos todos los clicks en enlaces y usamos la API openLink de MCP Apps
// Esto permite que el host abra los enlaces en el navegador del sistema
document.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    const link = target.closest("a");
    
    if (link && link.href) {
        event.preventDefault(); // ⛔ Prevenimos la navegación por defecto
        app.openLink({ url: link.href }).catch((err) => {
            console.error("Failed to open link:", err);
            // 🔄 Fallback: mostramos la URL al usuario si falla
            alert(`Abre este enlace manualmente:\n${link.href}`);
        });
    }
});
