// What each Clerk Billing plan allows. The features on the pricing card are labels only:
// the app checks the plan itself with has({ plan: "pro" }) and picks these limits.
export const PLAN_LIMITS = {
  free: { dailyVoiceOvers: 10, clonedVoices: 1, libraryVoices: 3 },
  pro: { dailyVoiceOvers: 50, clonedVoices: Infinity, libraryVoices: Infinity },
};
