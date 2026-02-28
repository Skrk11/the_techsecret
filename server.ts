import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import multer from "multer";
import fs from "fs";
import nodemailer from "nodemailer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("newsletter.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS issues (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    date TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    pdf_url TEXT NOT NULL,
    tags TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Seed initial data if empty
const count = db.prepare("SELECT COUNT(*) as count FROM issues").get() as { count: number };
if (count.count === 0) {
  const insert = db.prepare("INSERT INTO issues (title, date, excerpt, pdf_url, tags) VALUES (?, ?, ?, ?, ?)");
  insert.run("The Rise of Agentic Workflows", "Feb 24, 2026", "Why LLMs are moving from chat interfaces to autonomous executors, and what it means for SaaS.", "/uploads/mock-1.pdf", "Agents,SaaS");
  insert.run("Scaling Laws: The New Frontier", "Feb 17, 2026", "A deep dive into the latest compute-optimal scaling research and the future of small models.", "/uploads/mock-2.pdf", "Research,Compute");
}

// Email transporter setup
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendAdminNotification(subscriberEmail: string) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log("Email notification skipped: SMTP credentials not configured in .env");
    return;
  }

  const adminEmail = process.env.ADMIN_EMAIL || "skfirst9166@gmail.com";

  try {
    await transporter.sendMail({
      from: `"The Secret" <${process.env.SMTP_USER}>`,
      to: adminEmail,
      subject: "New Subscriber: The Secret",
      text: `A new user has subscribed to The Secret newsletter: ${subscriberEmail}`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #111;">New Subscriber Alert</h2>
          <p>A new user has just joined **The Secret** community.</p>
          <div style="background: #f9f9f9; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <strong>Email:</strong> ${subscriberEmail}
          </div>
          <p style="color: #666; font-size: 12px;">This is an automated notification from your The Secret dashboard.</p>
        </div>
      `,
    });
    console.log(`Notification email sent to ${adminEmail}`);
  } catch (error) {
    console.error("Failed to send notification email:", error);
  }
}

async function sendWelcomeEmail(subscriberEmail: string) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log("Welcome email skipped: SMTP credentials not configured in .env");
    return;
  }

  try {
    await transporter.sendMail({
      from: `"The Secret" <${process.env.SMTP_USER}>`,
      to: subscriberEmail,
      subject: "Welcome to The Secret",
      text: `Welcome to The Secret! You've successfully subscribed to our weekly newsletter. Stay tuned for the latest AI insights every Tuesday.`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; border: 1px solid #f0f0f0; border-radius: 24px; background-color: #ffffff;">
          <div style="text-align: center; margin-bottom: 30px;">
            <div style="display: inline-block; width: 48px; height: 48px; background-color: #111; border-radius: 12px; line-height: 48px; color: white; font-size: 24px; font-weight: bold;">⚡</div>
            <h1 style="font-family: serif; color: #111; margin-top: 20px;">The Secret</h1>
          </div>
          <h2 style="color: #111; font-size: 24px; margin-bottom: 20px;">You're in.</h2>
          <p style="color: #555; line-height: 1.6; font-size: 16px;">
            Welcome to the community of 50,000+ AI builders and researchers. You've successfully subscribed to <strong>The Secret</strong>.
          </p>
          <p style="color: #555; line-height: 1.6; font-size: 16px;">
            Every Tuesday morning, we'll deliver the most critical AI breakthroughs, technical deep dives, and curated tools directly to your inbox. Every secret will drop to your account secretly in PDF format.
          </p>
          <div style="margin: 40px 0; padding: 20px; background-color: #f9f9f9; border-radius: 16px; text-align: center;">
            <p style="margin: 0; color: #111; font-weight: bold;">What to expect:</p>
            <ul style="list-style: none; padding: 0; margin: 15px 0; color: #666; font-size: 14px;">
              <li style="margin-bottom: 8px;">• Technical Research Summaries</li>
              <li style="margin-bottom: 8px;">• New AI Tool Discoveries</li>
              <li style="margin-bottom: 8px;">• Industry Macro Shifts</li>
            </ul>
          </div>
          <p style="color: #888; font-size: 14px; text-align: center; margin-top: 40px;">
            Stay curious,<br>
            The Secret Team
          </p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 40px 0;">
          <p style="color: #aaa; font-size: 11px; text-align: center;">
            © 2026 The Secret Media. All rights reserved.<br>
            You received this email because you subscribed at thesecret.ai
          </p>
        </div>
      `,
    });
    console.log(`Welcome email sent to ${subscriberEmail}`);
  } catch (error) {
    console.error("Failed to send welcome email:", error);
  }
}

const app = express();
const PORT = 3000;

app.use(express.json());

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "public", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer setup for PDF uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDFs are allowed"));
    }
  }
});

// API Routes
app.get("/api/issues", (req, res) => {
  const issues = db.prepare("SELECT * FROM issues ORDER BY created_at DESC").all();
  res.json(issues.map((i: any) => ({
    ...i,
    tags: i.tags.split(",")
  })));
});

app.post("/api/subscribe", async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });

  try {
    const insert = db.prepare("INSERT INTO subscribers (email) VALUES (?)");
    insert.run(email);
    
    // Send notifications in background
    sendAdminNotification(email);
    sendWelcomeEmail(email);
    
    res.json({ success: true });
  } catch (error: any) {
    if (error.code === "SQLITE_CONSTRAINT") {
      return res.json({ success: true, message: "Already subscribed" });
    }
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/subscribers", (req, res) => {
  const subscribers = db.prepare("SELECT * FROM subscribers ORDER BY created_at DESC").all();
  res.json(subscribers);
});

app.get("/api/admin/email-status", (req, res) => {
  const isConfigured = !!(process.env.SMTP_USER && process.env.SMTP_PASS);
  res.json({ 
    configured: isConfigured,
    user: process.env.SMTP_USER ? `${process.env.SMTP_USER.split('@')[0]}@...` : null,
    adminEmail: process.env.ADMIN_EMAIL || "skfirst9166@gmail.com"
  });
});

app.post("/api/issues", upload.single("pdf"), (req, res) => {
  try {
    const { title, date, excerpt, tags } = req.body;
    const pdf_url = req.file ? `/uploads/${req.file.filename}` : "";

    if (!title || !date || !excerpt || !pdf_url) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const insert = db.prepare("INSERT INTO issues (title, date, excerpt, pdf_url, tags) VALUES (?, ?, ?, ?, ?)");
    const result = insert.run(title, date, excerpt, tags || "");
    
    res.json({ id: result.lastInsertRowid, title, date, excerpt, pdf_url, tags: (tags || "").split(",") });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/issues/:id", (req, res) => {
  try {
    const { id } = req.params;
    const issue = db.prepare("SELECT pdf_url FROM issues WHERE id = ?").get() as { pdf_url: string };
    
    if (issue && issue.pdf_url) {
      const filePath = path.join(__dirname, "public", issue.pdf_url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    db.prepare("DELETE FROM issues WHERE id = ?").run(id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Serve static files from public directory
app.use("/uploads", express.static(uploadsDir));

// Vite middleware for development
if (process.env.NODE_ENV !== "production") {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.join(__dirname, "dist")));
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "dist", "index.html"));
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
