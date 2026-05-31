import os
import json
import asyncio
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from models import ResearchRequest, HealthResponse
from agents import research_graph

app = FastAPI(
    title="ResearchMind API",
    description="Multi-Agent Research Assistant Backend running on FastAPI and LangGraph",
    version="1.0.0"
)

# CORS Configuration
# Standard setup allowing local development Next.js app to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health", response_model=HealthResponse)
async def health_check():
    """
    Health check endpoint for container platforms (like Railway) to verify server status.
    """
    return HealthResponse(status="healthy", version="1.0.0")

async def research_stream_generator(topic: str):
    """
    Async generator that executes the LangGraph workflow step by step and yields
    SSE (Server-Sent Events) formatted strings to the frontend.
    """
    try:
        # Step 1: Start Workflow
        yield f"data: {json.dumps({'event': 'start', 'message': 'Dispatched ResearchMind multi-agent workflow...'})}\n\n"
        await asyncio.sleep(0.5)

        # Emit search agent start
        yield f"data: {json.dumps({'event': 'search_start', 'message': 'Search Agent: Querying Tavily Search API for relevant web sources...'})}\n\n"

        # Execute LangGraph asynchronously
        async for output in research_graph.astream({"topic": topic}):
            for node_name, state_update in output.items():
                if node_name == "search_agent":
                    results = state_update.get("search_results", [])
                    yield f"data: {json.dumps({'event': 'search_complete', 'message': f'Search Agent: Found {len(results)} sources.', 'data': results})}\n\n"
                    # Start Analyst Agent
                    yield f"data: {json.dumps({'event': 'analyze_start', 'message': 'Analyst Agent: Parsing source details and identifying key patterns...'})}\n\n"
                    await asyncio.sleep(0.5)
                
                elif node_name == "analyst_agent":
                    yield f"data: {json.dumps({'event': 'analyze_complete', 'message': 'Analyst Agent: Source analysis successfully compiled.'})}\n\n"
                    # Start Writer Agent
                    yield f"data: {json.dumps({'event': 'write_start', 'message': 'Writer Agent: Composing markdown research report with inline citations...'})}\n\n"
                    await asyncio.sleep(0.5)
                
                elif node_name == "writer_agent":
                    report = state_update.get("report", "")
                    citations = state_update.get("citations", [])
                    yield f"data: {json.dumps({'event': 'write_complete', 'message': 'Writer Agent: Report synthesized.', 'data': {'report': report, 'citations': citations}})}\n\n"
                    await asyncio.sleep(0.5)
        
        # Complete Workflow
        yield f"data: {json.dumps({'event': 'complete', 'message': 'Research task completed successfully!'})}\n\n"
        
    except Exception as e:
        print(f"Error in research streaming event loop: {e}")
        yield f"data: {json.dumps({'event': 'error', 'message': f'Internal Server Error: {str(e)}'})}\n\n"

@app.post("/research")
async def conduct_research(request: ResearchRequest):
    """
    POST endpoint to start research on a topic.
    Returns a stream of Server-Sent Events containing progress states and the final report.
    """
    topic = request.topic.strip()
    if not topic:
        raise HTTPException(status_code=400, detail="Research topic cannot be empty")
        
    print(f"Received research request for: '{topic}'")
    return StreamingResponse(
        research_stream_generator(topic),
        media_type="text/event-stream"
    )

if __name__ == "__main__":
    import uvicorn
    # Read optional port from environment or default to 8000
    port = int(os.getenv("PORT", 8000))
    print(f"Starting uvicorn server on port {port}...")
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
