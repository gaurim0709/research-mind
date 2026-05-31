import asyncio
import dotenv
dotenv.load_dotenv()
from agents import research_graph

async def main():
    print("Testing ResearchMind Multi-Agent Pipeline...")
    inputs = {"topic": "Impact of technology on agriculture"}
    
    print("\nStarting stream...")
    async for output in research_graph.astream(inputs):
        for node_name, state_update in output.items():
            print(f"\n--- Node Completed: {node_name} ---")
            if "search_results" in state_update:
                print(f"Search results: {len(state_update['search_results'])} items found.")
            if "analysis" in state_update:
                print("Analysis successfully created (first 100 chars):")
                print(state_update["analysis"][:100] + "...")
            if "report" in state_update:
                print("Report successfully written (first 150 chars):")
                print(state_update["report"][:150] + "...")
                print(f"Citations count: {len(state_update['citations'])}")

if __name__ == "__main__":
    asyncio.run(main())
