import net from "node:net";
if (typeof net.setDefaultAutoSelectFamily === "function") {
  net.setDefaultAutoSelectFamily(false);
}

import app from "./app.js";
import config from "./config/index.js";
import { prisma } from "./lib/prisma.js";
import "dotenv/config";

const PORT =  config.PORT
 
async function main() {
  
  try {
    await prisma.$connect();
    console.log("Connected to the database");
    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server is running on port ${PORT}`);
    });

    const shutdown = async (signal: string) => {
      console.log(`Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 10_000).unref();
    };

    process.on("SIGTERM", () => void shutdown("SIGTERM"));
    process.on("SIGINT", () => void shutdown("SIGINT"));
  } catch (error) {
    console.error("Error starting the server:", error);
    await prisma.$disconnect(); 
    process.exit(1); 
  }
 
}


main() 