// Every key includes the Clerk user id, so one account never sees another's cached data.
// Detail keys start with their list key, so invalidating a list also refreshes its details.
export const queryKeys = {
  projects: (userId?: string) => ["projects", userId] as const,
  project: (userId?: string, projectId?: string) => ["projects", userId, projectId] as const,
  messages: (userId?: string, projectId?: string) => ["messages", userId, projectId] as const,
  library: (userId?: string) => ["projects", userId, "library"] as const,
  latestGeneration: (userId?: string) => ["generations", userId, "latest"] as const,
  generation: (userId?: string, generationId?: string) => ["generations", userId, generationId] as const,
  audioUrl: (userId?: string, path?: string | null) => ["audio", userId, path] as const,
  monthStats: (userId?: string) => ["generations", userId, "month"] as const,
  voices: (userId?: string) => ["voices", userId] as const,
  usageVoiceOvers: (userId?: string) => ["usage", userId, "voice-overs"] as const,
  usageMonth: (userId?: string) => ["usage", userId, "month"] as const,
  subscription: (userId?: string) => ["subscription", userId] as const,
};
