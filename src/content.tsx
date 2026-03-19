import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './content.css';

// Inject React App into the DOM
const rootDiv = document.createElement('div');
rootDiv.id = 'coursera-gemini-root';
document.body.appendChild(rootDiv);

const ContentApp = () => {
  const [loading, setLoading] = useState(false);

  const handleSolve = async () => {
    setLoading(true);
    try {
      const quizContainer = document.querySelector('.rc-FormPartsQuestion') || document.body;
      const promptText = `I am taking a Coursera quiz. Here are the questions and options. Please tell me the exact text of the correct options to select for each question. Return ONLY a flat JSON array of the exact text for the correct options, nothing else. No markdown block. Just the raw JSON array of strings.\n\n${quizContainer.textContent}`;

      const { autoSubmit } = await chrome.storage.local.get(['autoSubmit']);

      chrome.runtime.sendMessage({ type: 'SOLVE_QUIZ', payload: { prompt: promptText } }, (response: any) => {
        if (response.error) {
          alert('Error: ' + response.error);
        } else {
          try {
            const answers: string[] = JSON.parse(response.text);
            const inputs = Array.from(document.querySelectorAll('input[type="radio"], input[type="checkbox"]')) as HTMLInputElement[];
            inputs.forEach(input => {
              const label = input.closest('label') || input.parentElement;
              if (label && answers.some(ans => label.textContent?.includes(ans.trim()))) {
                input.click();
              }
            });

            if (autoSubmit) {
              const submitBtn = document.querySelector('button[type="submit"], .rc-SubmitButton button') as HTMLButtonElement;
              if (submitBtn) {
                setTimeout(() => submitBtn.click(), 500);
              }
            }
          } catch (e) {
            console.error("Failed to parse answers:", e, response.text);
            alert("Failed to parse answers from Gemini. Check console.");
          }
        }
        setLoading(false);
      });
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  return (
    <div className="crx-gemini-overlay">
      <button onClick={handleSolve} disabled={loading} className="crx-gemini-btn">
        {loading ? 'Solving...' : 'Solve with AI'}
      </button>
    </div>
  );
};

const root = createRoot(rootDiv);
root.render(<ContentApp />);
