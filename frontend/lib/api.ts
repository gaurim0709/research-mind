export interface ResearchUpdate {
  event:
    | 'start'
    | 'search_start'
    | 'search_complete'
    | 'analyze_start'
    | 'analyze_complete'
    | 'write_start'
    | 'write_complete'
    | 'complete'
    | 'error';
  message: string;
  data?: any;
}

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

/**
 * Checks the status of the FastAPI backend.
 */
export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${BACKEND_URL}/health`, { method: 'GET' });
    if (!response.ok) return false;
    const data = await response.json();
    return data.status === 'healthy';
  } catch (error) {
    console.error('Backend health check failed:', error);
    return false;
  }
}

/**
 * Sends a research request to the backend and streams updates via SSE.
 * It uses a standard fetch POST and reads the response body stream.
 * 
 * @param topic The research topic
 * @param onUpdate Callback fired when a new SSE message is parsed
 */
export async function startResearchStream(
  topic: string,
  onUpdate: (update: ResearchUpdate) => void
): Promise<void> {
  const response = await fetch(`${BACKEND_URL}/research`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ topic }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Failed to initialize research stream: ${response.statusText}. Details: ${errText}`);
  }

  if (!response.body) {
    throw new Error('ReadableStream not supported on response body.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      // Decode chunk and add it to buffer
      buffer += decoder.decode(value, { stream: true });

      // SSE lines are separated by double newlines \n\n
      const boundary = '\n\n';
      let index = buffer.indexOf(boundary);

      while (index !== -1) {
        const singleEvent = buffer.substring(0, index).trim();
        buffer = buffer.substring(index + boundary.length);

        if (singleEvent.startsWith('data: ')) {
          const rawData = singleEvent.substring(6).trim();
          try {
            const parsed: ResearchUpdate = JSON.parse(rawData);
            onUpdate(parsed);
          } catch (jsonErr) {
            console.error('Error parsing SSE JSON:', jsonErr, 'Raw data:', rawData);
          }
        }
        index = buffer.indexOf(boundary);
      }
    }
  } catch (error) {
    console.error('Error reading research stream:', error);
    onUpdate({
      event: 'error',
      message: error instanceof Error ? error.message : 'An error occurred during streaming.',
    });
    throw error;
  } finally {
    reader.releaseLock();
  }
}
