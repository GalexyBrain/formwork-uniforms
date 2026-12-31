import { defineConfig, loadEnv } from "@medusajs/framework/utils";

loadEnv(process.env.NODE_ENV || "development", process.cwd());

function storefrontCors(origins: string) {
  return process.env.MEDUSA_LOCAL_HTTP_PREVIEW === "true"
    ? [origins, "http://localhost:8000"].filter(Boolean).join(",")
    : origins
}

module.exports = defineConfig({
  admin: {
    vite: () => {
      let hmrServer;
      if (process.env.HMR_BIND_HOST) {
        const { createServer } = require("http");
        hmrServer = createServer();
        const hmrPort = parseInt(process.env.HMR_PORT || "9001");
        hmrServer.listen(hmrPort, process.env.HMR_BIND_HOST);
      }

      let allowedHosts;
      if (process.env.__MEDUSA_ADDITIONAL_ALLOWED_HOSTS) {
        allowedHosts = [process.env.__MEDUSA_ADDITIONAL_ALLOWED_HOSTS];
      }

      return {
        server: {
          allowedHosts,
          hmr: {
            server: hmrServer,
          },
        },
      };
    },
  },
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    ...(process.env.MEDUSA_LOCAL_HTTP_PREVIEW === "true" && {
      cookieOptions: { secure: false, sameSite: "lax" },
    }),

    http: {
      storeCors: storefrontCors(process.env.STORE_CORS!),
      adminCors: process.env.ADMIN_CORS!,
      authCors: storefrontCors(process.env.AUTH_CORS!),
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    },
  },
});
