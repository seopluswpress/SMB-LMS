// app/api/ai/generate-context/route.js

import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Function must be named POST for the App Router
export async function POST(req) {
  try {
    const { courseTitle, courseDescription, lessonTitle } = await req.json(); // Use await req.json()

    if (!courseTitle || !lessonTitle) {
      return NextResponse.json(
        { message: 'Course title and lesson title are required.' },
        { status: 400 }
      );
    }

    const prompt = `
      You are an expert instructional designer creating supplementary materials for an online course.
      The course is titled "${courseTitle}".
      The course description is: "${courseDescription}".
      This specific lesson is titled "${lessonTitle}".

      Your task is to generate a concise and helpful "Lesson Context" for this lesson. The context should:
      1. Summarize the key takeaways of the lesson.
      2. Provide practical examples, a list of key terms with definitions, or thought-provoking questions.
      3. Be formatted clearly using Markdown (e.g., use ## for headings, and * or - for bullet points).
      4. The tone should be educational, encouraging, and easy to understand.
      
      Do not include a main title like "Lesson Context" or "## Lesson Context" in your output. Start directly with the content.
    `;

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const context = response.text();

    return NextResponse.json({ context });

  } catch (error) {
    console.error('Gemini generation error:', error);
    return NextResponse.json(
      { message: 'Failed to generate content from AI.', error: error.message },
      { status: 500 }
    );
  }
}