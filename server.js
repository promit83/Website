import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";
import cors from "cors";
import path from "node:path";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Database from "better-sqlite3";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";
import nodemailer from "nodemailer";
import { OAuth2Client } from "google-auth-library";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;
const db = new Database(process.env.DB_PATH || path.join(__dirname, "travelai.sqlite"));
db.pragma("journal_mode = WAL");
db.exec(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS destinations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, country TEXT NOT NULL DEFAULT '', region TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '', image_url TEXT NOT NULL DEFAULT '', attractions TEXT NOT NULL DEFAULT '', latitude REAL, longitude REAL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS packages (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, destination TEXT NOT NULL, price REAL NOT NULL DEFAULT 0, description TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS bookings (id INTEGER PRIMARY KEY AUTOINCREMENT, user_email TEXT NOT NULL, destination TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS auth_otps (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL, purpose TEXT NOT NULL, code_hash TEXT NOT NULL, payload_json TEXT, expires_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL);`);
const userColumns = new Set(db.prepare("PRAGMA table_info(users)").all().map(c => c.name));
if (!userColumns.has("email_verified")) db.exec("ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 1");
// Backward-compatible schema upgrades for existing SQLite databases.
const destinationColumns = new Set(db.prepare("PRAGMA table_info(destinations)").all().map(c => c.name));
if (!destinationColumns.has("attractions")) db.exec("ALTER TABLE destinations ADD COLUMN attractions TEXT NOT NULL DEFAULT ''");
if (!destinationColumns.has("latitude")) db.exec("ALTER TABLE destinations ADD COLUMN latitude REAL");
if (!destinationColumns.has("longitude")) db.exec("ALTER TABLE destinations ADD COLUMN longitude REAL");

const jwtSecret = process.env.JWT_SECRET;
const adminEmails = new Set((process.env.ADMIN_EMAILS || "").split(",").map(v => v.trim().toLowerCase()).filter(Boolean));
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false });

const allowedOrigins = (process.env.FRONTEND_ORIGIN || "")
  .split(",").map(x => x.trim()).filter(Boolean);

app.use(cors({
  credentials: true,
  origin(origin, callback) {
    // No Origin is allowed for local health checks/server-to-server calls.
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin not allowed by CORS"));
  }
}));
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "20kb" }));
app.use(express.static(__dirname));


function tokenCookieOptions() {
  const production = process.env.NODE_ENV === "production";
  return { httpOnly: true, secure: production, sameSite: production ? "none" : "lax", path: "/", maxAge: 7 * 24 * 60 * 60 * 1000 };
}
function authRequired(req, res, next) {
  if (!jwtSecret) return res.status(503).json({ error: "Set a strong JWT_SECRET in the server environment." });
  try { req.user = jwt.verify(req.cookies?.travelai_session || req.headers.authorization?.replace(/^Bearer /, ""), jwtSecret); next(); }
  catch { return res.status(401).json({ error: "Please log in first." }); }
}
function adminRequired(req, res, next) {
  if (req.user?.role !== "admin") return res.status(403).json({ error: "Admin access required." });
  next();
}
// Cookie parser kept dependency-free.
app.use((req, _res, next) => {
  req.cookies = Object.fromEntries((req.headers.cookie || "").split(";").filter(Boolean).map(part => { const i=part.indexOf("="); return [part.slice(0,i).trim(), decodeURIComponent(part.slice(i+1).trim())]; }));
  next();
});
const googleClient = process.env.GOOGLE_CLIENT_ID ? new OAuth2Client(process.env.GOOGLE_CLIENT_ID) : null;
const mailer = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  ? nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: String(process.env.SMTP_SECURE || "false") === "true", auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } })
  : null;
const otpHash = code => crypto.createHash("sha256").update(String(code)).digest("hex");
function issueSession(res, user) {
  const token = jwt.sign(user, jwtSecret, { expiresIn: "7d" });
  res.cookie("travelai_session", token, tokenCookieOptions());
}
function publicUser(row) { return { id: row.id, name: row.name, email: row.email, role: row.role }; }
async function sendOtp(email, code, purpose) {
  if (!mailer) throw new Error("Email delivery is not configured. Add SMTP_HOST, SMTP_USER and SMTP_PASS to Render environment variables.");
  const subject = purpose === "signup" ? "Verify your TravelAI account" : "Reset your TravelAI password";
  await mailer.sendMail({
    from: process.env.MAIL_FROM || `TravelAI <${process.env.SMTP_USER}>`, to: email, subject,
    text: `Your TravelAI verification code is ${code}. It expires in 10 minutes. If you did not request this, you can ignore this email.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:28px;color:#17243b"><h2>TravelAI</h2><p>Your ${purpose === "signup" ? "email verification" : "password reset"} code is:</p><div style="font-size:32px;font-weight:700;letter-spacing:8px;padding:16px;background:#f1f5fb;border-radius:10px">${code}</div><p>This code expires in 10 minutes. Never share it with anyone.</p></div>`
  });
}
function saveOtp(email, purpose, code, payload=null) {
  db.prepare("DELETE FROM auth_otps WHERE email=? AND purpose=?").run(email, purpose);
  db.prepare("INSERT INTO auth_otps(email,purpose,code_hash,payload_json,expires_at,created_at) VALUES(?,?,?,?,?,?)")
    .run(email, purpose, otpHash(code), payload ? JSON.stringify(payload) : null, Date.now()+10*60*1000, Date.now());
}
function consumeOtp(email, purpose, code) {
  const row = db.prepare("SELECT * FROM auth_otps WHERE email=? AND purpose=? ORDER BY id DESC LIMIT 1").get(email,purpose);
  if (!row || row.expires_at < Date.now() || row.attempts >= 5) { if(row) db.prepare("DELETE FROM auth_otps WHERE id=?").run(row.id); return null; }
  const supplied = Buffer.from(otpHash(code), "hex"), stored = Buffer.from(row.code_hash, "hex");
  if (supplied.length !== stored.length || !crypto.timingSafeEqual(supplied, stored)) {
    db.prepare("UPDATE auth_otps SET attempts=attempts+1 WHERE id=?").run(row.id); return null;
  }
  db.prepare("DELETE FROM auth_otps WHERE id=?").run(row.id);
  return row;
}
app.post("/api/auth/signup", authLimiter, async (req,res) => {
  try {
    const { name, email, password } = req.body || {};
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (!jwtSecret) return res.status(503).json({error:"Authentication is not configured. Set JWT_SECRET."});
    if (!mailer) return res.status(503).json({error:"Gmail OTP is not configured yet. Add SMTP settings to Render."});
    if (typeof name !== "string" || name.trim().length < 2 || name.length > 80 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || typeof password !== "string" || password.length < 10 || password.length > 200) return res.status(400).json({error:"Enter a valid name/email and a password of at least 10 characters."});
    if (db.prepare("SELECT id FROM users WHERE email=?").get(cleanEmail)) return res.status(409).json({error:"An account with this email already exists. Please log in."});
    const code = String(crypto.randomInt(100000,1000000));
    saveOtp(cleanEmail,"signup",code,{name:name.trim(),password_hash:await bcrypt.hash(password,12)});
    await sendOtp(cleanEmail,code,"signup");
    res.status(202).json({ok:true,verificationRequired:true,email:cleanEmail,message:"A 6-digit verification code has been sent to your email."});
  } catch(e) { console.error("Signup error:",e.message); res.status(500).json({error:e.message || "Could not start registration."}); }
});
app.post("/api/auth/verify-email", authLimiter, (req,res) => {
  const email = String(req.body?.email||"").trim().toLowerCase(), code=String(req.body?.code||"").trim();
  if (!jwtSecret) return res.status(503).json({error:"Authentication is not configured."});
  if (!/^\d{6}$/.test(code)) return res.status(400).json({error:"Enter the 6-digit code."});
  const otp=consumeOtp(email,"signup",code);
  if (!otp) return res.status(400).json({error:"The code is invalid or expired. Request a new code."});
  const data=JSON.parse(otp.payload_json||"{}");
  try {
    const role=adminEmails.has(email)?"admin":"user";
    const result=db.prepare("INSERT INTO users(name,email,password_hash,role,email_verified) VALUES(?,?,?,?,1)").run(data.name,email,data.password_hash,role);
    const user={id:Number(result.lastInsertRowid),name:data.name,email,role}; issueSession(res,user); res.status(201).json({user});
  } catch(e) { if(String(e.code).includes("SQLITE_CONSTRAINT")) return res.status(409).json({error:"An account with this email already exists."}); res.status(500).json({error:"Could not verify account."}); }
});
app.post("/api/auth/login", authLimiter, async (req,res) => {
  const email=typeof req.body?.email==="string"?req.body.email.trim().toLowerCase():"", password=req.body?.password;
  if(!jwtSecret) return res.status(503).json({error:"Authentication is not configured. Set JWT_SECRET."});
  const row=db.prepare("SELECT * FROM users WHERE email=?").get(email);
  if(!row || typeof password!=="string" || !(await bcrypt.compare(password,row.password_hash))) return res.status(401).json({error:"Email or password is incorrect."});
  if(!row.email_verified) return res.status(403).json({error:"Please verify your email before logging in."});
  const user=publicUser(row); issueSession(res,user); res.json({user});
});
app.post("/api/auth/forgot-password", authLimiter, async (req,res)=>{
  const email=String(req.body?.email||"").trim().toLowerCase();
  if(!mailer) return res.status(503).json({error:"Email delivery is not configured on the server yet."});
  if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const row=db.prepare("SELECT id FROM users WHERE email=? AND email_verified=1").get(email);
    if(row) { const code=String(crypto.randomInt(100000,1000000)); saveOtp(email,"reset",code); await sendOtp(email,code,"reset"); }
  }
  res.json({ok:true,message:"If a verified account exists for that email, a reset code has been sent."});
});
app.post("/api/auth/reset-password", authLimiter, async(req,res)=>{
  const email=String(req.body?.email||"").trim().toLowerCase(), code=String(req.body?.code||"").trim(), password=req.body?.password;
  if(!/^\d{6}$/.test(code)||typeof password!=="string"||password.length<10||password.length>200) return res.status(400).json({error:"Enter the 6-digit code and a new password of at least 10 characters."});
  const otp=consumeOtp(email,"reset",code); if(!otp) return res.status(400).json({error:"The code is invalid or expired. Request a new code."});
  const hash=await bcrypt.hash(password,12); const result=db.prepare("UPDATE users SET password_hash=? WHERE email=? AND email_verified=1").run(hash,email);
  if(!result.changes) return res.status(400).json({error:"Could not reset this account."});
  res.json({ok:true,message:"Password updated. You can now log in."});
});
app.post("/api/auth/google", authLimiter, async(req,res)=>{
  try {
    if(!jwtSecret||!googleClient) return res.status(503).json({error:"Google Login is not configured. Set GOOGLE_CLIENT_ID on the server."});
    const credential=req.body?.credential; if(typeof credential!=="string") return res.status(400).json({error:"Missing Google credential."});
    const ticket=await googleClient.verifyIdToken({idToken:credential,audience:process.env.GOOGLE_CLIENT_ID});
    const profile=ticket.getPayload(); if(!profile?.email||!profile.email_verified) return res.status(401).json({error:"Google did not provide a verified email."});
    const email=profile.email.toLowerCase(); let row=db.prepare("SELECT * FROM users WHERE email=?").get(email);
    if(!row) {
      const randomHash=await bcrypt.hash(crypto.randomBytes(32).toString("hex"),12);
      const role=adminEmails.has(email)?"admin":"user";
      const result=db.prepare("INSERT INTO users(name,email,password_hash,role,email_verified) VALUES(?,?,?,?,1)").run(profile.name||email.split("@")[0],email,randomHash,role);
      row=db.prepare("SELECT * FROM users WHERE id=?").get(Number(result.lastInsertRowid));
    } else if(!row.email_verified) db.prepare("UPDATE users SET email_verified=1 WHERE id=?").run(row.id);
    const user=publicUser(row); issueSession(res,user); res.json({user});
  } catch(e) { console.error("Google auth error:",e.message); res.status(401).json({error:"Google sign-in failed. Check OAuth configuration and allowed origins."}); }
});
app.post("/api/auth/logout", (_req,res)=>res.clearCookie("travelai_session",{...tokenCookieOptions(),maxAge:0}).json({ok:true}));
app.get("/api/auth/me", authRequired, (req,res)=>res.json({user:req.user}));
app.get("/api/destinations", (_req, res) => res.json({ destinations: db.prepare("SELECT id,name,country,region,description,image_url,attractions,latitude,longitude FROM destinations ORDER BY id DESC").all() }));
app.get("/api/admin/overview", authRequired, adminRequired, (_req, res) => {
  res.json({ users: db.prepare("SELECT COUNT(*) n FROM users").get().n, admins: db.prepare("SELECT COUNT(*) n FROM users WHERE role='admin'").get().n, destinations: db.prepare("SELECT COUNT(*) n FROM destinations").get().n, packages: db.prepare("SELECT COUNT(*) n FROM packages").get().n, bookings: db.prepare("SELECT COUNT(*) n FROM bookings").get().n });
});
app.get("/api/admin/users", authRequired, adminRequired, (_req, res) => res.json({ users: db.prepare("SELECT id,name,email,role,created_at FROM users ORDER BY id DESC LIMIT 500").all() }));
app.patch("/api/admin/users/:id/role", authRequired, adminRequired, (req, res) => {
  const role = req.body?.role; if (!["user", "admin"].includes(role)) return res.status(400).json({ error: "Invalid role." });
  if (Number(req.params.id) === req.user.id && role !== "admin") return res.status(400).json({ error: "You cannot remove your own admin role here." });
  const result = db.prepare("UPDATE users SET role=? WHERE id=?").run(role, Number(req.params.id));
  if (!result.changes) return res.status(404).json({ error: "User not found." }); res.json({ ok: true });
});
app.get("/api/admin/destinations", authRequired, adminRequired, (_req, res) => res.json({ destinations: db.prepare("SELECT * FROM destinations ORDER BY id DESC").all() }));
app.post("/api/admin/destinations", authRequired, adminRequired, (req, res) => {
  const { name, country, region, description, image_url, attractions, latitude, longitude } = req.body || {};
  if (typeof name !== "string" || !name.trim()) return res.status(400).json({ error: "Destination / city name is required." });
  if (typeof country !== "string" || !country.trim()) return res.status(400).json({ error: "Country is required." });
  const lat = latitude === "" || latitude == null ? null : Number(latitude);
  const lng = longitude === "" || longitude == null ? null : Number(longitude);
  if ((lat !== null && (!Number.isFinite(lat) || lat < -90 || lat > 90)) || (lng !== null && (!Number.isFinite(lng) || lng < -180 || lng > 180))) return res.status(400).json({ error: "Latitude must be -90 to 90 and longitude -180 to 180." });
  const spots = Array.isArray(attractions) ? attractions.join(",") : String(attractions || "");
  const r=db.prepare("INSERT INTO destinations(name,country,region,description,image_url,attractions,latitude,longitude) VALUES(?,?,?,?,?,?,?,?)").run(name.trim(), country.trim(), region||"", description||"", image_url||"", spots, lat, lng);
  res.status(201).json({ id:Number(r.lastInsertRowid) });
});
app.delete("/api/admin/destinations/:id", authRequired, adminRequired, (req,res)=>{ const r=db.prepare("DELETE FROM destinations WHERE id=?").run(Number(req.params.id)); if(!r.changes) return res.status(404).json({error:"Not found"}); res.json({ok:true}); });

app.get("/api/health", (_req, res) => res.json({ ok: true, service: "TravelAI API" }));

app.post("/api/plan", async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ error: "AI server is missing OPENAI_API_KEY. Add it to your server environment." });
    }

    const { destination, country, days, travelers, budget, travelStyle, interests, originCity, includeFlights } = req.body || {};
    if (typeof destination !== "string" || destination.trim().length < 2 || destination.length > 80) {
      return res.status(400).json({ error: "Please provide a valid destination." });
    }
    if (!Number.isInteger(days) || days < 1 || days > 14) {
      return res.status(400).json({ error: "Trip duration must be between 1 and 14 days." });
    }
    if (!Number.isInteger(travelers) || travelers < 1 || travelers > 20) {
      return res.status(400).json({ error: "Travelers must be between 1 and 20." });
    }
    const allowedBudgets = ["budget", "moderate", "luxury"];
    const allowedStyles = ["solo", "couple", "family", "friends"];
    if (!allowedBudgets.includes(budget) || !allowedStyles.includes(travelStyle)) {
      return res.status(400).json({ error: "Please choose a valid budget and travel style." });
    }
    const safeInterests = Array.isArray(interests)
      ? interests.filter(x => typeof x === "string").slice(0, 8)
      : [];

    const userTrip = {
      destination: destination.trim(),
      country: typeof country === "string" ? country.slice(0, 80) : "",
      days, travelers, budget, travelStyle,
      originCity: typeof originCity === "string" ? originCity.slice(0, 80) : "",
      includeFlights: Boolean(includeFlights),
      interests: safeInterests
    };

    const instructions = `
You are TravelAI, a careful travel-planning assistant.
Create a practical, personalized itinerary using the user's trip details.
Return ONLY valid JSON. Do not wrap it in markdown or code fences.
Do not claim you checked live prices, live availability, weather, opening hours, visas, or transport schedules.
Use USD for all estimated budget amounts. Explain that amounts are rough planning estimates,
not quotes, and can vary by season and booking. If includeFlights is true and originCity is supplied,
include a broad estimated return-flight allowance as a separate category, never as a live fare.
Otherwise exclude flights and state that clearly. Exclude visa fees. Do not invent precise current
prices; make sensible broad estimates for the selected budget tier. Include accommodation, food,
local transport, activities/entry, and miscellaneous/contingency where useful.
Keep the itinerary realistic: group nearby attractions on the same day and avoid too many stops.
Include a useful mix of the user's interests. Mention that users should verify local safety,
opening hours, entry rules and travel advisories.
The JSON shape must be:
{
 "tripTitle": "string",
 "summary": "string",
 "budget": {
   "currency": "USD",
   "totalEstimate": number,
   "perPersonEstimate": number,
   "breakdown": [
     {"category":"Accommodation","amount":number,"notes":"short note"},
     {"category":"Food","amount":number,"notes":"short note"},
     {"category":"Local transport","amount":number,"notes":"short note"},
     {"category":"Activities and entry","amount":number,"notes":"short note"}
   ]
 },
 "itinerary": [
   {
     "day": 1,
     "title": "short day theme",
     "activities": [
       {"time":"Morning","place":"real attraction or area","description":"helpful concise suggestion"}
     ],
     "estimatedDailyCost": number
   }
 ],
 "travelTips": ["string"],
 "savingTips": ["string"],
 "packingChecklist": ["string"],
 "visaAndEntryNote": "general reminder to verify official requirements; do not claim eligibility",
 "disclaimer": "string"
}
Include exactly the requested number of itinerary days. Keep all budget numbers non-negative.
Ensure totalEstimate equals the sum of the budget breakdown approximately, and perPersonEstimate is totalEstimate divided by travelers.
Return 4-7 useful savingTips, 6-10 packingChecklist items and a cautious visaAndEntryNote.
Visa requirements depend on passport nationality; never assume nationality or promise visa-free entry.
`;
    if (!openai) return res.status(503).json({ error: "AI server is missing OPENAI_API_KEY." });
    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.5",
      instructions,
      input: JSON.stringify(userTrip)
    });

    let plan;
    try {
      const raw = response.output_text.trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "");
      plan = JSON.parse(raw);
    } catch {
      console.error("AI returned non-JSON output:", response.output_text?.slice(0, 500));
      return res.status(502).json({ error: "The AI returned an unreadable plan. Please try again." });
    }

    if (!plan || !Array.isArray(plan.itinerary) || !plan.budget) {
      return res.status(502).json({ error: "The AI plan was incomplete. Please try again." });
    }
    return res.json(plan);
  } catch (error) {
    console.error("TravelAI API error:", error?.status || "", error?.message || error);
    if (error?.status === 401) return res.status(502).json({ error: "The server API key was rejected. Check OPENAI_API_KEY." });
    if (error?.status === 429) return res.status(429).json({ error: "AI usage limit reached. Check your API billing and usage limits." });
    return res.status(500).json({ error: "Could not generate your trip right now. Please try again later." });
  }
});

app.listen(PORT, () => console.log(`TravelAI server running at http://localhost:${PORT}`));
