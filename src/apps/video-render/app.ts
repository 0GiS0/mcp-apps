import { App } from "@modelcontextprotocol/ext-apps";

const app = new App({ name: "YouTube video", version: "1.0.0" });

// Establish communication with the host
app.connect();

// Store current video URL for click handling
let currentVideoUrl = "";

// Handle the initial tool result pushed by the host
app.ontoolresult = (result) => {
    const rawText = result.content?.find((c) => c.type === "text")?.text ?? "";
    
    try {
        const { videoId, thumbnailBase64, title } = JSON.parse(rawText);
        
        if (videoId) {
            currentVideoUrl = `https://www.youtube.com/watch?v=${videoId}`;
            
            // Update video link
            const videoLinkEl = document.getElementById("video-link") as HTMLAnchorElement;
            if (videoLinkEl) {
                videoLinkEl.href = currentVideoUrl;
            }

            // Update video ID display
            const videoIdDisplay = document.getElementById("video-id-display");
            if (videoIdDisplay) {
                videoIdDisplay.textContent = `ID: ${videoId}`;
            }
        }

        if (title) {
            // Update video title
            const videoTitleEl = document.getElementById("video-title");
            if (videoTitleEl) {
                videoTitleEl.textContent = title;
            }
        }

        if (thumbnailBase64) {
            // Update thumbnail image with base64 data
            const thumbnailEl = document.getElementById("video-thumbnail") as HTMLImageElement;
            if (thumbnailEl) {
                thumbnailEl.src = thumbnailBase64;
            }
        }
    } catch (e) {
        console.error("Error parsing video data:", e);
    }
};

// Intercept all link clicks and use MCP Apps openLink API
document.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    const link = target.closest("a");
    
    if (link && link.href) {
        event.preventDefault();
        app.openLink({ url: link.href }).catch((err) => {
            console.error("Failed to open link:", err);
            // Fallback: show URL to user
            alert(`Abre este enlace manualmente:\n${link.href}`);
        });
    }
});
