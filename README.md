# AegisFace: Adversary-Resistant Facial Recognition & Location-Aware Attendance

AegisFace is a premium, AI-powered face recognition application designed for seamless user registration, liveness detection, and automated attendance tracking. It features a modern, glassmorphism-inspired UI and a robust FastAPI backend.

## 🚀 Features

### User Features
- **Smart Registration**: Register with exactly 3 images for a robust face embedding.
- **Liveness Detection**: Integrated eye-blink verification to prevent spoofing using static images.
- **Face Login**: Secure recognition-based login with real-time similarity scoring.

### Administrative Features
- **Admin Authentication**: Secure registration and login for system administrators.
- **Premium Dashboard**: Real-time insights into system usage and attendance trends.
- **User Management**: Complete CRUD operations to view and manage registered users.
- **Attendance Insights**:
    - Weekly attendance metrics.
    - Daily activity charts.
    - Peak hour distribution analysis.
- **Data Export**: Export attendance logs to high-quality Excel files with premium formatting.
- **Location-Based Verification**: Students must be physically present at the **Reva University Admin Block** (200m radius) to mark attendance.

## 🛠️ Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Axios, React Webcam, Geolocation API.
- **Backend**: FastAPI, SQLAlchemy, PostgreSQL (pgvector + PostGIS), NumPy, PIL, OpenPyXL.
- **AI/ML**: EdgeFace for embeddings, MTCNN/Dlib for Blinkdetection and alignment.

## 🐳 Deployment with Docker

The easiest way to run the entire stack (Frontend, Backend, Database, and Nginx) is using Docker Compose.

1. **Build and start all services**:
   ```bash
   docker-compose up --build
   ```
2. **Access the application**:
   - Web App: [http://localhost](http://localhost)
   - API Docs: [http://localhost/api/docs](http://localhost/api/docs)

This setup uses **Nginx** as a reverse proxy and **Docker** for orchestration:
- **Nginx Reverse Proxy**: A dedicated `nginx/` directory with configuration that:
    - Serves React frontend static files efficiently.
    - Proxies all `/api/` requests to the FastAPI backend.
    - Handles large image uploads (up to 20MB) for face recognition.
- **Docker Orchestration**:
    - **`backend/Dockerfile`**: Containerizes the FastAPI application.
    - **`frontend/Dockerfile`**: Builds and prepares the React application.
    - **`docker-compose.yml`**: Seamlessly connects the **Database (pgvector)**, **Backend**, **Frontend**, and **Nginx**.

### Manual Setup (Alternative)

#### Prerequisites
- Python 3.9+
- Node.js & npm
- PostgreSQL with `pgvector` extension
- PostgreSQL with `PostGIS` extension

#### Installing `pgvector` on Windows (Manual)
Ensure C++ support in Visual Studio is installed and run **x64 Native Tools Command Prompt for VS** as administrator. Then run:
```powershell
set "PGROOT=C:\Program Files\PostgreSQL\16"  # Update path to your PG version
cd %TEMP%
git clone --branch v0.8.1 https://github.com/pgvector/pgvector.git
cd pgvector
nmake /F Makefile.win
nmake /F Makefile.win install
```

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Configure environment variables (DB URL, etc.) in `app/config.py` if necessary.
4. Run the backend server:
   ```bash
   uvicorn app.main:app --reload
   ```

### Frontend Setup
1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## 🖥️ Usage

1. **User Registration**: Visit `/register` to enroll your face. Blink 3 times when prompted for liveness verification.
2. **User Login / Attendance**: Visit `/login` to authenticate. The system will capture your face and **GPS location** simultaneously. Attendance is only recorded if you are within 200m of the Admin Block.
3. **Admin Portal**:
   - Register at `/admin/register`.
   - Login at `/admin/login`.
   - Access the full management suite at `/admin/dashboard`.

## 🛰️ Location Tracking (PostGIS)

The system uses **PostGIS** for precise geographical verification:
- **Reference Point**: Reva Admin Block (`13.1138, 77.6347`).
- **Geo-Fencing**: A 200-meter virtual boundary is enforced.
- **Strict Anti-Mocking**: 
    - **Automation Block**: Rejects attempts from automated browsers (`navigator.webdriver`).
    - **Accuracy Validation**: Rejects locations with "perfect" accuracy metrics (common in spoofing tools).
    - **Mandatory GPS**: Attendance is blocked if location services are disabled or permissions are denied.

## 🎨 Aesthetics
The application uses a **Premium Glassmorphism** design language:
- Dark Mode by default.
- Vibrant violet accent colors.
- Smooth micro-animations and responsive layouts.
- Modern "Outfit" typography.

## 🛡️ Security & Adversarial Defense

To ensure the system is resistant to **Adversarial Attacks** (subtle pixel modifications designed to fool AI), Face Meenu implements a multi-layered defense system.

### 🛡️ Built-in Defenses
The `EdgeFaceWrapper` implements **JPEG Compression** as its primary defense layer:
- **JPEG Compression (Quality 50)**: This is the most effective defense tested. 
    - **Why 50?**: Adversarial attacks rely on precise, high-frequency pixel patterns. At quality 50, the JPEG **quantization process** is aggressive enough to discard these subtle patterns (treating them as redundant noise) while still keeping the face perfectly recognizable to the model. Higher quality settings (like 70 or 80) preserve too much of the "poisoned" detail, making the defense less effective.
- **Experimental Defenses**: Gaussian blurring was tested and found to be less effective (0.77 vs 0.89 similarity); it remains an optional code snippet.

These defenses are **enabled by default** for all registration and login attempts.

### 🔍 Advanced Adversarial Audit
A powerful testing script in `backend/scripts/adversarial_test.py` provides a professional-grade security assessment tool.

#### Key Audit Features:
- **PGD Attack Implementation**: Uses **Projected Gradient Descent**, an iterative and far more potent attack than basic FGSM.
- **Improved Gradient Logic**: Corrected loss function (Negative Cosine Similarity) to properly maximize distance from the original embedding.
- **Defense Testing Mode**: A dedicated `--defense` flag to verify how well the system resists attacks.

#### Verification Results:
| Test ID | Method | Epsilon | Defense | Expected Similarity | Security Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **A1** | None | 0.0 | Enabled | > 0.90 | ✅ Secured |
| **A2** | PGD | 0.01 | Disabled | < 0.40 | ❌ Vulnerable |
| **A3** | **PGD** | **0.01** | **Enabled** | **> 0.85** | ✅ **Robust** |
| **A4** | PGD | 0.03 | Enabled | ~ 0.60 | ⚠️ Borderline |

> [!TIP]
> While both defenses work, **JPEG compression** provides a significantly higher similarity score (0.89 vs 0.77), making it the superior choice for maintaining recognition accuracy while staying secure.

#### How to Run Audit:
1. **Navigate to the root directory**:
   ```bash
   # Add backend to python path
   $env:PYTHONPATH += ";$PWD/backend" 
   ```
2. **Standard Test**:
   ```bash
   python backend/scripts/adversarial_test.py "path/to/image.jpg" --epsilon 0.01 --method pgd --defense
   ```

#### Options:
- `--epsilon`: Attack strength (standard range 0.001 to 0.05).
- `--method`: `fgsm` or `pgd` (Recommended).
- `--defense`: Toggles the built-in JPEG/Blur defense layers.

---
Developed with ❤️ by Meenu,Shashwath
