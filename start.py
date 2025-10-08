#!/usr/bin/env python
"""
Startup script for LightRAG server on Render.
This handles the proper initialization and running of the server.
"""

import os
import sys
import uvicorn
from pathlib import Path

# Add the project directory to the Python path
project_dir = Path(__file__).resolve().parent
sys.path.insert(0, str(project_dir))

# Import the FastAPI application factory
from lightrag.api.lightrag_server import get_application

if __name__ == "__main__":
    # Get port from environment variable (Render provides this)
    port = int(os.environ.get("PORT", 9621))
    host = os.environ.get("HOST", "0.0.0.0")

    print(f"Starting LightRAG server on {host}:{port}")

    # Create the application instance
    app = get_application()
    # Run the server with uvicorn
    uvicorn.run(
        app,
        host=host,
        port=port,
        log_level="info",
        access_log=True,
        workers=1  # Single worker for Render free tier
    )