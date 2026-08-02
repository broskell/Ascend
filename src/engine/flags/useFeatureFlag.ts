import { useFeatureFlags } from "./feature-flags";

export function useFeatureFlag(key: string): boolean {
  return useFeatureFlags((state) => state.isEnabled(key));
}
