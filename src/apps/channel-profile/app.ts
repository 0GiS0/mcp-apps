// 📺 app.ts - Cliente MCP App para renderizar perfiles de canales de YouTube

import { App } from "@modelcontextprotocol/ext-apps";

// ⚙️ Creamos la instancia de la app MCP
const app = new App({ name: "YouTube Channel Profile", version: "1.0.0" });

// 🔌 Establecemos comunicación con el host (VS Code, etc.)
app.connect();

// 💾 Almacenamos los datos del canal para uso posterior (ej: botón último vídeo)
let channelData: {
    id: string;
    title: string;
    description: string;
    thumbnailBase64: string;
    customUrl: string;
    subscriberCount: string;
    videoCount: string;
} | null = null;

// 🔢 Formatea números grandes con sufijos K/M (ej: 1500 → 1.5K, 2000000 → 2M)
function formatNumber(numStr: string): string {
    const num = parseInt(numStr, 10);
    if (isNaN(num)) return numStr;
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    }
    return num.toLocaleString();
}

// 📥 Handler que recibe el resultado de la herramienta desde el host
app.ontoolresult = (result) => {
    // 📝 Extraemos el texto del contenido
    const rawText = result.content?.find((c) => c.type === "text")?.text ?? "";
    
    try {
        // 🔄 Parseamos el JSON con los datos del canal
        const data = JSON.parse(rawText);
        
        // ❌ Si hay error, mostramos mensaje
        if (data.error) {
            document.getElementById("channel-title")!.textContent = "Canal no encontrado";
            return;
        }
        
        // 💾 Guardamos los datos para uso posterior
        channelData = data;
        
        // 🖼️ Actualizamos el avatar del canal
        const avatarEl = document.getElementById("channel-avatar") as HTMLImageElement;
        if (avatarEl && data.thumbnailBase64) {
            avatarEl.src = data.thumbnailBase64;
        }
        
        // 📝 Actualizamos el título del canal
        const titleEl = document.getElementById("channel-title");
        if (titleEl) {
            titleEl.textContent = data.title || "Sin título";
        }
        
        // 🏷️ Actualizamos el handle (@usuario)
        const handleEl = document.getElementById("channel-handle");
        if (handleEl && data.customUrl) {
            handleEl.textContent = data.customUrl;
        }
        
        // 👥 Actualizamos el contador de suscriptores
        const subscriberEl = document.getElementById("subscriber-count");
        if (subscriberEl) {
            subscriberEl.textContent = formatNumber(data.subscriberCount || "0");
        }
        
        // 🎬 Actualizamos el contador de vídeos
        const videoCountEl = document.getElementById("video-count");
        if (videoCountEl) {
            videoCountEl.textContent = formatNumber(data.videoCount || "0");
        }
        
        // 📄 Actualizamos la descripción del canal
        const descriptionEl = document.getElementById("channel-description");
        if (descriptionEl) {
            descriptionEl.textContent = data.description || "Sin descripción disponible";
        }
        
        // 🔔 Actualizamos la URL del botón de suscripción
        const subscribeBtn = document.getElementById("subscribe-btn") as HTMLAnchorElement;
        if (subscribeBtn && data.customUrl) {
            subscribeBtn.href = `https://www.youtube.com/${data.customUrl}?sub_confirmation=1`;
        } else if (subscribeBtn && data.id) {
            subscribeBtn.href = `https://www.youtube.com/channel/${data.id}?sub_confirmation=1`;
        }
        
    } catch (e) {
        console.error("Error parsing channel data:", e);
        document.getElementById("channel-title")!.textContent = "Error al cargar";
    }
};

// ============================================================================
// ▶️ BOTÓN: Último vídeo
// Llama a la herramienta get-latest-video para obtener el vídeo más reciente
// ============================================================================

const lastVideoBtn = document.getElementById("last-video-btn") as HTMLButtonElement;
if (lastVideoBtn) {
    lastVideoBtn.addEventListener("click", async () => {
        if (!channelData) return;
        
        // ⏳ Deshabilitamos el botón y mostramos loading
        lastVideoBtn.disabled = true;
        lastVideoBtn.innerHTML = '<span class="spinner"></span> Buscando...';
        
        const videoResultSection = document.getElementById("video-result")!;
        const videoContent = document.getElementById("video-content")!;
        
        videoResultSection.classList.add("visible");
        videoContent.innerHTML = '<div class="loading"><div class="spinner"></div><p>Buscando último vídeo...</p></div>';
        
        try {
            // 🔧 Llamamos a la herramienta get-latest-video del servidor MCP
            const result = await app.callServerTool({
                name: "get-latest-video",
                arguments: { channelIdentifier: channelData.id },
            });
            
            // 🔄 Parseamos la respuesta
            const rawText = result.content?.find((c) => c.type === "text")?.text ?? "";
            const videoData = JSON.parse(rawText);
            
            // ❌ Si hay error, mostramos mensaje
            if (videoData.error) {
                videoContent.innerHTML = '<p style="color: #ff6b6b;">No se encontró ningún vídeo</p>';
            } else {
                // ✅ Renderizamos la tarjeta del vídeo
                const videoUrl = `https://www.youtube.com/watch?v=${videoData.videoId}`;
                videoContent.innerHTML = `
                    <a href="${videoUrl}" class="video-card" target="_blank">
                        <img class="video-thumbnail" src="${videoData.thumbnailBase64}" alt="Video thumbnail" />
                        <div class="video-info">
                            <div class="video-name">${videoData.title}</div>
                            <div class="video-meta">Publicado: ${new Date(videoData.publishedAt).toLocaleDateString('es-ES')}</div>
                        </div>
                    </a>
                `;
            }
        } catch (e) {
            console.error("Error fetching video:", e);
            videoContent.innerHTML = '<p style="color: #ff6b6b;">Error al buscar el vídeo</p>';
        } finally {
            // 🔄 Restauramos el botón
            lastVideoBtn.disabled = false;
            lastVideoBtn.innerHTML = '▶ Último vídeo';
        }
    });
}

// 🖱️ Interceptamos todos los clicks en enlaces y usamos la API openLink de MCP Apps
// Esto permite que el host abra los enlaces en el navegador del sistema
document.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    const link = target.closest("a");
    
    // 📋 Obtenemos el atributo href original (no la URL absoluta)
    const hrefAttr = link?.getAttribute("href");
    
    if (link && hrefAttr && hrefAttr !== "#") {
        event.preventDefault(); // ⛔ Prevenimos la navegación por defecto
        app.openLink({ url: link.href }).catch((err) => {
            console.error("Failed to open link:", err);
            // 🔄 Fallback: mostramos la URL al usuario si falla
            alert(`Abre este enlace manualmente:\n${link.href}`);
        });
    }
});
