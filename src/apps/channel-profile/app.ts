import { App } from "@modelcontextprotocol/ext-apps";

const app = new App({ name: "YouTube Channel Profile", version: "1.0.0" });

app.connect();

// Store channel info for later use
let channelData: {
    id: string;
    title: string;
    description: string;
    thumbnailBase64: string;
    customUrl: string;
    subscriberCount: string;
    videoCount: string;
} | null = null;

// Format number with K/M suffix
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

// Handle the initial tool result pushed by the host
app.ontoolresult = (result) => {
    const rawText = result.content?.find((c) => c.type === "text")?.text ?? "";
    
    try {
        const data = JSON.parse(rawText);
        
        if (data.error) {
            document.getElementById("channel-title")!.textContent = "Canal no encontrado";
            return;
        }
        
        channelData = data;
        
        // Update avatar
        const avatarEl = document.getElementById("channel-avatar") as HTMLImageElement;
        if (avatarEl && data.thumbnailBase64) {
            avatarEl.src = data.thumbnailBase64;
        }
        
        // Update title
        const titleEl = document.getElementById("channel-title");
        if (titleEl) {
            titleEl.textContent = data.title || "Sin título";
        }
        
        // Update handle
        const handleEl = document.getElementById("channel-handle");
        if (handleEl && data.customUrl) {
            handleEl.textContent = data.customUrl;
        }
        
        // Update subscriber count
        const subscriberEl = document.getElementById("subscriber-count");
        if (subscriberEl) {
            subscriberEl.textContent = formatNumber(data.subscriberCount || "0");
        }
        
        // Update video count
        const videoCountEl = document.getElementById("video-count");
        if (videoCountEl) {
            videoCountEl.textContent = formatNumber(data.videoCount || "0");
        }
        
        // Update description
        const descriptionEl = document.getElementById("channel-description");
        if (descriptionEl) {
            descriptionEl.textContent = data.description || "Sin descripción disponible";
        }
        
        // Update subscribe button URL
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

// Handle last video button click
const lastVideoBtn = document.getElementById("last-video-btn") as HTMLButtonElement;
if (lastVideoBtn) {
    lastVideoBtn.addEventListener("click", async () => {
        if (!channelData) return;
        
        // Disable button and show loading
        lastVideoBtn.disabled = true;
        lastVideoBtn.innerHTML = '<span class="spinner"></span> Buscando...';
        
        const videoResultSection = document.getElementById("video-result")!;
        const videoContent = document.getElementById("video-content")!;
        
        videoResultSection.classList.add("visible");
        videoContent.innerHTML = '<div class="loading"><div class="spinner"></div><p>Buscando último vídeo...</p></div>';
        
        try {
            // Call get-latest-video tool with the channel identifier
            const result = await app.callServerTool({
                name: "get-latest-video",
                arguments: { channelIdentifier: channelData.id },
            });
            
            const rawText = result.content?.find((c) => c.type === "text")?.text ?? "";
            const videoData = JSON.parse(rawText);
            
            if (videoData.error) {
                videoContent.innerHTML = '<p style="color: #ff6b6b;">No se encontró ningún vídeo</p>';
            } else {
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
            lastVideoBtn.disabled = false;
            lastVideoBtn.innerHTML = '▶ Último vídeo';
        }
    });
}

// Intercept all link clicks and use MCP Apps openLink API
document.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    const link = target.closest("a");
    
    if (link && link.href && link.href !== "#") {
        event.preventDefault();
        app.openLink({ url: link.href }).catch((err) => {
            console.error("Failed to open link:", err);
            alert(`Abre este enlace manualmente:\n${link.href}`);
        });
    }
});
