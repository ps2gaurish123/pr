import os
from comfy_api import upload_image_to_comfy

# Create dummy image
img_path = "test_upload_diag.png"
with open(img_path, "wb") as f:
    f.write(b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\nIDATx\x9cc\x00\x01\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82')

print("Starting upload via comfy_api...")
res = upload_image_to_comfy(img_path)
print("Upload returned:", res)

expected_path = "G:\\comfyredo\\ComfyUI_Stable_A100\\ComfyUI\\input\\" + res
print(f"File exists at {expected_path}: {os.path.exists(expected_path)}")
