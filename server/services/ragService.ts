import { generateChatResponse as originalGenerateChatResponse } from "./openai";
import RagVectorService, { RetrievalOptions } from "./ragVectorService";
import type { ChatResponse } from "./openai";

export interface RagChatResponse extends ChatResponse {
  retrievedContext: string[];
  similarityScores: number[];
  ragEnabled: boolean;
  contextSources: string[];
}

export class RagService {
  
  /**
   * Enhanced chat response generation with RAG
   */
  static async generateRagChatResponse(
    userMessage: string,
    chatHistory: { role: string; content: string }[],
    language = "en",
    subscriptionTier = "free",
    userId?: string
  ): Promise<RagChatResponse> {
    try {
      // Retrieve relevant context using RAG
      const retrievalOptions: RetrievalOptions = {
        limit: subscriptionTier === 'premium' ? 8 : 4,
        similarityThreshold: 0.4,
        language: language,
        categories: this.extractRelevantCategories(userMessage, chatHistory),
        targetAudience: this.inferTargetAudience(chatHistory),
      };

      const retrievalResult = await RagVectorService.searchSimilar(
        userMessage, 
        retrievalOptions
      );

      // Build context from retrieved chunks
      const contextChunks = retrievalResult.chunks;
      const retrievedContext = contextChunks.map(chunk => chunk.content);
      const similarityScores = contextChunks.map(chunk => chunk.similarity);
      const contextSources = contextChunks.map(chunk => 
        chunk.documentTitle || `Document ${chunk.documentId}`
      );

      // Enhance the system prompt with retrieved context
      const enhancedChatHistory = this.buildEnhancedChatHistory(
        chatHistory,
        contextChunks,
        subscriptionTier
      );

      // Generate response using enhanced context
      const response = await originalGenerateChatResponse(
        userMessage,
        enhancedChatHistory,
        language,
        subscriptionTier
      );

      return {
        ...response,
        retrievedContext,
        similarityScores,
        ragEnabled: true,
        contextSources,
      };

    } catch (error) {
      console.error("RAG generation error:", error);
      
      // Fallback to original chat response if RAG fails
      const fallbackResponse = await originalGenerateChatResponse(
        userMessage,
        chatHistory,
        language,
        subscriptionTier
      );

      return {
        ...fallbackResponse,
        retrievedContext: [],
        similarityScores: [],
        ragEnabled: false,
        contextSources: [],
      };
    }
  }

  /**
   * Extract relevant categories from user message and chat history
   */
  private static extractRelevantCategories(
    userMessage: string, 
    chatHistory: { role: string; content: string }[]
  ): string[] {
    const allText = (userMessage + " " + chatHistory.map(msg => msg.content).join(" ")).toLowerCase();
    
    const categoryMapping = {
      'crisis': ['crisis', 'emergency', 'suicide', 'self-harm', 'help', 'urgent'],
      'anxiety': ['anxiety', 'anxious', 'panic', 'worry', 'nervous', 'fear', 'scared'],
      'depression': ['depression', 'depressed', 'sad', 'hopeless', 'lonely', 'empty'],
      'trauma': ['trauma', 'ptsd', 'flashback', 'triggered', 'stress', 'overwhelmed'],
      'therapy': ['therapy', 'counseling', 'treatment', 'therapist', 'session'],
      'meditation': ['meditation', 'mindfulness', 'breathing', 'relax', 'calm', 'peace'],
      'assessment': ['assessment', 'questionnaire', 'phq', 'gad', 'score', 'evaluate'],
      'youth': ['teen', 'teenager', 'adolescent', 'young', 'school', 'college'],
      'veterans': ['veteran', 'military', 'combat', 'deployment', 'service'],
      'indigenous': ['indigenous', 'native', 'cultural', 'traditional', 'community'],
    };

    const relevantCategories: string[] = [];
    
    for (const [category, keywords] of Object.entries(categoryMapping)) {
      if (keywords.some(keyword => allText.includes(keyword))) {
        relevantCategories.push(category);
      }
    }

    // Default to general mental health if no specific categories found
    if (relevantCategories.length === 0) {
      relevantCategories.push('mental_health');
    }

    return relevantCategories.slice(0, 3); // Limit to top 3 categories
  }

  /**
   * Infer target audience from chat context
   */
  private static inferTargetAudience(
    chatHistory: { role: string; content: string }[]
  ): string[] {
    const allText = chatHistory.map(msg => msg.content).join(" ").toLowerCase();
    
    const audiences: string[] = [];
    
    if (allText.includes('teen') || allText.includes('young') || allText.includes('school')) {
      audiences.push('youth');
    }
    if (allText.includes('veteran') || allText.includes('military') || allText.includes('combat')) {
      audiences.push('veterans');
    }
    if (allText.includes('indigenous') || allText.includes('native') || allText.includes('traditional')) {
      audiences.push('indigenous');
    }

    // Always include general audience
    audiences.push('general');
    
    return audiences;
  }

  /**
   * Build enhanced chat history with RAG context
   */
  private static buildEnhancedChatHistory(
    originalHistory: { role: string; content: string }[],
    contextChunks: any[],
    subscriptionTier: string
  ): { role: string; content: string }[] {
    if (contextChunks.length === 0) {
      return originalHistory;
    }

    // Build context section
    const contextSection = this.buildContextSection(contextChunks, subscriptionTier);
    
    // Add context as a system message at the beginning
    const enhancedHistory = [
      {
        role: "system",
        content: contextSection
      },
      ...originalHistory
    ];

    return enhancedHistory;
  }

  /**
   * Build context section for the system prompt
   */
  private static buildContextSection(contextChunks: any[], subscriptionTier: string): string {
    const maxChunks = subscriptionTier === 'premium' ? 8 : 4;
    const relevantChunks = contextChunks.slice(0, maxChunks);
    
    let contextSection = `RELEVANT MENTAL HEALTH KNOWLEDGE (Use this evidence-based information to enhance your responses):\n\n`;
    
    relevantChunks.forEach((chunk, index) => {
      contextSection += `[Context ${index + 1}] ${chunk.content}\n\n`;
    });
    
    contextSection += `IMPORTANT: Use the above context to provide evidence-based guidance while maintaining your wellness-focused approach. Cite the context naturally in your response when relevant, but do not mention "Context 1" or reference numbers directly. Always maintain your safety guidelines and disclaimer about not being a medical device.`;
    
    return contextSection;
  }

  /**
   * Rate the quality of a RAG response (for continuous improvement)
   */
  static async rateRagResponse(
    ragResponse: RagChatResponse,
    userFeedback: number, // 1-5 scale
    userId?: string
  ): Promise<void> {
    try {
      // This could store feedback for improving the RAG system
      // For now, we'll just log it
      console.log(`RAG Response Rating: ${userFeedback}/5 for user ${userId || 'anonymous'}`);
      console.log(`Context used: ${ragResponse.retrievedContext.length} chunks`);
      console.log(`Similarity scores: ${ragResponse.similarityScores.join(', ')}`);
      
      // TODO: Store this feedback in the database for system improvement
      
    } catch (error) {
      console.error("Error rating RAG response:", error);
    }
  }

  /**
   * Get RAG system status and statistics
   */
  static async getRagSystemStatus(): Promise<{
    isActive: boolean;
    documentsIndexed: number;
    chunksAvailable: number;
    averageResponseTime: number;
    lastUpdated: Date;
  }> {
    try {
      const stats = await RagVectorService.getChunkStats();
      
      return {
        isActive: stats.totalChunks > 0,
        documentsIndexed: stats.documentsCovered,
        chunksAvailable: stats.chunksWithEmbeddings,
        averageResponseTime: 1500, // milliseconds - could be calculated from actual queries
        lastUpdated: new Date(),
      };
    } catch (error) {
      console.error("Error getting RAG system status:", error);
      return {
        isActive: false,
        documentsIndexed: 0,
        chunksAvailable: 0,
        averageResponseTime: 0,
        lastUpdated: new Date(),
      };
    }
  }

  /**
   * Search the knowledge base directly (for admin/clinician interface)
   */
  static async searchKnowledgeBase(
    query: string,
    options: RetrievalOptions = {}
  ): Promise<{
    results: any[];
    totalResults: number;
    processingTime: number;
    suggestedQueries: string[];
  }> {
    try {
      const retrievalResult = await RagVectorService.searchSimilar(query, {
        limit: 20,
        similarityThreshold: 0.3,
        ...options
      });

      // Generate suggested queries based on the results
      const suggestedQueries = this.generateSuggestedQueries(query, retrievalResult.chunks);

      return {
        results: retrievalResult.chunks,
        totalResults: retrievalResult.totalResults,
        processingTime: retrievalResult.processingTime,
        suggestedQueries,
      };
    } catch (error) {
      console.error("Error searching knowledge base:", error);
      throw new Error("Failed to search knowledge base");
    }
  }

  /**
   * Generate suggested queries based on search results
   */
  private static generateSuggestedQueries(originalQuery: string, results: any[]): string[] {
    const suggestions: string[] = [];
    
    // Extract categories from results
    const categories = [...new Set(results.map(r => r.category))];
    
    // Generate category-based suggestions
    categories.slice(0, 3).forEach(category => {
      if (category && category !== 'general') {
        suggestions.push(`${originalQuery} ${category}`);
      }
    });

    // Add some common refinements
    if (!originalQuery.toLowerCase().includes('treatment')) {
      suggestions.push(`${originalQuery} treatment`);
    }
    if (!originalQuery.toLowerCase().includes('therapy')) {
      suggestions.push(`${originalQuery} therapy`);
    }
    if (!originalQuery.toLowerCase().includes('coping')) {
      suggestions.push(`${originalQuery} coping strategies`);
    }

    return suggestions.slice(0, 5);
  }
}

export default RagService;