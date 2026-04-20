import requests
import os
import mimetypes

url = "http://127.0.0.1:8188/upload/image"
test_file = "G:\\sneha22\\pr\\comfy_app\\backend\\uploads\\62a08d34-f10d-4c4d-ab06-ca638177cdd6.png"

mime_type, _ = mimetypes.guess_type(test_file)
if not mime_type:
    mime_type = "image/png"

with open(test_file, "rb") as f:
    files = {"image": (os.path.basename(test_file), f, mime_type)}
    print(f"Uploading files dict: {files}")
    response = requests.post(url, files=files)

print("Upload status:", response.status_code)
print("Upload response:", response.json())

res_name = response.json()["name"]
expected_path = "G:\\comfyredo\\ComfyUI_Stable_A100\\ComfyUI\\input\\" + res_name
print(f"File exists at {expected_path}: {os.path.exists(expected_path)}")
