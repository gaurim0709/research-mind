import os
import httpx
import google.generativeai as genai
from typing import TypedDict, List, Dict, Any
from langgraph.graph import StateGraph, START, END

# Define the Agent State
class ResearchState(TypedDict):
    """
    State representing the data flowing through the LangGraph workflow.
    """
    topic: str
    search_results: List[Dict[str, str]]
    analysis: str
    report: str
    citations: List[Dict[str, Any]]

# Configure Gemini Model
def get_gemini_model():
    """
    Initializes and returns the Gemini model if the API key is configured.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return None
    try:
        genai.configure(api_key=api_key)
        return genai.GenerativeModel("gemini-2.5-flash")
    except Exception as e:
        print(f"Error configuring Gemini SDK: {e}")
        return None

# Web Search helper utilizing Tavily Search API
async def search_tavily(query: str) -> List[Dict[str, str]]:
    """
    Queries Tavily Search API to get relevant web sources for a query.
    If no key is configured, returns mock search results.
    """
    api_key = os.getenv("TAVILY_API_KEY")
    if not api_key:
        print("Tavily API key not found. Using mock search results.")
        return [
            {
                "title": f"The Evolution of {query} in Modern Society",
                "url": "https://example.com/evolution-of-topic",
                "content": f"A comprehensive look at {query}. Shows that modern paradigms require digital infrastructure and collaborative systems."
            },
            {
                "title": f"Critical Analysis and Key Trends on {query}",
                "url": "https://example.com/trends-and-analysis",
                "content": f"Recent studies highlight the rapid adoption of {query}. Key performance indicators suggest a 45% increase in efficiency."
            },
            {
                "title": f"Addressing Challenges and Debates in {query}",
                "url": "https://example.com/challenges-and-debates",
                "content": f"Controversies surround the implementation of {query}, specifically regarding ethics, access equity, and security guidelines."
            },
            {
                "title": f"Future Outlook: What lies ahead for {query}",
                "url": "https://example.com/future-outlook",
                "content": f"Forecasts indicate that {query} will integrate deeply with global workflows, enabling real-time adaptive feedback loops."
            }
        ]

    url = "https://api.tavily.com/search"
    payload = {
        "api_key": api_key,
        "query": query,
        "search_depth": "basic",
        "max_results": 6
    }
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(url, json=payload, timeout=12.0)
            response.raise_for_status()
            data = response.json()
            results = data.get("results", [])
            # Map results to uniform format
            mapped = []
            for r in results:
                mapped.append({
                    "title": r.get("title", "Untitled Source"),
                    "url": r.get("url", ""),
                    "content": r.get("content", "")
                })
            return mapped
    except Exception as e:
        print(f"Error calling Tavily Search API: {e}. Falling back to mock data.")
        return [
            {
                "title": "Tavily Search API Fallback",
                "url": "https://tavily.com",
                "content": f"Failed to retrieve web searches for '{query}'. This is a fallback message."
            }
        ]

# Agent 1 Node: Search Agent
async def search_agent_node(state: ResearchState) -> Dict[str, Any]:
    """
    Search Agent Node. Receives topic, queries Tavily, and returns results list.
    """
    print(f"[Search Agent] Starting search for: {state['topic']}")
    results = await search_tavily(state["topic"])
    print(f"[Search Agent] Found {len(results)} sources.")
    return {"search_results": results}

# Agent 2 Node: Analyst Agent
async def analyst_agent_node(state: ResearchState) -> Dict[str, Any]:
    """
    Analyst Agent Node. Evaluates search results and extracts insights.
    """
    topic = state["topic"]
    results = state["search_results"]
    print(f"[Analyst Agent] Analyzing {len(results)} sources for: {topic}")
    
    # Format sources for Gemini context
    formatted_sources = ""
    for idx, r in enumerate(results, 1):
        formatted_sources += f"[{idx}] {r['title']}\nURL: {r['url']}\nSnippet: {r['content']}\n\n"
        
    model = get_gemini_model()
    if not model:
        print("[Analyst Agent] Gemini key not set or failed to load. Generating mock analysis.")
        mock_analysis = f"""
### Background & Context
The topic of '{topic}' has garnered significant interest. Historical context suggests that recent technological breakthroughs have accelerated interest, leading to rapid integration across diverse sectors.

### Key Findings & Insights
1. **Accelerated Progress**: Initial sources [1] and [2] showcase a high correlation between digital adaptation and operational excellence.
2. **Infrastructure Requirements**: Integrating systems requires robust standards and security frameworks [2, 4].
3. **Productivity Multipliers**: Organizations report positive outcomes in task execution speed.

### Controversies & Challenges
- **Equity and Bias**: Critics argue that accessibility remains a bottleneck [3].
- **Standardization**: Lack of global regulatory frameworks continues to divide opinions.
"""
        return {"analysis": mock_analysis}
        
    prompt = f"""
You are a senior analyst. Analyze the following search results for the topic: "{topic}".
Your goal is to extract key insights, identify patterns, and create a structured analysis covering:
1. Background & Context
2. Key Findings & Insights
3. Controversies, Discussions, or Challenges

Keep it concise and objective. Refer to the sources using their list index (e.g. Source [1], Source [2], etc. corresponding to the order they appear).

Search Results:
{formatted_sources}
"""
    try:
        response = model.generate_content(prompt)
        return {"analysis": response.text}
    except Exception as e:
        print(f"[Analyst Agent] Gemini call failed: {e}. Generating fallback mock analysis.")
        return {"analysis": f"Error during Gemini analysis. Please check your GEMINI_API_KEY configuration. Details: {str(e)}"}

# Agent 3 Node: Writer Agent
async def writer_agent_node(state: ResearchState) -> Dict[str, Any]:
    """
    Writer Agent Node. Synthesizes findings into a markdown report with citations.
    """
    topic = state["topic"]
    analysis = state["analysis"]
    results = state["search_results"]
    print(f"[Writer Agent] Writing report for: {topic}")
    
    # Map citations list to format required by UI
    citations = []
    for idx, r in enumerate(results, 1):
        citations.append({
            "index": idx,
            "title": r.get("title", "Source"),
            "url": r.get("url", "")
        })
        
    # Format sources for Gemini context
    formatted_sources = ""
    for idx, r in enumerate(results, 1):
        formatted_sources += f"[{idx}] {r['title']}\nURL: {r['url']}\nSnippet: {r['content']}\n\n"
        
    model = get_gemini_model()
    if not model:
        print("[Writer Agent] Gemini key not set or failed to load. Generating mock report.")
        mock_report = f"""# Research Report: {topic}

## Executive Summary
This report analyzes the core trends and discussions surrounding **{topic}**, utilizing key insights synthesized from recent web sources.

## Context & Background
Historically, {topic} has evolved from a niche concept to a critical component of modern strategies. Driven by recent technological advancements, industry leaders and researchers alike are exploring its long-term benefits [1].

## Key Findings
Analysis of current web data yields several important insights:
* **System Optimization**: Implementations have shown significant performance spikes in operational metrics [2].
* **Resource Integration**: Successful deployment depends on cross-functional alignment and clear protocols [1][4].
* **Security Standards**: Enhancing digital security measures remains a top priority during onboarding phases [3].

## Challenges & Controversies
Despite positive projections, several challenges persist:
* **Access Disparity**: Equity in access continues to trigger discussions across different regions [3].
* **Ethical Integration**: Developing comprehensive oversight guidelines remains an active topic of research [3].

## Conclusion
In conclusion, {topic} represents a high-potential vector for growth, although addressing regulatory, access, and security concerns will be essential for sustainable progress [4].
"""
        return {"report": mock_report, "citations": citations}

    prompt = f"""
You are a professional science and technology writer. Synthesize a clean, detailed research report (400-600 words) in Markdown format for the topic: "{topic}".
Use the following Analyst findings and original sources to draft your report:

Analyst Findings:
{analysis}

Original Sources:
{formatted_sources}

Requirements:
1. Write a professional report with a clear title (H1, using `# Title`), introduction, body sections with descriptive subheadings (H2, using `## Subheading`), and a conclusion.
2. Use markdown formatting (bold, lists, etc.) for readability.
3. Critically, you MUST insert inline citations using square brackets like [1], [2] to cite the original sources. Use the numbers that correspond exactly to the indices of the original sources.
4. Do NOT include a "References" or "Citations" section in the markdown itself; the system will display references separately. Focus only on the report body content.
5. Keep it engaging, clear, and between 400 and 600 words.
"""
    try:
        response = model.generate_content(prompt)
        return {"report": response.text, "citations": citations}
    except Exception as e:
        print(f"[Writer Agent] Gemini call failed: {e}. Generating fallback mock report.")
        fallback_report = (
            f"# Research Report: {topic}\n\n"
            f"### ⚠️ Error Querying Gemini API\n\n"
            f"The LLM agent failed to generate the report. This is usually caused by an invalid or restricted Gemini API key.\n\n"
            f"**Error Details:** `{str(e)}`\n\n"
            f"**Action Required:**\n"
            f"1. Open your backend environment config file at `backend/.env`.\n"
            f"2. Ensure `GEMINI_API_KEY` is a valid API key from **Google AI Studio** (which usually starts with `AIzaSy`).\n"
            f"3. Restart the FastAPI server after changing the key."
        )
        return {"report": fallback_report, "citations": citations}

# Build LangGraph StateGraph workflow
def build_research_graph():
    """
    Assembles and compiles the StateGraph for the research agents.
    """
    builder = StateGraph(ResearchState)
    
    # Add nodes
    builder.add_node("search_agent", search_agent_node)
    builder.add_node("analyst_agent", analyst_agent_node)
    builder.add_node("writer_agent", writer_agent_node)
    
    # Add sequential edges
    builder.add_edge(START, "search_agent")
    builder.add_edge("search_agent", "analyst_agent")
    builder.add_edge("analyst_agent", "writer_agent")
    builder.add_edge("writer_agent", END)
    
    return builder.compile()

# Compile global graph instance
research_graph = build_research_graph()
