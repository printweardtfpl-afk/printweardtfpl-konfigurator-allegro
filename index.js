
import express from "express";
import helmet from "helmet";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = __dirname;
const dataDir = path.join(root, "data", "projects");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || "";

const statuses = [
  "received",
  "review",
  "approved",
  "production",
  "ready",
  "completed"
];

app.disable("x-powered-by");

app.use(
  helmet({
    contentSecurityPolicy: false
  })
);

app.use(express.json({ limit: "12mb" }));

app.use((req, res, next) => {
  if (
    req.path.startsWith("/data/") ||
    req.path.startsWith("/server/")
  ) {
    return res.sendStatus(404);
  }

  next();
});

function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));

  return (
    x.length === y.length &&
    crypto.timingSafeEqual(x, y)
  );
}

function requireAdmin(req, res, next) {
  if (!ADMIN_KEY) {
    return res.status(503).json({
      error: "Admin disabled. Configure ADMIN_KEY."
    });
  }

  const supplied = req.headers["x-admin-key"] || "";

  if (!safeEqual(supplied, ADMIN_KEY)) {
    return res.status(401).json({
      error: "Unauthorized"
    });
  }

  next();
}

function cleanString(value, max = 200) {
  return typeof value === "string"
    ? value.trim().slice(0, max)
    : "";
}

function validImage(data) {
  if (typeof data !== "string") return false;

  if (data.length > 11_000_000) return false;

  return /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(data);
}

async function ensureStorage() {
  await fs.mkdir(dataDir, { recursive: true });
}

function createCode() {
  return "PW-" + crypto.randomBytes(5).toString("hex").toUpperCase();
}

async function readProject(code) {
  const file = path.join(dataDir, `${code}.json`);
  const content = await fs.readFile(file, "utf8");
  return JSON.parse(content);
}

async function writeProject(project) {
  const file = path.join(dataDir, `${project.code}.json`);
  const temporary = `${file}.tmp`;

  await fs.writeFile(
    temporary,
    JSON.stringify(project, null, 2),
    "utf8"
  );

  await fs.rename(temporary, file);
}

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    service: "printwear-projects",
    payments: false,
    marketplaceCheckout: "external",
    storage: "local-filesystem",
    adminConfigured: Boolean(ADMIN_KEY)
  });
});

app.post("/api/projects", async (req, res) => {
  try {
    const body = req.body || {};

    const customer = body.customer || {};
    const configuration = body.configuration || {};
    const artwork = body.artwork || {};

    const name = cleanString(customer.name, 120);
    const email = cleanString(customer.email, 160);

    if (!name) {
      return res.status(400).json({
        error: "Customer name is required."
      });
    }

    if (
      artwork.image &&
      !validImage(artwork.image)
    ) {
      return res.status(400).json({
        error: "Invalid image format."
      });
    }

    const code = createCode();

    const project = {
      code,
      status: "received",
      createdAt: new Date().toISOString(),

      customer: {
        name,
        email,
        phone: cleanString(customer.phone, 40)
      },

      configuration: {
        product: cleanString(configuration.product, 80),
        color: cleanString(configuration.color, 80),
        size: cleanString(configuration.size, 20),
        placement: cleanString(configuration.placement, 80),
        language: cleanString(configuration.language, 10)
      },

      artwork: {
        image: artwork.image || null,
        text: cleanString(artwork.text, 500)
      }
    };

    await writeProject(project);

    res.status(201).json({
      ok: true,
      code,
      status: project.status,
      message: "Project saved successfully."
    });

  } catch (error) {
    console.error("Project creation error:", error);

    res.status(500).json({
      error: "Could not save project."
    });
  }
});

app.get("/api/admin/projects", requireAdmin, async (req, res) => {
  try {
    const files = await fs.readdir(dataDir);

    const projects = [];

    for (const file of files) {
      if (!file.endsWith(".json")) continue;

      try {
        const project = JSON.parse(
          await fs.readFile(
            path.join(dataDir, file),
            "utf8"
          )
        );

        projects.push({
          code: project.code,
          status: project.status,
          createdAt: project.createdAt,
          customer: project.customer,
          configuration: project.configuration
        });

      } catch (error) {
        console.error("Could not read:", file);
      }
    }

    projects.sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );

    res.json({
      ok: true,
      projects
    });

  } catch (error) {
    console.error("Admin list error:", error);

    res.status(500).json({
      error: "Could not load projects."
    });
  }
});

app.get(
  "/api/admin/projects/:code",
  requireAdmin,
  async (req, res) => {
    try {
      const code = cleanString(req.params.code, 40);

      if (!/^PW-[A-F0-9]{10}$/.test(code)) {
        return res.status(400).json({
          error: "Invalid project code."
        });
      }

      const project = await readProject(code);

      res.json({
        ok: true,
        project
      });

    } catch (error) {
      res.status(404).json({
        error: "Project not found."
      });
    }
  }
);

app.patch(
  "/api/admin/projects/:code",
  requireAdmin,
  async (req, res) => {
    try {
      const code = cleanString(req.params.code, 40);
      const status = cleanString(req.body?.status, 30);

      if (!statuses.includes(status)) {
        return res.status(400).json({
          error: "Invalid status."
        });
      }

      const project = await readProject(code);

      project.status = status;
      project.updatedAt = new Date().toISOString();

      await writeProject(project);

      res.json({
        ok: true,
        code,
        status
      });

    } catch (error) {
      res.status(404).json({
        error: "Project not found."
      });
    }
  }
);

app.get(
  "/api/admin/projects/:code/artwork",
  requireAdmin,
  async (req, res) => {
    try {
      const code = cleanString(req.params.code, 40);
      const project = await readProject(code);

      res.json({
        ok: true,
        artwork: project.artwork
      });

    } catch (error) {
      res.status(404).json({
        error: "Artwork not found."
      });
    }
  }
);

app.use(express.static(root, {
  index: "index.html",
  dotfiles: "deny"
}));

app.get("*", (req, res) => {
  res.sendFile(path.join(root, "index.html"));
});

await ensureStorage();

app.listen(PORT, () => {
  console.log(`PRINTWEAR project server listening on ${PORT}`);
});
