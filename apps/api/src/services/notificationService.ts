
import {
  countUnreadNotifications,
  listNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  type NotificationFilter,
} from '../repositories/notificationRepository.js';
export function getMyUnreadNotificationCount(
  userId: number,
): Promise<number> {
  return countUnreadNotifications(userId);
}

export function getMyNotifications(
  userId: number,
  query: {
    limit: number;
    offset: number;
    filter: NotificationFilter;
  },
) {
  return listNotifications(
    userId,
    query.limit,
    query.offset,
    query.filter,
  );
}

export async function markMyNotificationAsRead(
  userId: number,
  notificationId: number,
): Promise<boolean> {
  return markNotificationAsRead(notificationId, userId);
}
export function markAllMyNotificationsAsRead(
  userId: number,
): Promise<number> {
  return markAllNotificationsAsRead(userId);
}