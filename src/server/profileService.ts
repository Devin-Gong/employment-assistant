import type { UserProfile } from "@/shared/types";
import { DEFAULT_PROFILE } from "./seedData";

export function getProfile(profileId: string): UserProfile | null {
  return profileId === DEFAULT_PROFILE.id ? DEFAULT_PROFILE : null;
}

export function isProfileComplete(profile: UserProfile): boolean {
  return (
    profile.role.trim().length > 0 &&
    profile.experiences.length > 0 &&
    profile.skills.length > 0 &&
    profile.interests.length > 0 &&
    profile.resources.cityAccess.length > 0 &&
    profile.resources.weeklyHours > 0
  );
}
