from pydantic import BaseModel
from typing import List, Dict, Any, Optional

class ResearchRequest(BaseModel):
    """
    Schema for the research request input.
    """
    topic: str

class HealthResponse(BaseModel):
    """
    Schema for the health check endpoint response.
    """
    status: str
    version: str
