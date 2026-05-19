import { getGeminiModel } from '../config/gemini.js';
import fs from 'fs';

/**
 * Extract job details from JD file using Gemini AI
 * @param {Buffer} fileBuffer - File buffer from multer
 * @param {string} firebaseUrl - Firebase Storage URL of the uploaded file
 * @param {string} jobTitle - Optional job title hint
 * @returns {Object} Extracted job details
 */
export const extractJobDetailsFromJD = async (fileBuffer, firebaseUrl = null, jobTitle = null) => {
  try {
    console.log('🤖 Starting AI extraction...');
    console.log(`   File size: ${fileBuffer.length} bytes`);
    console.log(`   Firebase URL: ${firebaseUrl || 'Not provided'}`);
    console.log(`   Gemini API Key: ${process.env.GEMINI_API_KEY ? `Present ✅ (${process.env.GEMINI_API_KEY.substring(0, 20)}...)` : 'Missing ❌'}`);
    
    const model = getGeminiModel();

    // Convert buffer to base64 for Gemini
    const base64Data = fileBuffer.toString('base64');
    
    // Determine MIME type based on file signature
    let mimeType = 'application/pdf';
    if (fileBuffer[0] === 0x25 && fileBuffer[1] === 0x50) {
      mimeType = 'application/pdf';
    } else if (fileBuffer[0] === 0xD0 && fileBuffer[1] === 0xCF) {
      mimeType = 'application/msword';
    } else if (fileBuffer[0] === 0x50 && fileBuffer[1] === 0x4B) {
      mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    }
    
    console.log(`   Detected MIME type: ${mimeType}`);

    const prompt = `
You are an expert job description analyzer. Analyze this JD file and extract ALL job positions mentioned.

IMPORTANT: Some JDs contain multiple positions (e.g., "SDE-1, SDE-2, SDE-3"). Detect if multiple positions exist.

Please extract and return ONLY a valid JSON object (no markdown, no additional text):
{
  "companyName": "company name",
  "position": "PRIMARY position (if multiple, extract the first/main one like SDE-1)",
  "description": "detailed job description",
  "requirements": {
    "minCGPA": number (minimum CGPA required, null if not mentioned),
    "eligibleDepartments": ["array of eligible departments/branches"],
    "graduationYear": [array of eligible graduation years as numbers],
    "requiredSkills": ["array of required technical skills"],
    "degreeRequired": ["B.Tech", "M.Tech", etc. - array of degrees accepted],
    "maxBacklogs": number (maximum backlogs allowed, null if not mentioned),
    "experience": "experience required (e.g., 'Fresher', '0-2 years', null if not mentioned)"
  },
  "salary": "salary range, CTC, or stipend amount (IMPORTANT: Look for keywords like 'LPA', 'Per Month', 'Stipend', 'CTC'. If not explicitly mentioned, look for 'Compensation' section)",
  "location": "job location",
  "jobType": "Full-time/Part-time/Internship/Contract",
  "benefits": ["array of benefits offered"],
  "responsibilities": ["array of key responsibilities"],
  "multiplePositions": boolean (true if JD mentions multiple positions like SDE-1, SDE-2, Manager),
  "otherPositions": ["array of other position names if multiplePositions is true, empty array otherwise"]
}

Extract intelligently. Use null or empty array if information not found.
${jobTitle ? `\n\nHINT: Job title might be: ${jobTitle}` : ''}
`;

    const result = await model.generateContent([
      {
        inlineData: {
          data: base64Data,
          mimeType: mimeType,
        },
      },
      prompt,
    ]);

    const response = await result.response;
    const text = response.text();
    
    console.log(`   AI Response received (${text.length} chars)`);
    
    // Clean the response - remove markdown code blocks if present
    let cleanedText = text.trim();
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/```\n?/g, '');
    }
    
    const extractedData = JSON.parse(cleanedText);
    console.log(`   ✅ Successfully extracted: ${extractedData.position} at ${extractedData.companyName}`);
    
    return {
      success: true,
      data: extractedData,
    };
  } catch (error) {
    console.error('❌ Error extracting job details:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Extract student profile details from CV/Resume using Gemini AI
 * @param {Buffer|string} fileInput - Buffer or file path of the CV file
 * @returns {Object} Extracted student profile
 */
export const extractStudentProfileFromCV = async (fileInput) => {
  try {
    console.log('🤖 Starting CV extraction...');
    
    const model = getGeminiModel();
    
    // Handle both Buffer and file path
    let fileBuffer;
    if (Buffer.isBuffer(fileInput)) {
      fileBuffer = fileInput;
    } else {
      fileBuffer = fs.readFileSync(fileInput);
    }
    
    console.log(`   File size: ${fileBuffer.length} bytes`);
    
    // Convert buffer to base64 for Gemini (same as JD extraction)
    const base64Data = fileBuffer.toString('base64');
    
    // Determine MIME type
    let mimeType = 'application/pdf';
    if (fileBuffer[0] === 0x25 && fileBuffer[1] === 0x50) {
      mimeType = 'application/pdf';
    } else if (fileBuffer[0] === 0xD0 && fileBuffer[1] === 0xCF) {
      mimeType = 'application/msword';
    } else if (fileBuffer[0] === 0x50 && fileBuffer[1] === 0x4B) {
      mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    }
    
    console.log(`   Detected MIME type: ${mimeType}`);
    
    const prompt = `
You are an expert CV parser. Extract the following information from this resume/CV.

Please extract and return ONLY a valid JSON object with the following structure (no markdown, no additional text):
{
  "name": "full name of the candidate",
  "email": "email address",
  "phone": "phone number",
  "address": "full address if mentioned, else empty string",
  "about": "professional summary or objective (2-3 sentences)",
  "rollNumber": "student roll number if mentioned, else null",
  "department": "department/branch (e.g., Computer Science, IT, etc.)",
  "graduationYear": number (expected graduation year),
  "cgpa": number (CGPA/percentage converted to 10 scale, null if not found),
  "skills": ["array of technical skills mentioned"],
  "experience": [
    {
      "company": "company name",
      "position": "job position",
      "duration": "duration (e.g., 'Jan 2023 - Present')",
      "description": "brief description of responsibilities"
    }
  ],
  "education": [
    {
      "degree": "degree name (e.g., B.Tech in Computer Science)",
      "institution": "institution name",
      "year": "year or duration (e.g., '2020-2024')",
      "cgpa": "cgpa/percentage as string"
    }
  ],
  "projects": [
    {
      "name": "project name",
      "description": "brief description",
      "technologies": ["array of technologies used"]
    }
  ],
  "certifications": ["array of certifications"],
  "achievements": ["array of achievements"],
  "languages": ["array of programming languages known"]
}

Extract all information intelligently. If something is not mentioned, use null for single values or empty array [] for arrays.
Return ONLY the JSON, no explanation.
`;

    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: mimeType,
          data: base64Data
        }
      },
      { text: prompt }
    ]);
    
    const response = await result.response;
    const text = response.text();
    
    console.log('🤖 AI Response:', text.substring(0, 300) + '...');
    
    // Clean the response - remove markdown code blocks if present
    let cleanedText = text.trim();
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/```\n?/g, '');
    }
    
    const extractedData = JSON.parse(cleanedText);
    
    // Return the data in the format expected by the controller
    return extractedData;
  } catch (error) {
    console.error('Error extracting student profile:', error);
    throw error;
  }
};

/**
 * Extract resume data from PDF file (for student portal CV upload)
 * @param {string} filePath - Path to the PDF file
 * @returns {Object} Extracted resume data
 */
export const extractResumeData = async (filePath) => {
  try {
    // Read the PDF file
    const fileBuffer = fs.readFileSync(filePath);
    
    // Use the existing function
    return await extractStudentProfileFromCV(fileBuffer);
  } catch (error) {
    console.error('Error extracting resume data:', error);
    throw new Error('Failed to extract resume data: ' + error.message);
  }
};

/**
 * Clean and parse JSON response from Gemini API
 * Handles markdown-wrapped JSON and other common formatting issues
 * @param {string} text - Raw text response from Gemini
 * @returns {Object|Array} Parsed JSON object
 * @throws {Error} If JSON parsing fails after cleanup attempts
 */
const parseGeminiJSON = (text) => {
  let cleanedText = text.trim();
  
  // Remove markdown code blocks
  if (cleanedText.startsWith('```json')) {
    cleanedText = cleanedText.replace(/```json\s*/g, '').replace(/```\s*$/g, '');
  } else if (cleanedText.startsWith('```')) {
    cleanedText = cleanedText.replace(/```\s*/g, '');
  }
  
  cleanedText = cleanedText.trim();
  
  // Try to parse JSON
  try {
    return JSON.parse(cleanedText);
  } catch (parseError) {
    // If first attempt fails, try to extract JSON from surrounding text
    const jsonMatch = cleanedText.match(/\[[\s\S]*\]|\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (secondError) {
        throw new Error(`Failed to parse JSON after extraction: ${secondError.message}`);
      }
    }
    throw new Error(`Failed to parse JSON: ${parseError.message}. Text preview: ${cleanedText.substring(0, 100)}...`);
  }
};

/**
 * Generate interview questions from job description
 * @param {string} jdText - Job description text
 * @returns {Array} Array of interview questions
 */
export const generateInterviewQuestions = async (jdText) => {
  try {
    if (!jdText || jdText.trim().length < 50) {
      throw new Error('Job description must be at least 50 characters');
    }

    const model = getGeminiModel();

    const prompt = `You are an expert career counselor and interviewer. Given this job description, generate 12-15 comprehensive interview questions that will help a student prepare.

Requirements:
- 35% Technical questions (role-specific based on JD)
- 30% Behavioral questions (using STAR method)
- 20% Problem-solving scenarios
- 15% HR questions (e.g., "Tell me about yourself", "Why this company?")

For each question, provide:
1. question: The actual interview question
2. category: One of ["Technical", "Behavioral", "Problem Solving", "HR"]
3. difficulty: One of ["Easy", "Medium", "Hard"]
4. sampleAnswer: A brief 2-3 sentence approach to answer the question (not a full answer)

Return ONLY valid JSON array, no markdown:

Job Description:
${jdText}

Format:
[
  {
    "question": "Explain the difference between...",
    "category": "Technical",
    "difficulty": "Medium",
    "sampleAnswer": "Start by defining both concepts, then highlight key differences..."
  }
]`;

    console.log('📝 Generating interview questions from JD...');
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log('Raw AI response received, parsing...');
    const questions = parseGeminiJSON(text);
    
    // Validate the response
    if (!Array.isArray(questions)) {
      throw new Error('AI response is not an array. Expected array of questions.');
    }
    
    if (questions.length === 0) {
      throw new Error('AI returned empty array of questions');
    }
    
    // Validate each question has required fields
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question || !q.category || !q.difficulty) {
        throw new Error(`Question ${i + 1} is missing required fields: question, category, or difficulty`);
      }
    }
    
    console.log(`✅ Successfully generated ${questions.length} interview questions`);
    return questions;
  } catch (error) {
    console.error('❌ Error generating interview questions:', error.message);
    throw new Error('Failed to generate interview questions: ' + error.message);
  }
};

/**
 * Evaluate audio interview answer using Gemini
 * @param {string} question - The interview question asked
 * @param {Buffer} audioBuffer - Audio file buffer
 * @param {string} mimeType - MIME type of the audio file
 * @returns {Object} Evaluation feedback with score, strengths, improvements
 */
export const evaluateInterviewAnswer = async (question, audioBuffer, mimeType = 'audio/mp3') => {
  try {
    if (!question || question.trim().length === 0) {
      throw new Error('Question text is required');
    }
    
    if (!audioBuffer || audioBuffer.length === 0) {
      throw new Error('Audio buffer is empty');
    }

    const model = getGeminiModel();

    console.log(`🎤 Evaluating audio answer for: "${question}"`);
    console.log(`   Audio size: ${audioBuffer.length} bytes, Type: ${mimeType}`);

    // Convert buffer to base64
    const base64Audio = audioBuffer.toString('base64');

    const prompt = `
You are an expert interview coach. A student has recorded an audio answer to the following interview question:

"${question}"

Please analyze the audio response and provide constructive feedback.
Focus on:
1. Content relevance and correctness
2. Communication style (clarity, pace, tone)
3. Structure of the answer (e.g., STAR method for behavioral)

Return ONLY valid JSON (no markdown):
{
  "score": number (1-10),
  "strengths": ["list of strong points"],
  "improvements": ["list of areas to improve"],
  "sampleAnswer": "A better way to answer this question would be..."
}
`;

    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: mimeType,
          data: base64Audio
        }
      },
      { text: prompt }
    ]);

    const response = await result.response;
    const text = response.text();

    console.log('🤖 Parsing AI feedback...');
    const feedback = parseGeminiJSON(text);
    
    // Validate feedback structure
    if (typeof feedback.score !== 'number' || feedback.score < 1 || feedback.score > 10) {
      throw new Error('Invalid score in feedback response');
    }
    
    if (!Array.isArray(feedback.strengths) || !Array.isArray(feedback.improvements)) {
      throw new Error('Feedback missing strengths or improvements array');
    }

    console.log(`✅ Evaluation complete. Score: ${feedback.score}/10`);
    return feedback;
  } catch (error) {
    console.error('❌ Error evaluating answer:', error.message);
    if (error.response) {
      console.error('Gemini API Error Details:', JSON.stringify(error.response, null, 2));
    }
    throw new Error('Failed to evaluate answer: ' + error.message);
  }
};
