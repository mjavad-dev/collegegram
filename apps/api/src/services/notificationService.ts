import { countUnreadNotifications } from '../repositories/notificationRepository.js';

export function getMyUnreadNotificationCount(userId: number): Promise<number> {
  return countUnreadNotifications(userId);
}