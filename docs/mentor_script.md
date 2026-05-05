# Smart Banking Assistant: Mentor Explanation Script

**[Intro - 0:00 to 0:15]**
"Hello everyone. Today I'm going to walk you through our Smart Banking Assistant. Now, this isn’t just your standard chatbot where you type a keyword and get a rigid link back. This is an end-to-end intelligent pipeline built to actually *understand* you."

**[How It Works (Step-by-Step) - 0:15 to 0:45]**
"Here is the step-by-step working flow:
1. First, when a user drops a message—or speaks into it using our built-in Voice API—the system immediately packages that input alongside their conversation history to maintain context.
2. The Node.js backend receives this and runs it through an Intent Detection model—to figure out if you're talking about loans, cards, or accounts.
3. Then, using Semantic Search, the system essentially plots the question on a mathematical graph and finds the closest matching banking data point we have stored, giving us a 'Confidence Score'.
4. Finally, instead of returning raw data, we pass all of this context into Google Gemini 2.5 Flash to formulate a polite, human-like response."

**[What Makes It Smart / Models Used - 0:45 to 1:15]**
"What makes this genuinely smart is the hybrid approach using Google Gemini's advanced API.
We use `gemini-embedding-2` to do the heavy lifting of semantic math—meaning it understands *meaning*, not just keywords.
And then we use `gemini-2.5-flash` to structurally generate the final conversational reply. It remembers what you just asked a second ago, and it's fast enough to provide real-time responses while maintaining deep contextual awareness."

**[Why This Approach Is Better - 1:15 to 1:30]**
"We chose this approach because it prevents AI 'Hallucinations'. By forcing the Generative model to only answer based on the high-confidence data provided by the Semantic Search, we guarantee accuracy. It’s faster, way cheaper than relying entirely on massive LLMs, and looks incredible on a premium React Frontend. Thank you!"
