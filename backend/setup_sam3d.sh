#!/bin/bash
echo "Installing Dependencies for SAM 3D & Shap-E..."

# 1. Install System Dependencies (if needed, mostly assumed installed)
# brew install python3 git 

# 2. Install Python Libraries
pip3 install torch torchvision --index-url https://download.pytorch.org/whl/cu118
pip3 install git+https://github.com/facebookresearch/segment-anything.git
pip3 install git+https://github.com/facebookresearch/sam-3d-body.git
pip3 install diffusers transformers accelerate scipy
pip3 install trimesh uvicorn fastapi python-multipart

echo "Dependencies installed. You can now run 'python3 backend/inference.py'"
