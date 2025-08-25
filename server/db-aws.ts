// AWS-compatible database configuration for NeuroBridge
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from "@shared/schema";

// AWS RDS PostgreSQL connection configuration
const connectionString = process.env.AWS_DATABASE_URL || process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "AWS_DATABASE_URL or DATABASE_URL must be set. Did you forget to configure the AWS database?",
  );
}

// Production-ready connection configuration
const client = postgres(connectionString, {
  ssl: process.env.NODE_ENV === 'production' ? 'require' : false,
  max: 20, // Maximum number of connections
  idle_timeout: 20, // Close idle connections after 20 seconds
  connect_timeout: 60, // Connection timeout in seconds
  prepare: false, // Disable prepared statements for compatibility
  transform: {
    // Handle JSON columns properly
    undefined: null,
  },
  connection: {
    application_name: 'neurobridge-api',
    timezone: 'UTC',
  },
});

// Export the drizzle database instance
export const db = drizzle(client, { 
  schema,
  logger: process.env.NODE_ENV === 'development' 
});

// Health check function for AWS health checks
export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    await client`SELECT 1`;
    return true;
  } catch (error) {
    console.error('Database health check failed:', error);
    return false;
  }
}

// Graceful shutdown for AWS ECS
export async function closeDatabaseConnection(): Promise<void> {
  try {
    await client.end();
    console.log('Database connection closed gracefully');
  } catch (error) {
    console.error('Error closing database connection:', error);
  }
}

// Handle process termination gracefully
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing database connection...');
  await closeDatabaseConnection();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, closing database connection...');
  await closeDatabaseConnection();
  process.exit(0);
});