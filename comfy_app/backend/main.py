import os
import json
import uuid
import time
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil

from config import WORKFLOW_DIR, UPLOAD_DIR, OUTPUT_DIR, COMFYUI_URL
from comfy_api import upload_image_to_comfy, submit_prompt, poll_for_completion, extract_output_filenames, download_output_file
from workflow_patcher import patch_color_workflow, patch_garment_workflow, patch_premium_garment_workflow, patch_upscale_workflow, patch_faceswap_workflow

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/outputs", StaticFiles(directory=str(OUTPUT_DIR)), name="outputs")

@app.get("/api/health")
def health_check():
    return {"status": "healthy"}

@app.get("/api/config")
def get_config():
    return {"comfyui_url": COMFYUI_URL}

def save_upload_locally(file: UploadFile) -> str:
    ext = os.path.splitext(file.filename)[1]
    unique_name = f"{uuid.uuid4()}{ext}"
    safe_path = os.path.join(UPLOAD_DIR, unique_name)
    with open(safe_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    return safe_path

def execute_comfy_workflow(workflow_json: dict) -> list[str]:
    print("Submitting workflow to ComfyUI...")
    prompt_id = submit_prompt(workflow_json)
    history_item = poll_for_completion(prompt_id)
    output_files = extract_output_filenames(history_item)
    
    local_output_urls = []
    print(f"Extracted outputs: {output_files}")
    for idx, out_file in enumerate(output_files):
        timestamp = int(time.time())
        ext = os.path.splitext(out_file["filename"])[1]
        unique_filename = f"output_{timestamp}_{idx}{ext}"
        local_dest = os.path.join(OUTPUT_DIR, unique_filename)
        
        download_output_file(out_file, local_dest)
        local_output_urls.append(f"/outputs/{unique_filename}")
        
    return local_output_urls


@app.post("/api/workflow/color")
async def color_workflow(base_image: UploadFile = File(...), color: str = Form(...)):
    try:
        local_base_path = save_upload_locally(base_image)
        comfy_base_name = upload_image_to_comfy(local_base_path)

        with open(os.path.join(WORKFLOW_DIR, "cloth change api rohan.json"), "r", encoding="utf-8") as f:
            workflow_json = json.load(f)

        patched_workflow = patch_color_workflow(workflow_json, comfy_base_name, color)
        output_urls = execute_comfy_workflow(patched_workflow)
        
        return {
            "success": True,
            "original": comfy_base_name, # Note: It would be better to return the local preview URL if needed
            "generated": output_urls[0] if output_urls else None,
            "workflow": "color"
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/workflow/garment")
async def garment_workflow(base_image: UploadFile = File(...), garment_image: UploadFile = File(...), description: str = Form("")):
    try:
        local_base_path = save_upload_locally(base_image)
        local_garm_path = save_upload_locally(garment_image)
        
        comfy_base_name = upload_image_to_comfy(local_base_path)
        comfy_garm_name = upload_image_to_comfy(local_garm_path)

        with open(os.path.join(WORKFLOW_DIR, "pr team.json"), "r", encoding="utf-8") as f:
            workflow_json = json.load(f)

        patched_workflow = patch_premium_garment_workflow(workflow_json, comfy_base_name, comfy_garm_name, description)
        output_urls = execute_comfy_workflow(patched_workflow)
        
        return {
            "success": True,
            "original": comfy_base_name,
            "garment": comfy_garm_name,
            "generated": output_urls[0] if output_urls else None,
            "workflow": "garment"
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/workflow/upscale")
async def upscale_workflow(image: UploadFile = File(...)):
    try:
        local_image_path = save_upload_locally(image)
        comfy_image_name = upload_image_to_comfy(local_image_path)

        with open(os.path.join(WORKFLOW_DIR, "upapi.json"), "r", encoding="utf-8") as f:
            workflow_json = json.load(f)

        patched_workflow = patch_upscale_workflow(workflow_json, comfy_image_name)
        output_urls = execute_comfy_workflow(patched_workflow)
        
        return {
            "success": True,
            "original": comfy_image_name,
            "upscaled": output_urls[0] if output_urls else None,
            "workflow": "upscale"
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/workflow/faceswap")
async def faceswap_workflow(source_face_image: UploadFile = File(...), target_body_image: UploadFile = File(...)):
    try:
        local_source_path = save_upload_locally(source_face_image)
        local_target_path = save_upload_locally(target_body_image)
        
        comfy_source_name = upload_image_to_comfy(local_source_path)
        comfy_target_name = upload_image_to_comfy(local_target_path)

        with open(os.path.join(WORKFLOW_DIR, "rohan faceswapapi.json"), "r", encoding="utf-8") as f:
            workflow_json = json.load(f)

        patched_workflow = patch_faceswap_workflow(workflow_json, comfy_source_name, comfy_target_name)
        output_urls = execute_comfy_workflow(patched_workflow)
        
        return {
            "success": True,
            "source": comfy_source_name,
            "target": comfy_target_name,
            "generated": output_urls[0] if output_urls else None,
            "workflow": "faceswap"
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
