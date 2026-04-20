import requests
import json
import os

url = "http://127.0.0.1:8188/upload/image"

# Create a dummy image
img_path = "test_dummy.png"
with open(img_path, "wb") as f:
    f.write(b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\nIDATx\x9cc\x00\x01\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82')

files = {"image": ("test_dummy.png", open(img_path, "rb"), "image/png")}
response = requests.post(url, files=files)
print("Upload status:", response.status_code)
print("Upload response:", response.json())

# Check where it went
expected_path = "G:\\comfyredo\\ComfyUI_Stable_A100\\ComfyUI\\input\\test_dummy.png"
print(f"File exists at {expected_path}: {os.path.exists(expected_path)}")
