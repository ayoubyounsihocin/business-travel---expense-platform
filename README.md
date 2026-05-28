# ✈️ Garde Travel - Next-Generation Corporate Mobility & Expense Hub

**Garde Travel** is a highly polished, premium corporate travel consulting platform and expense registry, engineered using **Vite + React + TypeScript + TailwindCSS** on the frontend, with real-time synchronized ledger database persistence powered by **Firebase Firestore**.

The application has been optimized to be **100% serverless** so it can be deployed directly to **GitHub Pages** from GitHub. It features a dual-resilient AI integration layer that connects securely to Gemini directly from the client side or falls back elegantly to offline static catalogs!

---

## ✨ Features

- **Enterprise-Grade UI & Aesthetics**: Designed with modern minimalist Swiss typographies, sleek dark mode panels, clean cards, fluid transitions, and subtle hover animations for a premium experience.
- **Client-Side Gemini AI Engine**: A fully serverless browser-native generative AI consultant and search engine. Enter your Gemini API Key directly in the UI settings, and the website becomes alive with live real-time advising and inventory generation!
- **Double-Resilient Offline Catalog Fallbacks**: Fully operational static backups. When no API Key is provided or when server connections are offline, the app dynamically routes through local mock data, ensuring a flawless presentation for portfolio showcases.
- **Firebase Firestore Ledger**: Booking records, approval states, and traveler customizer profiles are persisted in real-time to a secure Firestore database, guaranteeing seamless cross-session status updates.
- **Manager & Traveler Workspaces**: Flip instantly between the Traveler view (browse inventories, file requisitions, consult the AI advisor) and the Manager Suite (live audit compliance checks, policy violation warnings, booking approvals or rejections).

---

## 🚀 Running Locally

Ensure you have **Node.js** installed on your machine.

1. **Clone the repository** (if not already done) and navigate to the project directory:
   ```bash
   cd business-travel-&-expense-platform
   ```
2. **Install all necessary packages**:
   ```bash
   npm install
   ```
3. **Configure local environment variables**:
   - Create a `.env` file in the root directory (or copy `.env.example`).
   - Add your Gemini API Key to enable backend-proxy AI assistance locally:
     ```env
     GEMINI_API_KEY=your_gemini_api_key_here
     ```
4. **Boot the Vite dev server**:
   ```bash
   npm run dev
   ```
   *The application will successfully initialize at `http://localhost:3000`.*

---

## 📦 Deploying to GitHub Pages (Serverless)

This repository includes a pre-configured GitHub Actions workflow in `.github/workflows/deploy.yml` that compiles your Vite code and publishes the static bundle to **GitHub Pages** automatically on every push to `main` or `master` branches!

### Steps to Deploy:
1. **Initialize Git inside this project folder** (we have already done this locally!):
   ```bash
   git init
   git add .
   git commit -m "Initialize isolated Garde Travel platform repository"
   ```
2. **Create a new, empty repository on GitHub** (e.g., named `business-travel-&-expense-platform`).
3. **Link your local repository to GitHub and push your code**:
   ```bash
   git remote add origin https://github.com/your-username/your-repo-name.git
   git branch -M main
   git push -u origin main
   ```
4. **Configure GitHub Pages settings**:
   - On GitHub, go to your repository's **Settings** > **Pages**.
   - Under **Build and deployment** > **Source**, select **GitHub Actions**.
   - The workflow `.github/workflows/deploy.yml` will trigger automatically, build the static assets, and publish your premium showcase site!

### 🔑 Activating Live AI on your Deployed Site:
Once your site is live on GitHub Pages:
1. Open your live URL (e.g., `https://your-username.github.io/your-repo-name/`).
2. Go to the **Consult AI & Sandbox Tools** tab.
3. In the **Sandbox Tools: Profile Customizer** sidebar, locate the **Gemini API Key (GitHub Pages Serverless)** field.
4. Input your Gemini API Key and click **Sync Profile Settings**.
5. Your key is stored securely inside your browser's private `localStorage` (`garde_gemini_api_key`), enabling real-time direct Gemini queries for both the search strip and the consultation advisor chatbot!
