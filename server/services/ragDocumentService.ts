import { db } from "../db";
import { ragDocuments, ragDocumentChunks } from "@shared/schema";
import { desc, eq, sql, and, like, inArray } from "drizzle-orm";
import EmbeddingService from "./embeddingService";
import RagVectorService from "./ragVectorService";
import type { InsertRagDocument, RagDocument } from "@shared/schema";

export interface DocumentProcessingResult {
  documentId: number;
  chunksCreated: number;
  embeddingsGenerated: number;
  processingTime: number;
  errors: string[];
}

export interface DocumentSearchOptions {
  categories?: string[];
  language?: string;
  targetAudience?: string[];
  sourceType?: string[];
  evidenceLevel?: string[];
  isActive?: boolean;
  limit?: number;
  offset?: number;
}

export class RagDocumentService {

  /**
   * Add a new document to the knowledge base
   */
  static async addDocument(documentData: InsertRagDocument): Promise<DocumentProcessingResult> {
    const startTime = Date.now();
    const errors: string[] = [];
    
    try {
      // Auto-categorize if not provided
      if (!documentData.category) {
        documentData.category = EmbeddingService.categorizeContent(
          documentData.content, 
          documentData.title
        );
      }

      // Auto-extract tags if not provided
      if (!documentData.tags) {
        const keywords = EmbeddingService.extractKeywords(
          documentData.title + " " + documentData.content
        );
        documentData.tags = keywords;
      }

      // Insert the document
      const [insertedDoc] = await db.insert(ragDocuments).values(documentData).returning();
      
      // Process document into chunks
      const { chunksCreated, embeddingsGenerated, chunkErrors } = await this.processDocumentChunks(
        insertedDoc.id, 
        insertedDoc.content
      );

      errors.push(...chunkErrors);

      const processingTime = Date.now() - startTime;

      return {
        documentId: insertedDoc.id,
        chunksCreated,
        embeddingsGenerated,
        processingTime,
        errors,
      };

    } catch (error) {
      console.error("Error adding document:", error);
      throw new Error("Failed to add document to knowledge base");
    }
  }

  /**
   * Process document content into chunks with embeddings
   */
  static async processDocumentChunks(
    documentId: number, 
    content: string
  ): Promise<{
    chunksCreated: number;
    embeddingsGenerated: number;
    chunkErrors: string[];
  }> {
    const errors: string[] = [];
    let chunksCreated = 0;
    let embeddingsGenerated = 0;

    try {
      // Split content into chunks
      const textChunks = EmbeddingService.chunkText(content, 512, 50);
      
      if (textChunks.length === 0) {
        errors.push("No valid chunks created from document content");
        return { chunksCreated: 0, embeddingsGenerated: 0, chunkErrors: errors };
      }

      // Generate embeddings for all chunks
      const embeddings = await EmbeddingService.generateEmbeddingsBatch(textChunks);

      // Prepare chunk data for batch insert
      const chunkData = textChunks.map((chunk, index) => ({
        documentId,
        chunkIndex: index,
        content: chunk,
        embedding: embeddings[index]?.embedding || null,
        embeddingModel: EmbeddingService.getModelInfo().model,
        tokenCount: embeddings[index]?.tokenCount || 0,
      }));

      // Store chunks in batch
      const chunkIds = await RagVectorService.storeChunksBatch(chunkData);
      
      chunksCreated = chunkIds.length;
      embeddingsGenerated = chunkData.filter(chunk => chunk.embedding !== null).length;

      if (embeddingsGenerated < chunksCreated) {
        errors.push(`Only ${embeddingsGenerated} out of ${chunksCreated} chunks received embeddings`);
      }

    } catch (error) {
      console.error("Error processing document chunks:", error);
      errors.push(`Failed to process chunks: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return { chunksCreated, embeddingsGenerated, chunkErrors: errors };
  }

  /**
   * Update an existing document
   */
  static async updateDocument(
    documentId: number, 
    updates: Partial<InsertRagDocument>
  ): Promise<RagDocument> {
    try {
      // If content is being updated, reprocess chunks
      if (updates.content) {
        // Delete existing chunks
        await RagVectorService.deleteChunksByDocumentId(documentId);
        
        // Reprocess with new content
        await this.processDocumentChunks(documentId, updates.content);
      }

      // Update the document
      const [updatedDoc] = await db
        .update(ragDocuments)
        .set({ 
          ...updates, 
          updatedAt: new Date() 
        })
        .where(eq(ragDocuments.id, documentId))
        .returning();

      if (!updatedDoc) {
        throw new Error("Document not found");
      }

      return updatedDoc;

    } catch (error) {
      console.error("Error updating document:", error);
      throw new Error("Failed to update document");
    }
  }

  /**
   * Get document by ID
   */
  static async getDocumentById(id: number): Promise<RagDocument | null> {
    try {
      const [document] = await db
        .select()
        .from(ragDocuments)
        .where(eq(ragDocuments.id, id));

      return document || null;
    } catch (error) {
      console.error("Error fetching document:", error);
      throw new Error("Failed to fetch document");
    }
  }

  /**
   * Search documents with filtering options
   */
  static async searchDocuments(options: DocumentSearchOptions = {}): Promise<{
    documents: RagDocument[];
    total: number;
  }> {
    try {
      // Build where conditions
      const conditions = [];

      if (options.categories && options.categories.length > 0) {
        conditions.push(inArray(ragDocuments.category, options.categories));
      }

      if (options.language) {
        conditions.push(eq(ragDocuments.language, options.language));
      }

      if (options.targetAudience && options.targetAudience.length > 0) {
        conditions.push(
          sql`${ragDocuments.targetAudience} = ANY(${options.targetAudience}) OR ${ragDocuments.targetAudience} = 'general'`
        );
      }

      if (options.sourceType && options.sourceType.length > 0) {
        conditions.push(inArray(ragDocuments.sourceType, options.sourceType));
      }

      if (options.evidenceLevel && options.evidenceLevel.length > 0) {
        conditions.push(inArray(ragDocuments.evidenceLevel, options.evidenceLevel));
      }

      if (options.isActive !== undefined) {
        conditions.push(eq(ragDocuments.isActive, options.isActive));
      }

      const whereClause = conditions.length > 0 
        ? (conditions.length === 1 ? conditions[0] : and(...conditions))
        : undefined;

      // Execute queries
      let documentsQuery = db
        .select()
        .from(ragDocuments)
        .orderBy(desc(ragDocuments.updatedAt));

      if (whereClause) {
        documentsQuery = documentsQuery.where(whereClause);
      }

      if (options.limit) {
        documentsQuery = documentsQuery.limit(options.limit);
      }

      if (options.offset) {
        documentsQuery = documentsQuery.offset(options.offset);
      }

      let countQuery = db
        .select({ count: sql<number>`count(*)` })
        .from(ragDocuments);

      if (whereClause) {
        countQuery = countQuery.where(whereClause);
      }

      const [documents, countResult] = await Promise.all([
        documentsQuery,
        countQuery
      ]);

      return {
        documents,
        total: countResult[0]?.count || 0,
      };

    } catch (error) {
      console.error("Error searching documents:", error);
      throw new Error("Failed to search documents");
    }
  }

  /**
   * Delete document and its chunks
   */
  static async deleteDocument(id: number): Promise<void> {
    try {
      // Delete associated chunks first
      await RagVectorService.deleteChunksByDocumentId(id);
      
      // Delete the document
      await db
        .delete(ragDocuments)
        .where(eq(ragDocuments.id, id));

    } catch (error) {
      console.error("Error deleting document:", error);
      throw new Error("Failed to delete document");
    }
  }

  /**
   * Toggle document active status
   */
  static async toggleDocumentStatus(id: number, isActive: boolean): Promise<RagDocument> {
    try {
      const [updatedDoc] = await db
        .update(ragDocuments)
        .set({ 
          isActive, 
          updatedAt: new Date() 
        })
        .where(eq(ragDocuments.id, id))
        .returning();

      if (!updatedDoc) {
        throw new Error("Document not found");
      }

      return updatedDoc;

    } catch (error) {
      console.error("Error toggling document status:", error);
      throw new Error("Failed to toggle document status");
    }
  }

  /**
   * Get document statistics
   */
  static async getDocumentStats(): Promise<{
    totalDocuments: number;
    activeDocuments: number;
    categoryCounts: Record<string, number>;
    languageCounts: Record<string, number>;
    recentDocuments: number;
  }> {
    try {
      const [totalStats] = await db
        .select({
          total: sql<number>`count(*)`,
          active: sql<number>`count(*) filter (where is_active = true)`,
          recent: sql<number>`count(*) filter (where created_at > now() - interval '30 days')`,
        })
        .from(ragDocuments);

      const categoryStats = await db
        .select({
          category: ragDocuments.category,
          count: sql<number>`count(*)`,
        })
        .from(ragDocuments)
        .where(eq(ragDocuments.isActive, true))
        .groupBy(ragDocuments.category);

      const languageStats = await db
        .select({
          language: ragDocuments.language,
          count: sql<number>`count(*)`,
        })
        .from(ragDocuments)
        .where(eq(ragDocuments.isActive, true))
        .groupBy(ragDocuments.language);

      const categoryCounts = categoryStats.reduce((acc, stat) => {
        acc[stat.category] = stat.count;
        return acc;
      }, {} as Record<string, number>);

      const languageCounts = languageStats.reduce((acc, stat) => {
        acc[stat.language || 'unknown'] = stat.count;
        return acc;
      }, {} as Record<string, number>);

      return {
        totalDocuments: totalStats.total || 0,
        activeDocuments: totalStats.active || 0,
        categoryCounts,
        languageCounts,
        recentDocuments: totalStats.recent || 0,
      };

    } catch (error) {
      console.error("Error getting document stats:", error);
      throw new Error("Failed to get document statistics");
    }
  }

  /**
   * Bulk import documents from an array
   */
  static async bulkImportDocuments(documents: InsertRagDocument[]): Promise<{
    successful: number;
    failed: number;
    errors: string[];
  }> {
    let successful = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const doc of documents) {
      try {
        await this.addDocument(doc);
        successful++;
      } catch (error) {
        failed++;
        errors.push(`Failed to import "${doc.title}": ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      // Small delay to avoid overwhelming the system
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    return { successful, failed, errors };
  }

  /**
   * Get available categories
   */
  static async getAvailableCategories(): Promise<string[]> {
    try {
      const categories = await db
        .selectDistinct({ category: ragDocuments.category })
        .from(ragDocuments)
        .where(eq(ragDocuments.isActive, true));

      return categories.map(c => c.category).sort();
    } catch (error) {
      console.error("Error getting categories:", error);
      throw new Error("Failed to get available categories");
    }
  }

  /**
   * Get available source types
   */
  static async getAvailableSourceTypes(): Promise<string[]> {
    try {
      const sourceTypes = await db
        .selectDistinct({ sourceType: ragDocuments.sourceType })
        .from(ragDocuments)
        .where(eq(ragDocuments.isActive, true));

      return sourceTypes.map(s => s.sourceType).sort();
    } catch (error) {
      console.error("Error getting source types:", error);
      throw new Error("Failed to get available source types");
    }
  }
}

export default RagDocumentService;