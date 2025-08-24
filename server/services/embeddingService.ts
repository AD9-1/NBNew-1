import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.AZURE_OPENAI_API_KEY 
});

export interface EmbeddingResult {
  embedding: number[];
  tokenCount: number;
}

export interface SimilaritySearchResult {
  chunkId: number;
  content: string;
  similarity: number;
  documentId: number;
  documentTitle?: string;
  category?: string;
}

export class EmbeddingService {
  private static readonly EMBEDDING_MODEL = "text-embedding-ada-002"; // Using available embedding model
  private static readonly EMBEDDING_DIMENSIONS = 1536;

  /**
   * Generate embeddings for text using OpenAI's text-embedding-3-small model
   */
  static async generateEmbedding(text: string): Promise<EmbeddingResult> {
    try {
      const response = await openai.embeddings.create({
        model: this.EMBEDDING_MODEL,
        input: text.replace(/\n/g, " ").trim(),
        encoding_format: "float",
      });

      return {
        embedding: response.data[0].embedding,
        tokenCount: response.usage?.total_tokens || 0,
      };
    } catch (error) {
      console.error("Error generating embedding:", error);
      throw new Error("Failed to generate embedding");
    }
  }

  /**
   * Generate embeddings for multiple texts in batch
   */
  static async generateEmbeddingsBatch(texts: string[]): Promise<EmbeddingResult[]> {
    try {
      const cleanTexts = texts.map(text => text.replace(/\n/g, " ").trim());
      
      const response = await openai.embeddings.create({
        model: this.EMBEDDING_MODEL,
        input: cleanTexts,
        encoding_format: "float",
      });

      return response.data.map((item, index) => ({
        embedding: item.embedding,
        tokenCount: Math.floor((response.usage?.total_tokens || 0) / texts.length),
      }));
    } catch (error) {
      console.error("Error generating embeddings batch:", error);
      throw new Error("Failed to generate embeddings batch");
    }
  }

  /**
   * Calculate cosine similarity between two embedding vectors
   */
  static cosineSimilarity(vectorA: number[], vectorB: number[]): number {
    if (vectorA.length !== vectorB.length) {
      throw new Error("Vectors must have the same length");
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vectorA.length; i++) {
      dotProduct += vectorA[i] * vectorB[i];
      normA += vectorA[i] * vectorA[i];
      normB += vectorB[i] * vectorB[i];
    }

    normA = Math.sqrt(normA);
    normB = Math.sqrt(normB);

    if (normA === 0 || normB === 0) {
      return 0;
    }

    return dotProduct / (normA * normB);
  }

  /**
   * Chunk text into smaller pieces for better retrieval
   */
  static chunkText(text: string, maxTokens: number = 512, overlap: number = 50): string[] {
    // Simple sentence-based chunking with overlap
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const chunks: string[] = [];
    let currentChunk = "";
    let sentenceIndex = 0;

    while (sentenceIndex < sentences.length) {
      const sentence = sentences[sentenceIndex].trim();
      
      // Rough token estimation (1 token ≈ 4 characters for English)
      const estimatedTokens = (currentChunk + " " + sentence).length / 4;
      
      if (estimatedTokens > maxTokens && currentChunk.length > 0) {
        chunks.push(currentChunk.trim());
        
        // Create overlap by starting new chunk with last few sentences
        const overlapSentences = sentences.slice(Math.max(0, sentenceIndex - overlap), sentenceIndex);
        currentChunk = overlapSentences.join(". ");
      } else {
        currentChunk += (currentChunk ? ". " : "") + sentence;
        sentenceIndex++;
      }
    }

    if (currentChunk.trim().length > 0) {
      chunks.push(currentChunk.trim());
    }

    return chunks.filter(chunk => chunk.length > 10); // Filter out very short chunks
  }

  /**
   * Extract keywords from text for tagging
   */
  static extractKeywords(text: string): string[] {
    // Simple keyword extraction based on mental health domain
    const mentalHealthTerms = [
      'anxiety', 'depression', 'stress', 'trauma', 'ptsd', 'panic', 'phobia',
      'therapy', 'counseling', 'cbt', 'dbt', 'mindfulness', 'meditation',
      'crisis', 'suicide', 'self-harm', 'emergency', 'hotline',
      'assessment', 'screening', 'phq-9', 'gad-7', 'diagnosis',
      'youth', 'veterans', 'indigenous', 'community', 'support',
      'medication', 'treatment', 'intervention', 'recovery', 'wellness',
      'coping', 'resilience', 'self-care', 'mental health', 'emotional'
    ];

    const lowercaseText = text.toLowerCase();
    const foundTerms = mentalHealthTerms.filter(term => 
      lowercaseText.includes(term)
    );

    // Add some basic word frequency analysis for additional keywords
    const words = lowercaseText
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 3);

    const wordFreq = words.reduce((freq, word) => {
      freq[word] = (freq[word] || 0) + 1;
      return freq;
    }, {} as Record<string, number>);

    const frequentWords = Object.entries(wordFreq)
      .filter(([word, count]) => count >= 2 && !['that', 'this', 'with', 'from', 'they', 'have', 'been', 'will', 'more'].includes(word))
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([word]) => word);

    const allTerms = [...foundTerms, ...frequentWords];
    const uniqueTerms = allTerms.filter((term, index) => allTerms.indexOf(term) === index);
    return uniqueTerms;
  }

  /**
   * Determine appropriate category for mental health content
   */
  static categorizeContent(text: string, title?: string): string {
    const content = (title + " " + text).toLowerCase();

    if (content.includes('crisis') || content.includes('emergency') || content.includes('suicide') || content.includes('hotline')) {
      return 'crisis';
    }
    if (content.includes('assessment') || content.includes('screening') || content.includes('phq') || content.includes('gad')) {
      return 'assessment';
    }
    if (content.includes('therapy') || content.includes('treatment') || content.includes('intervention')) {
      return 'therapy';
    }
    if (content.includes('meditation') || content.includes('mindfulness') || content.includes('breathing')) {
      return 'meditation';
    }
    if (content.includes('anxiety') || content.includes('panic') || content.includes('worry')) {
      return 'anxiety';
    }
    if (content.includes('depression') || content.includes('mood') || content.includes('sad')) {
      return 'depression';
    }
    if (content.includes('trauma') || content.includes('ptsd') || content.includes('stress')) {
      return 'trauma';
    }
    if (content.includes('youth') || content.includes('adolescent') || content.includes('teenager')) {
      return 'youth';
    }
    if (content.includes('veteran') || content.includes('military') || content.includes('combat')) {
      return 'veterans';
    }
    if (content.includes('indigenous') || content.includes('cultural') || content.includes('traditional')) {
      return 'indigenous';
    }
    
    return 'mental_health';
  }

  /**
   * Validate embedding vector
   */
  static validateEmbedding(embedding: number[]): boolean {
    if (!Array.isArray(embedding)) return false;
    if (embedding.length !== this.EMBEDDING_DIMENSIONS) return false;
    if (embedding.some(val => typeof val !== 'number' || isNaN(val))) return false;
    return true;
  }

  /**
   * Get model information
   */
  static getModelInfo() {
    return {
      model: this.EMBEDDING_MODEL,
      dimensions: this.EMBEDDING_DIMENSIONS,
      maxTokens: 8191,
      costPer1kTokens: 0.00002, // USD as of latest pricing
    };
  }
}

export default EmbeddingService;