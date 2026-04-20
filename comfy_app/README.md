# ComfyUI Workflow Orchestrator

A clean, modern React + FastAPI application to execute ComfyUI workflows without touching the source JSON files directly.

## Requirements
- Python 3.9+
- Node.js 18+
- An existing ComfyUI server instance running locally with the necessary Models/Checkpoints downloaded.

## Folders
- `backend/`: FastAPI Python backend for orchestrating API requests to the ComfyUI server, uploading images, and downloading generated results.
- `frontend/`: Vite + React webapp that provides the user interface.

## Setup Instructions

### 1. Backend Setup

1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd config_app/backend
   ```
2. Create and activate a python virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   .\venv\Scripts\activate  # Windows
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the backend Server:
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```
   *Note: Ensure your ComfyUI server is running locally on port 8188 before starting.*

### 2. Frontend Setup

1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd config_app/frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open the printed localhost URL (usually `http://localhost:5173`) in your browser to view the application!

## Configuration

By default, the backend expects the ComfyUI server to be running on `http://127.0.0.1:8188`.
If you need to change this, you can set the `COMFYUI_URL` environment variable or edit `backend/config.py`:
```python
COMFYUI_URL = os.getenv("COMFYUI_URL", "http://127.0.0.1:8188")
```

## How Pathing and Workflows Work

The original `.json` workflows exported from ComfyUI are stored in `backend/workflows/`.
When you submit a job via the UI:
1. The backend uploads your images to ComfyUI (they get placed in `ComfyUI/input`).
2. The backend dynamically copies the source `.json` workflow and replaces specific parameter nodes with the new filenames and prompts dynamically via `backend/workflow_patcher.py`.
3. The modified workflow is sent directly through the ComfyUI API `/api/prompt`.
4. The backend polls until generation finishes, then downloads the artifacts to `backend/outputs/` with timestamped file names.

## Troubleshooting

- **Image Generates but errors before displaying UI**: Make sure `ComfyUI/output` has read access, and the backend was able to download the images via `/view`.
- **Backend Error: Connection Refused**: Verify ComfyUI is up and running on port 8188.
- **Node ID mismatch**: If you update the ComfyUI JSON files from the WebUI, make sure the input load image node IDs continue to match the IDs mapped inside `backend/workflow_patcher.py`.
