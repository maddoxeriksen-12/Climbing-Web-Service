"""
WSGI configuration for LightRAG application.
This exposes the ASGI/WSGI application for deployment.
"""

import os
import sys
from pathlib import Path

# Add the project directory to the Python path
project_dir = Path(__file__).resolve().parent
sys.path.insert(0, str(project_dir))

# Import the FastAPI application
from lightrag.api.lightrag_server import app

# For Gunicorn with Uvicorn workers (needed for FastAPI/async)
application = app

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)