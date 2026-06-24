// Predefined color palette for patient avatars
const colorPalette = [
  { bg: 'rgba(59, 130, 246, 0.15)', text: '#1d4ed8' },      // Blue
  { bg: 'rgba(139, 92, 246, 0.15)', text: '#6d28d9' },      // Purple
  { bg: 'rgba(16, 185, 129, 0.15)', text: '#065f46' },      // Green
  { bg: 'rgba(245, 158, 11, 0.15)', text: '#b45309' },      // Amber
  { bg: 'rgba(239, 68, 68, 0.15)', text: '#991b1b' },       // Red
  { bg: 'rgba(236, 72, 153, 0.15)', text: '#be185d' },      // Pink
  { bg: 'rgba(14, 165, 233, 0.15)', text: '#0369a1' },      // Sky
  { bg: 'rgba(168, 85, 247, 0.15)', text: '#6b21a8' },      // Fuchsia
  { bg: 'rgba(34, 197, 94, 0.15)', text: '#166534' },       // Emerald
  { bg: 'rgba(244, 63, 94, 0.15)', text: '#be185d' },       // Rose
  { bg: 'rgba(251, 191, 36, 0.15)', text: '#92400e' },      // Yellow
  { bg: 'rgba(96, 165, 250, 0.15)', text: '#1e40af' },      // Light Blue
];

/**
 * Generate a consistent color for a patient based on their ID
 * Same patient ID will always get the same color
 */
export function getPatientColor(patientId: string): { bg: string; text: string } {
  // Create a hash from patient ID to get consistent index
  let hash = 0;
  for (let i = 0; i < patientId.length; i++) {
    const char = patientId.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }

  const index = Math.abs(hash) % colorPalette.length;
  return colorPalette[index];
}
