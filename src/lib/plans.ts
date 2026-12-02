// What each Clerk Billing plan allows. The features on the pricing card are labels only:
// the app checks the plan itself with has({ plan: "pro" }) and picks these limits.
// Voice-overs are counted per calendar month on both plans.
export const PLAN_LIMITS = {
  free: { monthlyVoiceOvers: 10, clonedVoices: 1, libraryVoices: 3 },
  pro: { monthlyVoiceOvers: 300, clonedVoices: Infinity, libraryVoices: Infinity },
};
