import os
import time
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
import shutil

# --- Configuration ---
UPLOAD_DIR = "uploads"
OUTPUT_DIR = "outputs"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

app = FastAPI(title="SAM 3D Inference Server")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Mock Model Loading ---
print("Initializing SAM 3D Models...")
# In a real setup, you would load models here:
# 1. Text-to-Image (SDXL or similar)
# 2. SAM 3D Body / Object Reconstructor
print("✔ Models Loaded (Mock)")

class TextRequest(BaseModel):
    prompt: str
    style: str = "realistic"

@app.get("/")
def health_check():
    return {"status": "online", "backend": "SAM-3D-v1.0"}

@app.post("/generate/text")
async def generate_text_to_3d(request: TextRequest):
    """
    Flow for Text-to-3D:
    1. Text -> Image (Stable Diffusion / DeepFloyd IF)
    2. Image -> 3D (SAM 3D Reconstruction)
    """
    print(f"[Text-to-3D] Processing prompt: {request.prompt}")
    
    # Simulate processing time
    time.sleep(2)
    
    # Mock Result
    # In real logic:
    # image = txt2img_pipe(request.prompt).images[0]
    # mesh = sam3d_model(image)
    # mesh.export("outputs/result.glb")
    
    return {
        "success": True, 
        "url": "https://modelviewer.dev/shared-assets/models/Astronaut.glb",
        "message": "Generated from text via SAM 3D pipeline"
    }

import base64

class ImageRequest(BaseModel):
    image: str # Base64 string

@app.post("/generate/image")
async def generate_image_to_3d(request: ImageRequest):
    """
    Flow for Image-to-3D (Meta SAM 3D Body/Objects):
    1. Receive Base64 Image
    2. Decode & Save
    3. Auto-segment & Reconstruct (SAM 3D)
    4. Export GLB
    """
    print(f"[Image-to-3D] Received Base64 Image data")
    
    try:
        # Decode Base64
        if "base64," in request.image:
            header, encoded = request.image.split(",", 1)
        else:
            encoded = request.image
            
        data = base64.b64decode(encoded)
        filename = f"upload_{int(time.time())}.png"
        file_path = os.path.join(UPLOAD_DIR, filename)
        
        with open(file_path, "wb") as f:
            f.write(data)
            
        print(f"saved image to {file_path}")

        # Simulate inference
        print("Running SAM 3D Inference...")
        time.sleep(3)
        
        # Mock Result
        # In real logic:
        # result_glb = sam3d_inference(file_path)
        # return FileResponse(result_glb)
        
        return {
            "success": True, 
            "url": "https://modelviewer.dev/shared-assets/models/Astronaut.glb", 
            "message": "Reconstructed 3D model from image"
        }
    except Exception as e:
        print(f"Error processing image: {e}")
        raise HTTPException(status_code=500, detail="Failed to process image")


if __name__ == "__main__":
    import uvicorn
    print("Starting Inference Server on Port 8000...")
    uvicorn.run(app, host="0.0.0.0", port=8000)
