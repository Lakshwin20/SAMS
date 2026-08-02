import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const DATA_DIR = path.join(process.cwd(), "data");

// Helper to ensure data files exist
function ensureDataFile(filename: string, initialData: any) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(initialData, null, 2), "utf-8");
  }
}

function readDataFile<T>(filename: string, fallback: T): T {
  try {
    const filePath = path.join(DATA_DIR, filename);
    if (!fs.existsSync(filePath)) return fallback;
    const content = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(content) as T;
  } catch (err) {
    console.error(`Error reading ${filename}:`, err);
    return fallback;
  }
}

function writeDataFile(filename: string, data: any) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const filePath = path.join(DATA_DIR, filename);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error(`Error writing ${filename}:`, err);
  }
}

// Initial defaults
const DEFAULT_SCHOOL_SETTINGS = {
  schoolName: "CS ACADEMY",
  schoolLogo: "",
  attendanceStartTime: "08:50",
  lateThresholdTime: "09:05",
  theme: "dark",
  autoBackup: true,
  soundEnabled: true,
  cameraDeviceId: "default",
  academicYear: "2025-2026",
};

const DEFAULT_USERS = [
  {
    name: "System Administrator",
    role: "Administrator",
    department: "Administration & IT",
    photoUrl: "",
    email: "admin@csacademy.edu",
    authProvider: "password",
    status: "Active",
    lastLogin: "Active Now",
  }
];

// Initialize files
ensureDataFile("students.json", []);
ensureDataFile("attendance.json", []);
ensureDataFile("settings.json", DEFAULT_SCHOOL_SETTINGS);
ensureDataFile("users.json", DEFAULT_USERS);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "20mb" }));

  // --- REST API ENDPOINTS ---

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // GET Students
  app.get("/api/students", (_req, res) => {
    const students = readDataFile("students.json", []);
    res.json(students);
  });

  // Save / Replace entire Students array or add single student
  app.post("/api/students", (req, res) => {
    const body = req.body;
    if (Array.isArray(body)) {
      writeDataFile("students.json", body);
      res.json({ success: true, count: body.length });
    } else if (body && typeof body === "object" && body.id) {
      const students = readDataFile("students.json", []);
      const index = students.findIndex((s: any) => s.id === body.id);
      if (index >= 0) {
        students[index] = body;
      } else {
        students.unshift(body);
      }
      writeDataFile("students.json", students);
      res.json({ success: true, student: body });
    } else {
      res.status(400).json({ error: "Invalid student payload" });
    }
  });

  // Update single student
  app.put("/api/students/:id", (req, res) => {
    const studentId = req.params.id;
    const updated = req.body;
    const students = readDataFile("students.json", []);
    const index = students.findIndex((s: any) => s.id === studentId);
    if (index >= 0) {
      students[index] = { ...students[index], ...updated };
      writeDataFile("students.json", students);
      res.json({ success: true, student: students[index] });
    } else {
      students.unshift(updated);
      writeDataFile("students.json", students);
      res.json({ success: true, student: updated });
    }
  });

  // Delete student
  app.delete("/api/students/:id", (req, res) => {
    const studentId = req.params.id;
    let students = readDataFile("students.json", []);
    students = students.filter((s: any) => s.id !== studentId);
    writeDataFile("students.json", students);
    res.json({ success: true });
  });

  // GET Attendance
  app.get("/api/attendance", (_req, res) => {
    const attendance = readDataFile("attendance.json", []);
    res.json(attendance);
  });

  // Save Attendance Records (Array or single)
  app.post("/api/attendance", (req, res) => {
    const body = req.body;
    if (Array.isArray(body)) {
      writeDataFile("attendance.json", body);
      res.json({ success: true, count: body.length });
    } else if (body && typeof body === "object" && body.id) {
      const attendance = readDataFile("attendance.json", []);
      const index = attendance.findIndex((a: any) => a.id === body.id);
      if (index >= 0) {
        attendance[index] = body;
      } else {
        attendance.unshift(body);
      }
      writeDataFile("attendance.json", attendance);
      res.json({ success: true, record: body });
    } else {
      res.status(400).json({ error: "Invalid attendance payload" });
    }
  });

  // Delete attendance record
  app.delete("/api/attendance/:id", (req, res) => {
    const id = req.params.id;
    let attendance = readDataFile("attendance.json", []);
    attendance = attendance.filter((a: any) => a.id !== id);
    writeDataFile("attendance.json", attendance);
    res.json({ success: true });
  });

  // GET Settings
  app.get("/api/settings", (_req, res) => {
    const settings = readDataFile("settings.json", DEFAULT_SCHOOL_SETTINGS);
    res.json(settings);
  });

  // POST Settings
  app.post("/api/settings", (req, res) => {
    writeDataFile("settings.json", req.body);
    res.json({ success: true, settings: req.body });
  });

  // GET Users
  app.get("/api/users", (_req, res) => {
    const users = readDataFile("users.json", DEFAULT_USERS);
    res.json(users);
  });

  // POST Users
  app.post("/api/users", (req, res) => {
    writeDataFile("users.json", req.body);
    res.json({ success: true });
  });

  // --- VITE / STATIC SERVING ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "127.0.0.1", () => {
    console.log(`Server running on http://127.0.0.1:${PORT}`);
  });
}

startServer();
