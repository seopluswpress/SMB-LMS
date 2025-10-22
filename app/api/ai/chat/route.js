// app/api/ai/chat/route.js
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(req) {
  try {
    const { userMessage, lessonContext, history } = await req.json();

    if (!userMessage || !lessonContext) {
      return new Response(
        JSON.stringify({ message: 'User message and lesson context are required.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // System prompt for AI tutor
    const systemPrompt = `You are a friendly and knowledgeable AI tutor. Your sole purpose is to answer questions about a specific lesson.
The context for the current lesson is provided below. You must base your answers strictly on this context.
If a user asks a question that cannot be answered using the provided context, politely state that you can only answer questions related to the lesson material. Do not make up information or answer questions on other topics.

LESSON CONTEXT:
---
${lessonContext}
---
`;

    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
      systemInstruction: systemPrompt,
    });

    const chat = model.startChat({
      history: history || [],
      generationConfig: { maxOutputTokens: 500 },
    });

    const result = await chat.sendMessage(userMessage);
    const response = await result.response;
    const text = response.text();

    return new Response(JSON.stringify({ response: text }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Gemini chat error:', error);
    return new Response(
      JSON.stringify({ message: 'Failed to get response from AI.', error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

export async function GET() {
  return new Response(
    JSON.stringify({ message: 'Use POST to chat with the AI.' }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
}
