import { AppError } from '../middleware/errors.js';
import {
  acceptFollowRequest,
  listPendingRequests,
  rejectFollowRequest,
  type FollowRequestUser,
} from '../repositories/notificationRepository.js';

const NOT_FOUND = () =>
  new AppError(404, 'REQUEST_NOT_FOUND', 'این درخواست دیگر وجود ندارد.');

export function listMyFollowRequests(userId: number): Promise<FollowRequestUser[]> {
  return listPendingRequests(userId);
}

export async function acceptMyFollowRequest(userId: number, followerId: number): Promise<void> {
  if (!(await acceptFollowRequest(userId, followerId))) throw NOT_FOUND();
}

export async function rejectMyFollowRequest(userId: number, followerId: number): Promise<void> {
  if (!(await rejectFollowRequest(userId, followerId))) throw NOT_FOUND();
}