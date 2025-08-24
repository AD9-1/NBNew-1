import { db } from "../db";
import { ragDocumentChunks, ragDocuments, ragQueries } from "@shared/schema";
import { desc, eq, sql, and } from "drizzle-orm";
import EmbeddingService, { SimilaritySearchResult } from "./embeddingService";
import type { InsertRagDocumentChunk, InsertRagQuery } from "@shared/schema";

export interface RetrievalOptions {
  limit?: number;
  similarityThreshold?: number;
  categories?: string[];
  language?: string;
  targetAudience?: string[];
}

export interface RetrievalResult {
  chunks: SimilaritySearchResult[];
  query: string;
  totalResults: number;
  processingTime: number;
}

export class RagVectorService {
  
  /**
   * Store document chunk with its embedding
   */
  static async storeChunk(chunk: InsertRagDocumentChunk): Promise<number> {
    try {
      const [insertedChunk] = await db.insert(ragDocumentChunks).values(chunk).returning();
      return insertedChunk.id;
    } catch (error) {
      console.error("Error storing chunk:", error);
      throw new Error("Failed to store document chunk");
    }
  }

  /**
   * Store multiple chunks in batch
   */
  static async storeChunksBatch(chunks: InsertRagDocumentChunk[]): Promise<number[]> {
    try {
      const insertedChunks = await db.insert(ragDocumentChunks).values(chunks).returning();
      return insertedChunks.map(chunk => chunk.id);
    } catch (error) {
      console.error("Error storing chunks batch:", error);
      throw new Error("Failed to store document chunks");
    }
  }

  /**
   * Perform similarity search using cosine similarity
   */
  static async searchSimilar(
    queryText: string, 
    options: RetrievalOptions = {}
  ): Promise<RetrievalResult> {
    const startTime = Date.now();
    
    try {
      // Generate embedding for the query
      const { embedding: queryEmbedding } = await EmbeddingService.generateEmbedding(queryText);
      
      // Store the query for analytics
      await this.logQuery(queryText, queryEmbedding);

      // Build where conditions
      const whereConditions = [eq(ragDocuments.isActive, true)];

      // Apply filters
      if (options.categories && options.categories.length > 0) {
        whereConditions.push(
          sql`${ragDocuments.category} = ANY(${options.categories})`
        );
      }

      if (options.language) {
        whereConditions.push(eq(ragDocuments.language, options.language));
      }

      if (options.targetAudience && options.targetAudience.length > 0) {
        whereConditions.push(
          sql`${ragDocuments.targetAudience} = ANY(${options.targetAudience}) OR ${ragDocuments.targetAudience} = 'general'`
        );
      }

      // Fetch all chunks with their document info
      const chunks = await db
        .select({
          id: ragDocumentChunks.id,
          content: ragDocumentChunks.content,
          embedding: ragDocumentChunks.embedding,
          documentId: ragDocumentChunks.documentId,
          documentTitle: ragDocuments.title,
          category: ragDocuments.category,
          language: ragDocuments.language,
          targetAudience: ragDocuments.targetAudience,
          isActive: ragDocuments.isActive,
        })
        .from(ragDocumentChunks)
        .innerJoin(ragDocuments, eq(ragDocumentChunks.documentId, ragDocuments.id))
        .where(and(...whereConditions));

      // Calculate similarities and sort
      const results: SimilaritySearchResult[] = chunks
        .filter(chunk => chunk.embedding && Array.isArray(chunk.embedding))
        .map(chunk => {
          const similarity = EmbeddingService.cosineSimilarity(
            queryEmbedding, 
            chunk.embedding as number[]
          );

          return {
            chunkId: chunk.id,
            content: chunk.content,
            similarity: similarity,
            documentId: chunk.documentId,
            documentTitle: chunk.documentTitle || '',
            category: chunk.category || '',
          };
        })
        .filter(result => result.similarity >= (options.similarityThreshold || 0.3))
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, options.limit || 5);

      const processingTime = Date.now() - startTime;

      return {
        chunks: results,
        query: queryText,
        totalResults: results.length,
        processingTime,
      };

    } catch (error) {
      console.error("Error in similarity search:", error);
      throw new Error("Failed to perform similarity search");
    }
  }

  /**
   * Get chunks by document ID
   */
  static async getChunksByDocumentId(documentId: number): Promise<any[]> {
    try {
      return await db
        .select()
        .from(ragDocumentChunks)
        .where(eq(ragDocumentChunks.documentId, documentId))
        .orderBy(ragDocumentChunks.chunkIndex);
    } catch (error) {
      console.error("Error fetching chunks by document ID:", error);
      throw new Error("Failed to fetch document chunks");
    }
  }

  /**
   * Update chunk embedding
   */
  static async updateChunkEmbedding(chunkId: number, embedding: number[]): Promise<void> {
    try {
      await db
        .update(ragDocumentChunks)
        .set({ 
          embedding: embedding,
          embeddingModel: EmbeddingService.getModelInfo().model 
        })
        .where(eq(ragDocumentChunks.id, chunkId));
    } catch (error) {
      console.error("Error updating chunk embedding:", error);
      throw new Error("Failed to update chunk embedding");
    }
  }

  /**
   * Delete chunks by document ID
   */
  static async deleteChunksByDocumentId(documentId: number): Promise<void> {
    try {
      await db
        .delete(ragDocumentChunks)
        .where(eq(ragDocumentChunks.documentId, documentId));
    } catch (error) {
      console.error("Error deleting chunks:", error);
      throw new Error("Failed to delete document chunks");
    }
  }

  /**
   * Get chunk statistics
   */
  static async getChunkStats(): Promise<{
    totalChunks: number;
    chunksWithEmbeddings: number;
    averageTokens: number;
    documentsCovered: number;
  }> {
    try {
      const [stats] = await db
        .select({
          totalChunks: sql<number>`count(*)`,
          chunksWithEmbeddings: sql<number>`count(*) filter (where embedding is not null)`,
          averageTokens: sql<number>`avg(token_count)`,
          documentsCovered: sql<number>`count(distinct document_id)`,
        })
        .from(ragDocumentChunks);

      return {
        totalChunks: stats.totalChunks || 0,
        chunksWithEmbeddings: stats.chunksWithEmbeddings || 0,
        averageTokens: Math.round(stats.averageTokens || 0),
        documentsCovered: stats.documentsCovered || 0,
      };
    } catch (error) {
      console.error("Error getting chunk stats:", error);
      throw new Error("Failed to get chunk statistics");
    }
  }

  /**
   * Log query for analytics and improvement
   */
  private static async logQuery(queryText: string, embedding: number[], userId?: string): Promise<void> {
    try {
      const queryData: InsertRagQuery = {
        userId: userId,
        queryText: queryText,
        embedding: embedding,
        retrievedChunks: null,
        responseGenerated: null,
        userFeedback: null,
        language: 'en', // Default, could be detected
      };

      await db.insert(ragQueries).values(queryData);
    } catch (error) {
      console.error("Error logging query:", error);
      // Don't throw error for logging failures
    }
  }

  /**
   * Get query analytics
   */
  static async getQueryAnalytics(limit: number = 100): Promise<any[]> {
    try {
      return await db
        .select({
          id: ragQueries.id,
          queryText: ragQueries.queryText,
          userFeedback: ragQueries.userFeedback,
          language: ragQueries.language,
          createdAt: ragQueries.createdAt,
        })
        .from(ragQueries)
        .orderBy(desc(ragQueries.createdAt))
        .limit(limit);
    } catch (error) {
      console.error("Error getting query analytics:", error);
      throw new Error("Failed to get query analytics");
    }
  }

  /**
   * Recompute embeddings for all chunks
   */
  static async recomputeAllEmbeddings(): Promise<{
    processed: number;
    failed: number;
  }> {
    try {
      const chunks = await db
        .select({
          id: ragDocumentChunks.id,
          content: ragDocumentChunks.content,
        })
        .from(ragDocumentChunks);

      let processed = 0;
      let failed = 0;

      // Process in batches to avoid rate limits
      const batchSize = 50;
      for (let i = 0; i < chunks.length; i += batchSize) {
        const batch = chunks.slice(i, i + batchSize);
        
        try {
          const embeddings = await EmbeddingService.generateEmbeddingsBatch(
            batch.map(chunk => chunk.content)
          );

          // Update each chunk with its embedding
          for (let j = 0; j < batch.length; j++) {
            try {
              await this.updateChunkEmbedding(batch[j].id, embeddings[j].embedding);
              processed++;
            } catch (updateError) {
              console.error(`Failed to update chunk ${batch[j].id}:`, updateError);
              failed++;
            }
          }

          // Small delay to respect rate limits
          await new Promise(resolve => setTimeout(resolve, 1000));

        } catch (batchError) {
          console.error(`Batch embedding failed for indices ${i}-${i + batchSize}:`, batchError);
          failed += batch.length;
        }
      }

      return { processed, failed };
    } catch (error) {
      console.error("Error recomputing embeddings:", error);
      throw new Error("Failed to recompute embeddings");
    }
  }
}

export default RagVectorService;