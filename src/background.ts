chrome.runtime.onMessage.addListener((request: any, _sender: any, sendResponse: any) => {
  if (request.type === 'SOLVE_QUIZ') {
    handleSolveQuiz(request.payload).then(sendResponse).catch(err => {
      sendResponse({ error: err.message });
    });
    return true; // indicates asynchronous response
  }
});

async function handleSolveQuiz(payload: { prompt: string }) {
  const { apiKey } = await chrome.storage.local.get(['apiKey']);
  if (!apiKey) {
    throw new Error('API Key is missing. Please set it in the extension popup.');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: payload.prompt }] }]
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Gemini API Error Payload:", errorText);
    throw new Error(`Gemini API Error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  let text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('No answer could be generated from Gemini.');
  }

  // Remove markdown formatting if heavily present
  text = text.replace(/```json/g, '').replace(/```/g, '').trim();

  return { text };
}
