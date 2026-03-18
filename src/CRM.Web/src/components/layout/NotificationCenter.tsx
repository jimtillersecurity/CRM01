import { useState, useEffect, useCallback } from 'react';
import {
  Popover,
  List,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Typography,
  Box,
  Button,
  Divider,
  Chip,
} from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';
import WarningIcon from '@mui/icons-material/Warning';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { Notification, NotificationType } from '../../types';
import { getNotifications, markAsRead, markAllAsRead } from '../../api/notifications';
import { useUiStore } from '../../stores/uiStore';

interface NotificationCenterProps {
  anchorEl: HTMLElement | null;
  onClose: () => void;
}

const iconMap: Record<NotificationType, React.ReactNode> = {
  [NotificationType.Info]: <InfoIcon color="info" fontSize="small" />,
  [NotificationType.Warning]: <WarningIcon color="warning" fontSize="small" />,
  [NotificationType.Success]: <CheckCircleIcon color="success" fontSize="small" />,
  [NotificationType.Error]: <ErrorIcon color="error" fontSize="small" />,
};

function NotificationCenter({ anchorEl, onClose }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const setNotificationCount = useUiStore((s) => s.setNotificationCount);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getNotifications({ pageSize: 20 });
      setNotifications(res.data.items);
      setNotificationCount(res.data.items.filter((n) => !n.isRead).length);
    } catch {
      // silently handle
    } finally {
      setLoading(false);
    }
  }, [setNotificationCount]);

  useEffect(() => {
    if (anchorEl) {
      fetchNotifications();
    }
  }, [anchorEl, fetchNotifications]);

  const handleMarkRead = async (id: string) => {
    try {
      await markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      );
      setNotificationCount((prev: number) => Math.max(0, prev - 1));
    } catch {
      // silently handle
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setNotificationCount(0);
    } catch {
      // silently handle
    }
  };

  return (
    <Popover
      open={Boolean(anchorEl)}
      anchorEl={anchorEl}
      onClose={onClose}
      transformOrigin={{ horizontal: 'right', vertical: 'top' }}
      anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      slotProps={{ paper: { sx: { width: 380, maxHeight: 480 } } }}
    >
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" fontSize="1rem" fontWeight={600}>
          Notifications
        </Typography>
        <Button size="small" onClick={handleMarkAllRead}>
          Mark all read
        </Button>
      </Box>
      <Divider />
      {loading ? (
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Loading...
          </Typography>
        </Box>
      ) : notifications.length === 0 ? (
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            No notifications
          </Typography>
        </Box>
      ) : (
        <List dense sx={{ py: 0 }}>
          {notifications.map((notification) => (
            <ListItemButton
              key={notification.id}
              onClick={() => handleMarkRead(notification.id)}
              sx={{
                bgcolor: notification.isRead ? 'transparent' : 'action.hover',
                borderBottom: 1,
                borderColor: 'divider',
              }}
            >
              <ListItemIcon sx={{ minWidth: 36 }}>
                {iconMap[notification.type]}
              </ListItemIcon>
              <ListItemText
                primary={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" fontWeight={notification.isRead ? 400 : 600}>
                      {notification.title}
                    </Typography>
                    {!notification.isRead && (
                      <Chip label="New" size="small" color="primary" sx={{ height: 18, fontSize: '0.65rem' }} />
                    )}
                  </Box>
                }
                secondary={
                  <Box>
                    <Typography variant="caption" display="block" color="text.secondary">
                      {notification.message}
                    </Typography>
                    <Typography variant="caption" color="text.disabled">
                      {formatDistanceToNow(parseISO(notification.createdAt), { addSuffix: true })}
                    </Typography>
                  </Box>
                }
              />
            </ListItemButton>
          ))}
        </List>
      )}
    </Popover>
  );
}

export default NotificationCenter;
