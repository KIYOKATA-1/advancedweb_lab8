import "dotenv/config";

import express from "express";
import path from "node:path";

import {
  fileURLToPath,
} from "node:url";

import {
  connectDB,
  getDB,
  disconnectDB,
} from "./config/database.js";

import publicationRoutes from
  "./routes/publication.routes.js";

import {
  errorHandler,
  notFound,
} from "./middleware/error.middleware.js";

const app = express();

const PORT = Number(process.env.PORT || 3000);
const HOST = "127.0.0.1";

const __filename = fileURLToPath(
  import.meta.url
);

const __dirname = path.dirname(__filename);

const publicPath = path.join(
  __dirname,
  "../public"
);

app.disable("x-powered-by");

app.use(
  express.json({
    limit: "100kb",
  })
);

app.get("/api/health", async (req, res) => {
  try {
    await getDB().command({ ping: 1 });

    return res.status(200).json({
      status: "ok",
      server: "running",
      database: "connected",
    });
  } catch {
    return res.status(503).json({
      status: "error",
      server: "running",
      database: "disconnected",
    });
  }
});

app.use(
  "/api/publications",
  publicationRoutes
);

app.use("/api", notFound);

app.use(express.static(publicPath));

app.get("/", (req, res) => {
  res.sendFile(
    path.join(publicPath, "index.html")
  );
});

app.use(errorHandler);

let server = null;
let isShuttingDown = false;

const shutdown = async (signal) => {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  console.log(`Received ${signal}`);

  try {
    if (server?.listening) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      });
    }
  } catch {
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }

  console.log("Server stopped");
};

process.on("SIGINT", () => {
  shutdown("SIGINT").catch(() => {
    process.exitCode = 1;
  });
});

process.on("SIGTERM", () => {
  shutdown("SIGTERM").catch(() => {
    process.exitCode = 1;
  });
});

const startServer = async () => {
  try {
    if (
      !Number.isInteger(PORT) ||
      PORT < 1 ||
      PORT > 65535
    ) {
      throw new Error("Invalid PORT");
    }

    await connectDB();

    await new Promise((resolve, reject) => {
      server = app.listen(
        PORT,
        HOST,
        resolve
      );

      server.once("error", reject);
    });

    console.log(
      `Server running at http://${HOST}:${PORT}`
    );

    console.log(
      `API: http://${HOST}:${PORT}/api/publications`
    );

    console.log(
      `Health: http://${HOST}:${PORT}/api/health`
    );
  } catch (error) {
    console.error("Application startup failed:", {
      name: error.name,
      code: error.code,
    });

    if (
      error.code === 8000 ||
      error.code === 18
    ) {
      console.error(
        "Check MongoDB Atlas credentials and authentication settings."
      );
    }

    if (error.code === "EADDRINUSE") {
      console.error(
        `Port ${PORT} is already in use.`
      );
    }

    await disconnectDB();

    process.exitCode = 1;
  }
};

await startServer();