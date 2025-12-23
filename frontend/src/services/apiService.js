import axios from 'axios';
import { mockRepoAnalysis, getMockMentorResponse } from '../utils/mockData.js';

const API_URL = import.meta.env.VITE_API_URL;

export const isAPIAvailable = () => {
  return Boolean(API_URL);
};

export const analyzeRepository = async (repoUrl) => {
  if (!isAPIAvailable()) {
    // Use mock data when API is not available
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockRepoAnalysis);
      }, 2500);
    });
  }

  try {
    const response = await axios.post(`${API_URL}/api/analyze`, {
      repoUrl
    });
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    
    if (error.response?.status === 404) {
      throw new Error('Repository not found. Please check the URL and try again.');
    } else if (error.response?.status === 403) {
      throw new Error('Repository is private or access is restricted.');
    } else if (error.response?.status >= 500) {
      throw new Error('Server error. Please try again later.');
    } else if (error.code === 'NETWORK_ERROR') {
      throw new Error('Network error. Please check your connection.');
    } else {
      throw new Error('Failed to analyze repository. Please try again.');
    }
  }
};

export const chatWithMentor = async (issueNumber, message, conversationHistory = []) => {
  if (!isAPIAvailable()) {
    // Use mock data when API is not available
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          response: getMockMentorResponse(message)
        });
      }, 1000 + Math.random() * 1000); // Random delay between 1-2 seconds
    });
  }

  try {
    const response = await axios.post(`${API_URL}/api/mentor/chat`, {
      issueNumber,
      message,
      conversationHistory
    });
    return response.data;
  } catch (error) {
    console.error('Chat API Error:', error);
    
    if (error.response?.status >= 500) {
      throw new Error('AI mentor is temporarily unavailable. Please try again.');
    } else if (error.code === 'NETWORK_ERROR') {
      throw new Error('Network error. Please check your connection.');
    } else {
      throw new Error('Failed to get response from AI mentor. Please try again.');
    }
  }
};