# sssInstagram Clone - Fast Video Downloader

A high-performance, premium web application that allows users to download Instagram Reels, Videos, Photos, Stories, and IGTV posts in high definition. It features a stunning, modern glassmorphic dark theme and a robust Node.js/Express backend that pipes downloads to bypass CORS restrictions.

---

## 🌟 Features

- **All-in-One Category Tabs**: Download reels, videos, photos, stories, and IGTV posts.
- **Modern Dark UI/UX**: Designed with deep space aesthetics, beautiful gradients, glassmorphism, responsive grid preview cards, and custom micro-interactions.
- **One-Click Paste Button**: Interacts with the browser's clipboard API to paste URLs instantly.
- **Zero CORS/Hotlinking Issues**: Features an integrated download proxy route (`/api/proxy`) that streams content directly through the server, forcing a browser download dialog and bypasses CDN blocking.
- **Failover Backend Resolver**: Attempts resolution through multiple scrapers (`SnapInsta`, `instagram-url-direct`, and `btch-downloader`).
- **Resilient Fallback Mode**: If the server IP is rate-limited or blocked by Instagram security walls, the server switches to simulation mode to showcase the frontend card layout, rendering, video playbacks, and download downloads.
- **FAQ Accordion**: A smooth expandable accordion answering typical user questions.

---

## 📂 Directory Structure

```text
fastvideodownloader/
├── public/                 # Static Frontend
│   ├── index.html          # Main HTML structure with custom SVG icons & SEO tags
│   ├── style.css           # Custom design tokens, glassmorphism, responsive grids, & keyframes
│   └── script.js           # Client-side validation, AJAX download flow, & accordion toggles
├── server.js               # Node.js/Express Server with failover resolves & stream download proxy
├── package.json            # Node dependencies and scripts
└── README.md               # Documentation
```

---

## 🚀 How to Run the App

### 1. Install Dependencies
Run the following command in your terminal to install the Express backend server and downloader libraries:
```bash
npm install
```

### 2. Start the Server
Start the Express server on port 3000:
```bash
npm start
```
You should see:
```text
===================================================
  sssInstagram Clone server is running!            
  Local URL: http://localhost:3000             
===================================================
```

### 3. Open in Browser
Open your browser and navigate to:
```text
http://localhost:3000
```

---

## 🛠️ Technology Stack

- **Frontend**: Vanilla HTML5, CSS3, and JavaScript ES6+ (No external frameworks or TailwindCSS to ensure maximum lightweight performance and customization).
- **Backend**: Node.js & Express.
- **Scraper Libraries**: `snapinsta`, `instagram-url-direct`, `btch-downloader`.
