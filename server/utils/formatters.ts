// Utility functions for formatting data

/**
 * Formats a user's full name from firstName and lastName
 * @param firstName - User's first name (can be null)
 * @param lastName - User's last name (can be null)
 * @param fallback - Fallback value if no names are provided
 * @returns Formatted full name
 */
export function formatFullName(
  firstName: string | null,
  lastName: string | null,
  fallback: string = 'User'
): string {
  const fullName = `${firstName || ''} ${lastName || ''}`.trim();
  return fullName || fallback;
}

/**
 * Formats a date for display
 * @param date - Date to format
 * @returns Formatted date string
 */
export function formatDate(date: Date): string {
  return date.toLocaleDateString();
}

/**
 * Capitalizes the first letter of a string
 * @param str - String to capitalize
 * @returns Capitalized string
 */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}