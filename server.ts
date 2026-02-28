import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { Server } from "socket.io";
import http from "http";
import si from "systeminformation";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "NexusNodes API is running" });
  });

  // Real-time system monitoring
  io.on("connection", (socket) => {
    console.log("Client connected for monitoring");
    
    const interval = setInterval(async () => {
      try {
        const [cpu, mem, network, load] = await Promise.all([
          si.currentLoad(),
          si.mem(),
          si.networkStats(),
          si.fullLoad()
        ]);

        socket.emit("system-stats", {
          cpu: {
            current: cpu.currentLoad.toFixed(1),
            cores: cpu.cpus.map(c => c.load.toFixed(1))
          },
          memory: {
            total: (mem.total / 1024 / 1024 / 1024).toFixed(1),
            used: (mem.active / 1024 / 1024 / 1024).toFixed(1),
            percent: ((mem.active / mem.total) * 100).toFixed(1)
          },
          network: {
            rx: (network[0].rx_sec / 1024 / 1024).toFixed(2), // MB/s
            tx: (network[0].tx_sec / 1024 / 1024).toFixed(2)  // MB/s
          },
          uptime: si.time().uptime
        });
      } catch (err) {
        console.error("Error fetching system stats:", err);
      }
    }, 1000);

    socket.on("disconnect", () => {
      clearInterval(interval);
      console.log("Client disconnected");
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
