# AI Radiology Assistant — Public Scientific Research Website

**AI-assisted insight for medical imaging.**  
*Guiding Principle: AI assists. Radiologists decide.*

This repository contains the public-facing informational and research-engagement website for **AI Radiology Assistant**, built using the **Scientific Research Interface** design direction.

> **Important Clinical & Scope Notice:**  
> This website is an informational and professional-engagement interface only. It does **not** perform medical diagnosis, run AI model inference, store patient records, or accept patient-identifiable information (PHI). The future authenticated clinical-support application is planned as a separate development and validation phase.

---

## Pages Included

- **Home (`/`)** — Hero overview, maturity stages, imaging modality summary, workflow overview, and safety principles.
- **Technology (`/technology`)** — Interactive 6-stage pipeline architecture, task-specific model rationale, and proposed platform capabilities.
- **Imaging Areas (`/imaging-areas`)** — Dedicated scope and illustrative schematics for **X-ray** (initial prototype target), **CT**, **MRI**, **Mammography**, and **Ultrasound** (future exploration).
- **Image Quality & Enhancement (`/image-quality`)** — Standalone pre-analysis quality screening (resolution, Laplacian blur variance, Immerkær MAD noise σ, contrast/clipping) and deterministic enhancement (spatial denoising, CLAHE, brightness adjustment, non-destructive preview resizing). Preserves original files/metadata and separates implemented checks from planned DICOM/PACS placeholders.
- **How It Works (`/how-it-works`)** — 8-step end-to-end human-in-the-loop workflow and static conceptual review walkthrough.
- **Research & Validation (`/research-validation`)** — Dataset provenance, annotation standards, internal/external validation criteria, conceptual sensitivity/specificity/calibration reference charts, and explicit placeholder evidence registry.
- **About (`/about`)** — Project mission, phased roadmap, governance commitments, and team/advisory placeholder section.
- **Contact (`/contact`)** — Professional inquiry form for healthcare organizations, radiology professionals, research collaborators, and academic institutions, with explicit non-PHI warnings.
- **Sign In (`/sign-in`)** — Clean boundary gateway representing the future authenticated clinical portal.

---

## Tech Stack

- **React 19** + **TypeScript**
- **Vite** (build tool & dev server)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **React Router** (`react-router-dom`)
- **Lucide React** (`lucide-react`)

---

## Project Structure

```text
.
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── vite.config.ts
├── .gitignore
├── README.md
├── prompt.md
├── AI_Radiology_Assistant_Scientific_Research_Website_Prompt.md
└── src
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── types
    │   └── radiology.ts
    ├── data
    │   └── platformData.ts
    ├── components
    │   ├── layout
    │   │   ├── Navbar.tsx
    │   │   ├── Footer.tsx
    │   │   └── Layout.tsx
    │   ├── ui
    │   │   ├── ButtonLink.tsx
    │   │   ├── MedicalDisclaimerBanner.tsx
    │   │   ├── SectionHeader.tsx
    │   │   └── StatusBadge.tsx
    │   └── visuals
    │       ├── EvaluationConceptChart.tsx
    │       ├── MedicalScanVisual.tsx
    │       └── WorkflowDiagram.tsx
    └── pages
        ├── HomePage.tsx
        ├── TechnologyPage.tsx
        ├── ImagingAreasPage.tsx
        ├── HowItWorksPage.tsx
        ├── ResearchValidationPage.tsx
        ├── AboutPage.tsx
        ├── ContactPage.tsx
        ├── SignInPage.tsx
        └── NotFoundPage.tsx
```

---

## Installation & Development

### Prerequisites

- **Node.js** (LTS recommended, v20+)
- **npm** (included with Node.js)

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`) in your browser.

### 3. Type-Check and Build for Production

```bash
npm run build
```

This runs `tsc -b` followed by `vite build`, outputting static assets to `dist/`.

### 4. Preview Production Build Locally

```bash
npm run preview
```

### 5. Optional Python FastAPI Backend (Image Quality & Gemini Vision)

You can start both the FastAPI backend (`http://127.0.0.1:8001`) and Vite frontend (`http://localhost:5174`) together with:

```powershell
powershell -ExecutionPolicy Bypass -File .\start-dev.ps1
```

Or run the backend manually:

```bash
cd backend
python -m uvicorn app.main:app --reload --port 8001
```

Run backend tests:

```bash
cd backend
python -m unittest discover -s tests -v
```

---

## Repository Hygiene & Image Attribution

- Never commit medical imaging datasets, `.dcm` / `.nii` files, or patient-identifiable data (`.gitignore` excludes common imaging and dataset paths).
- Reference radiology images in `public/images/radiology/` are genuine, de-identified open educational medical scans sourced from the U.S. National Library of Medicine [NIH Open-i / MedPix](https://openi.nlm.nih.gov/) archive (`MPX2663`, `MPX1271`, `MPX1957`, `MPX1595`, `MPX2172`, `MPX2044`), with explicit author and record attribution displayed alongside each scan.
