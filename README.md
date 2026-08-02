# 🏫 SAMS Pro — Smart Attendance Management System

[![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**SAMS Pro** is a modern, high-performance Smart Attendance Management System designed for educational institutions, schools, and universities. Built with **React 19**, **TypeScript**, and **ZXing Computer Vision Barcode Engine**, SAMS Pro streamlines daily roll calls, real-time student ID card scanning, attendance analytics, and multi-format reporting (PDF, Excel, CSV).

---

## ✨ Features & Highlights

- 📷 **Live Camera Barcode Scanner**: Scans physical student ID cards in real time using ZXing Code128 and 1D computer vision decoding.
- 🪪 **Printable Student ID Generator**: Auto-generates official student ID cards embedded with scannable Code128 standard barcodes rendered via `JsBarcode`.
- 📊 **Real-Time Dashboard & Analytics**: Interactive attendance trends, subject period tracking, present/late/absent distribution charts powered by `Recharts`.
- 🔔 **Web Audio Chimes**: Instant auditory feedback for valid check-ins, late mark warnings, and unknown student ID alerts.
- 📤 **Data Export & Reports**: Download complete attendance registers in **PDF**, **Excel (.xlsx)**, or **CSV** formats.
- 🧪 **Interactive Simulator**: Test attendance check-ins instantly with simulated barcode triggers without needing a physical card or active camera.

---

## 🛠️ Tech Stack

| Domain | Technology |
| :--- | :--- |
| **Frontend Framework** | [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) |
| **Build Tool & Bundler** | [Vite 6](https://vitejs.dev/) |
| **Barcode Processing** | [@zxing/library](https://github.com/zxing-js/library) & [JsBarcode](https://github.com/mickael-kerjean/jsbarcode) |
| **Styling & Motion** | [Tailwind CSS v4](https://tailwindcss.com/) & [Motion](https://motion.dev/) |
| **Charts & Data Viz** | [Recharts](https://recharts.org/) |
| **Export Engines** | [jsPDF](https://github.com/parallax/jsPDF) & [SheetJS (XLSX)](https://sheetjs.com/) |
| **Icons** | [Lucide React](https://lucide.dev/) |

---

## 💻 Prerequisites

Ensure you have the following installed on your machine:

- **Node.js**: `v18.0.0` or higher (recommended `v20.x LTS`) — [Download Node.js](https://nodejs.org/)
- **npm**: `v9.0.0` or higher (included with Node.js)
- **Git**: For cloning the repository — [Download Git](https://git-scm.com/)
- **Web Browser**: Chrome, Edge, Firefox, or Safari (with webcam access granted)

---

## 🚀 Quick Start & Local Installation

Follow these steps to run SAMS Pro on your local laptop or desktop:

### 1. Clone the Repository
```bash
git clone https://github.com/Lakshwin20/SAMS.git
cd sams-pro
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Launch Development Server
```bash
npm run dev
```

### 4. Access the Application
Open your browser and navigate to:
```text
http://localhost:3000
```

---

## 📷 Webcam & Camera Permissions

1. **Browser Prompt**: When opening the **Live Barcode Scanner**, click **Start Camera**. Your browser will request permission to access your webcam.
2. **Select "Allow"**: Select **Allow** to enable real-time video feed analysis.
3. **Localhost Trust**: Browsers automatically treat `http://localhost:3000` as a secure context, so camera access works seamlessly without HTTPS configuration.
4. **Troubleshooting Camera Access**:
   - Ensure no other application (e.g. Zoom, Microsoft Teams, Skype) is locking the camera stream.
   - If using Google Chrome, click the **Padlock** icon next to `http://localhost:3000` in the address bar and verify **Camera = Allow**.

---

## 📜 NPM Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| `npm run dev` | `tsx server.ts` / `vite` | Runs the development server on `http://localhost:3000` |
| `npm run build` | `vite build` | Compiles the production bundle into the `dist/` directory |
| `npm run preview` | `vite preview` | Previews the compiled production build locally |
| `npm run lint` | `tsc --noEmit` | Runs TypeScript static type checks |

---

## 📁 Project Directory Structure

```text
sams-pro/
├── src/
│   ├── components/       # Reusable UI controls (Barcode, StudentCardModal, ScannerOverlay)
│   ├── views/            # Screen views (Dashboard, Live Scanner, Students, Reports, Stats, Export)
│   ├── utils/            # Helpers for audio FX, initial datasets, barcode generation, export logic
│   ├── types.ts          # TypeScript interfaces for Students, Attendance, and Settings
│   ├── App.tsx           # Main application routing & tab layout
│   └── main.tsx          # React application entry point
├── public/               # Static public assets
├── .env.example          # Environment variable declarations
├── package.json          # Project manifest & dependency scripts
├── requirements.txt      # System requirements reference
└── README.md             # Repository documentation
```

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
