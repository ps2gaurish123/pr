import copy

def patch_color_workflow(workflow_json: dict, uploaded_base_image_name: str, selected_color: str) -> dict:
    workflow = copy.deepcopy(workflow_json)
    
    # 1. Patch base image (Node 76)
    if "76" in workflow and "inputs" in workflow["76"]:
        workflow["76"]["inputs"]["image"] = uploaded_base_image_name

    # 2. Patch node 135 prompt dynamically
    if "135" in workflow and "inputs" in workflow["135"]:
        prompt_text = workflow["135"]["inputs"].get("text", "")
        # Very specific replacements as requested:
        new_prompt_text = prompt_text.replace("plain light blue kurta", f"plain {selected_color} kurta")
        new_prompt_text = new_prompt_text.replace(
            "Replace the background with a clean solid white background.", 
            "Use the input image as the base. Extract the person completely and isolate the subject. Remove ALL background elements including objects, props, shadows, lighting equipment, furniture, textures, and environment. Do not retain any part of the original scene."
        )
        new_prompt_text += "\n\nCRITICAL: Keep lighting of the original image exactly as it is. Do not change the overall lighting, contrast, or shadows."
        workflow["135"]["inputs"]["text"] = new_prompt_text
        
    return workflow

def patch_garment_workflow(workflow_json: dict, uploaded_base_image_name: str, uploaded_garment_image_name: str, description: str = "") -> dict:
    workflow = copy.deepcopy(workflow_json)

    # 1. Patch base image (Node 76)
    if "76" in workflow and "inputs" in workflow["76"]:
        workflow["76"]["inputs"]["image"] = uploaded_base_image_name

    # 2. Patch garment image (Node 81)
    if "81" in workflow and "inputs" in workflow["81"]:
        workflow["81"]["inputs"]["image"] = uploaded_garment_image_name

    # 3. Append garment description, lighting constraints, and BG removal (Node 135)
    if "135" in workflow and "inputs" in workflow["135"]:
        prompt_text = workflow["135"]["inputs"].get("text", "")
        lighting_constraint = "\n\nCRITICAL: Keep lighting of the original image exactly as it is. Do not change the overall lighting, contrast, or shadows."
        bg_removal = "\n\nCRITICAL BACKGROUND INSTRUCTION: Use the input image as the base. Extract the person completely and isolate the subject. Remove ALL background elements including objects, props, shadows, lighting equipment, furniture, textures, and environment. Do not retain any part of the original scene."
        
        base_additions = lighting_constraint + bg_removal
        
        if description:
            workflow["135"]["inputs"]["text"] = f"{prompt_text}{base_additions}\n\n[USER GARMENT DESCRIPTION]\n{description}"
        else:
            workflow["135"]["inputs"]["text"] = f"{prompt_text}{base_additions}"

    return workflow

def patch_premium_garment_workflow(workflow_json: dict, uploaded_base_image_name: str, uploaded_garment_image_name: str, description: str = "") -> dict:
    workflow = copy.deepcopy(workflow_json)

    # 1. Patch base image (Node 143)
    if "143" in workflow and "inputs" in workflow["143"]:
        workflow["143"]["inputs"]["image"] = uploaded_base_image_name

    # 2. Patch garment image (Node 172)
    if "172" in workflow and "inputs" in workflow["172"]:
        workflow["172"]["inputs"]["image"] = uploaded_garment_image_name

    # 3. Append garment description and constraints (Node 167:118)
    if "167:118" in workflow and "inputs" in workflow["167:118"]:
        prompt_text = workflow["167:118"]["inputs"].get("prompt", "")
        lighting_constraint = "\n\nCRITICAL: Keep lighting of the original image exactly as it is. Do not change the overall lighting, contrast, or shadows."
        bg_removal = "\n\nCRITICAL BACKGROUND INSTRUCTION: Use the input image as the base. Extract the person completely and isolate the subject. Remove ALL background elements including objects, props, shadows, lighting equipment, furniture, textures, and environment. Do not retain any part of the original scene."
        
        base_additions = lighting_constraint + bg_removal
        
        if description:
            workflow["167:118"]["inputs"]["prompt"] = f"{prompt_text}{base_additions}\n\n[USER GARMENT DESCRIPTION]\n{description}"
        else:
            workflow["167:118"]["inputs"]["prompt"] = f"{prompt_text}{base_additions}"

    return workflow

def patch_upscale_workflow(workflow_json: dict, uploaded_input_image_name: str) -> dict:
    workflow = copy.deepcopy(workflow_json)

    # In upapi.json, node 1 is the image to be upscaled.
    # Node 6 is used as the comparative before image for the ImageCompare node.
    # We should set both to the input image name so that the comparison slider shows the original VS the upscaled explicitly.
    
    # 1. Patch node 1
    if "1" in workflow and "inputs" in workflow["1"]:
        workflow["1"]["inputs"]["image"] = uploaded_input_image_name

    # 2. Patch node 6 (comparative input)
    if "6" in workflow and "inputs" in workflow["6"]:
        workflow["6"]["inputs"]["image"] = uploaded_input_image_name

    return workflow

def patch_faceswap_workflow(workflow_json: dict, uploaded_source_face_name: str, uploaded_target_body_name: str) -> dict:
    workflow = copy.deepcopy(workflow_json)

    # Node 121: image 1 or 2 (source face usually)
    if "121" in workflow and "inputs" in workflow["121"]:
        workflow["121"]["inputs"]["image"] = uploaded_source_face_name

    # Node 151: target body image
    if "151" in workflow and "inputs" in workflow["151"]:
        workflow["151"]["inputs"]["image"] = uploaded_target_body_name

    # Node 107: Positive Prompt
    if "107" in workflow and "inputs" in workflow["107"]:
        prompt_text = workflow["107"]["inputs"].get("text", "")
        workflow["107"]["inputs"]["text"] = prompt_text + "\n\nCRITICAL: Keep lighting of the original image exactly as it is. Do not change the overall lighting, contrast, or shadows."

    return workflow
