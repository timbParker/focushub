import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize the Google Generative AI with API key
const initializeAI = () => {
  const apiKey = process.env.REACT_APP_GOOGLE_AI_API_KEY;
  
  if (!apiKey || apiKey === 'your_api_key_here') {
    console.error('Google AI API key is not configured. Please add REACT_APP_GOOGLE_AI_API_KEY to your .env file');
    return null;
  }
  
  return new GoogleGenerativeAI(apiKey);
};

// List all available models
export const listAvailableModels = async () => {
  try {
    const genAI = initializeAI();
    if (!genAI) {
      throw new Error('AI not initialized');
    }

    const models = await genAI.listModels();
    console.log('Available Models:');
    models.forEach((model) => {
      console.log(`- ${model.name}`);
      console.log(`  Display Name: ${model.displayName}`);
      console.log(`  Description: ${model.description}`);
      console.log(`  Supported Methods: ${model.supportedGenerationMethods.join(', ')}`);
      console.log('---');
    });
    
    return models;
  } catch (error) {
    console.error('Error listing models:', error);
    return [];
  }
};

// Get the Gemini model
const getModel = () => {
  const genAI = initializeAI();
  if (!genAI) return null;
  
  // Using Gemini 2.5 Flash - 1M token context, optimized for reasoning, coding, and high-throughput tasks
  // Alternative options: 'gemini-2.5-pro', 'gemini-1.5-flash-latest', 'gemini-1.5-pro-latest'
  return genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
};

// Chat with context about uploaded files
export const chatWithAI = async (message, uploadedFile = null, chatHistory = []) => {
  try {
    const model = getModel();
    
    if (!model) {
      throw new Error('AI model is not initialized. Please check your API key configuration.');
    }

    // Build context from chat history
    let context = '';
    if (uploadedFile) {
      context += `Context: The user has uploaded a file named "${uploadedFile.name}". `;
    }
    
    // Add chat history for context
    if (chatHistory.length > 0) {
      context += 'Previous conversation:\n';
      chatHistory.slice(-5).forEach(msg => { // Last 5 messages for context
        context += `${msg.sender === 'user' ? 'User' : 'AI'}: ${msg.text}\n`;
      });
      context += '\n';
    }
    
    // Combine context with current message
    const fullPrompt = context 
      ? `${context}\n\nCurrent question: ${message}\n\nPlease provide a helpful, concise response focused on studying and learning.`
      : message;

    // Generate response
    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const text = response.text();
    
    return {
      success: true,
      message: text
    };
  } catch (error) {
    console.error('Error chatting with AI:', error);
    
    // Provide helpful error messages
    let errorMessage = 'Sorry, I encountered an error. Please try again.';
    
    if (error.message.includes('API key')) {
      errorMessage = 'API key error. Please check your Google AI API key configuration.';
    } else if (error.message.includes('quota')) {
      errorMessage = 'API quota exceeded. Please try again later.';
    } else if (error.message.includes('network')) {
      errorMessage = 'Network error. Please check your internet connection.';
    }
    
    return {
      success: false,
      message: errorMessage,
      error: error.message
    };
  }
};

// Analyze uploaded file content (for text files)
export const analyzeFileContent = async (fileContent, fileName) => {
  try {
    const model = getModel();
    
    if (!model) {
      throw new Error('AI model is not initialized. Please check your API key configuration.');
    }

    const prompt = `I have a study material file named "${fileName}". Here's the content:\n\n${fileContent}\n\nPlease provide a brief summary of this content and suggest 3 key study topics or questions I should focus on.`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    return {
      success: true,
      message: text
    };
  } catch (error) {
    console.error('Error analyzing file:', error);
    return {
      success: false,
      message: 'Failed to analyze the file content.',
      error: error.message
    };
  }
};

// Generate study questions from content
export const generateStudyQuestions = async (topic) => {
  try {
    const model = getModel();
    
    if (!model) {
      throw new Error('AI model is not initialized. Please check your API key configuration.');
    }

    const prompt = `Generate 5 thoughtful study questions about: ${topic}\n\nMake them clear, educational, and helpful for learning.`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    return {
      success: true,
      message: text
    };
  } catch (error) {
    console.error('Error generating questions:', error);
    return {
      success: false,
      message: 'Failed to generate study questions.',
      error: error.message
    };
  }
};

// Explain a concept
export const explainConcept = async (concept) => {
  try {
    const model = getModel();
    
    if (!model) {
      throw new Error('AI model is not initialized. Please check your API key configuration.');
    }

    const prompt = `Please explain the following concept in a clear, educational way: ${concept}\n\nProvide:\n1. A simple definition\n2. Key points to understand\n3. A practical example if applicable`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    return {
      success: true,
      message: text
    };
  } catch (error) {
    console.error('Error explaining concept:', error);
    return {
      success: false,
      message: 'Failed to explain the concept.',
      error: error.message
    };
  }
};

export default {
  chatWithAI,
  analyzeFileContent,
  generateStudyQuestions,
  explainConcept,
  listAvailableModels
};
