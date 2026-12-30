// AI provider abstraction
// Implemented in Phase 3

export interface AIProvider {
  generateReply(context: string, message: string): Promise<string>;
  isAvailable(): boolean;
}