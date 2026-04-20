import requests
import time
import json
from config import COMFYUI_URL, OUTPUT_DIR
import uuid
from typing import List

import os

def upload_image_to_comfy(file_path: str, subfolder: str = "") -> str:
    print(f"Uploading {file_path} to ComfyUI...")
    with open(file_path, "rb") as f:
        # Pass the basename explicitly to prevent directory traversal issues or path corruption
        files = {"image": (os.path.basename(file_path), f)}
        data = {}
        if subfolder:
            data["subfolder"] = subfolder
        response = requests.post(f"{COMFYUI_URL}/upload/image", files=files, data=data)
    response.raise_for_status()
    res_data = response.json()
    
    # If subfolder is used, ComfyUI needs it prefixed in the image node, e.g. "subfolder/name.png"
    # But for our simple case, subfolder is empty, so we just return name.
    if subfolder:
        return f"{subfolder}/{res_data['name']}"
    return res_data["name"]

def submit_prompt(workflow_json: dict) -> str:
    client_id = str(uuid.uuid4())
    payload = {
        "prompt": workflow_json,
        "client_id": client_id
    }
    print(f"Submitting prompt with client_id: {client_id}")
    response = requests.post(f"{COMFYUI_URL}/prompt", json=payload)
    response.raise_for_status()
    res_data = response.json()
    return res_data["prompt_id"]

def get_history(prompt_id: str) -> dict:
    response = requests.get(f"{COMFYUI_URL}/history/{prompt_id}")
    response.raise_for_status()
    return response.json()

def poll_for_completion(prompt_id: str, timeout: int = 300, interval: int = 2) -> dict:
    start_time = time.time()
    print(f"Polling for completion of prompt {prompt_id}...")
    while time.time() - start_time < timeout:
        history = get_history(prompt_id)
        if prompt_id in history:
            print("Prompt completed!")
            return history[prompt_id]
        time.sleep(interval)
    raise Exception("Timeout waiting for ComfyUI generation to complete.")

def extract_output_filenames(history_item: dict) -> List[dict]:
    outputs = history_item.get("outputs", {})
    results = []
    for node_id, node_output in outputs.items():
        if "images" in node_output:
            for image in node_output["images"]:
                results.append({
                    "filename": image.get("filename"),
                    "subfolder": image.get("subfolder", ""),
                    "type": image.get("type", "output")
                })
    return results

def download_output_file(image_info: dict, local_destination_path: str):
    filename = image_info["filename"]
    subfolder = image_info["subfolder"]
    img_type = image_info["type"]
    
    url = f"{COMFYUI_URL}/view?filename={filename}&subfolder={subfolder}&type={img_type}"
    print(f"Downloading from {url}")
    response = requests.get(url)
    response.raise_for_status()
    
    with open(local_destination_path, "wb") as f:
        f.write(response.content)
    print(f"Saved output to {local_destination_path}")
