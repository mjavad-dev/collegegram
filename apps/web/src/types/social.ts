export type FollowStatus = 'NONE' | 'REQUESTED' | 'FOLLOWING';

export type Relationship = {
  following: FollowStatus;
  followsMe: boolean;
  isCloseFriend: boolean;
  blockedByMe: boolean;
};

export type UserSummary = {
  id: number;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
};
