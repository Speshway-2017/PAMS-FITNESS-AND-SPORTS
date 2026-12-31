import { io } from 'socket.io-client';
import { useEffect } from 'react';
import sessionManager from './sessionManager';
import queryClient from '../lib/queryClient';

const SOCKET_SERVER_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

let socketInstance = null;

/**
 * Returns the singleton Socket.IO connection.
 */
export const getSocket = () => {
  if (!socketInstance) {
    const token =
      sessionManager.getAuthToken() ||
      (typeof window !== 'undefined'
        ? sessionStorage.getItem('pams_auth_token') ||
        localStorage.getItem('pams_auth_token') ||
        sessionStorage.getItem('titan_token') ||
        localStorage.getItem('titan_token') ||
        localStorage.getItem('pams_admin_token') ||
        localStorage.getItem('token')
        : null);

    socketInstance = io(SOCKET_SERVER_URL, {
      auth: { token: token || '' },
      transports: ['polling', 'websocket'],
      upgrade: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
      withCredentials: true,
    });

    socketInstance.on('connect', () => {
      console.log('[Socket.IO] Connected to real-time server with id:', socketInstance.id);
      const latestToken =
        sessionManager.getAuthToken() ||
        (typeof window !== 'undefined'
          ? sessionStorage.getItem('pams_auth_token') ||
            localStorage.getItem('pams_auth_token') ||
            sessionStorage.getItem('titan_token') ||
            localStorage.getItem('titan_token') ||
            localStorage.getItem('pams_admin_token') ||
            localStorage.getItem('token')
          : null);
      if (latestToken && latestToken !== 'null' && latestToken !== 'undefined') {
        socketInstance.auth = { token: latestToken };
        socketInstance.emit('authenticate', { token: latestToken });
      }
      window.dispatchEvent(new CustomEvent('pams:realtime_reconnect_sync'));
    });

    socketInstance.on('reconnect', (attempt) => {
      console.log(`[Socket.IO] Reconnected after ${attempt} attempts. Invalidating cache for fresh data...`);
      // Refetch latest state from MongoDB on reconnect
      queryClient.invalidateQueries({ queryKey: ['sports'] });
      queryClient.invalidateQueries({ queryKey: ['courts'] });
      queryClient.invalidateQueries({ queryKey: ['courtAvailability'] });
      queryClient.invalidateQueries({ queryKey: ['trainers'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      window.dispatchEvent(new CustomEvent('pams:realtime_reconnect_sync'));
    });

    socketInstance.on('connect_error', (err) => {
      console.warn('[Socket.IO] Connection notice:', err.message);
    });

    socketInstance.on('disconnect', (reason) => {
      console.log('[Socket.IO] Disconnected:', reason);
    });

    // Central Real-time Event Invalidation Handlers

    // 1. Trainer Synchronization Events
    const handleTrainerChange = (eventName, data) => {
      console.log(`[Socket.IO] Received "${eventName}":`, data);
      queryClient.invalidateQueries({ queryKey: ['trainers'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      window.dispatchEvent(new CustomEvent('pams:realtime_trainer_updated', { detail: { event: eventName, ...data } }));
      window.dispatchEvent(new CustomEvent('pams:staff_updated', { detail: data }));
    };

    ['trainer:created', 'trainerCreated', 'trainer:updated', 'trainerUpdated', 'trainer:deleted', 'trainerDeleted', 'trainer:statusChanged', 'trainerStatusChanged'].forEach((evt) => {
      socketInstance.on(evt, (data) => handleTrainerChange(evt, data));
    });

    // 2. Staff Synchronization Events
    const handleStaffChange = (eventName, data) => {
      console.log(`[Socket.IO] Received "${eventName}":`, data);
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      window.dispatchEvent(new CustomEvent('pams:realtime_staff_updated', { detail: { event: eventName, ...data } }));
      window.dispatchEvent(new CustomEvent('pams:staff_updated', { detail: data }));
    };

    ['staff:created', 'staffCreated', 'staff:updated', 'staffUpdated', 'staff:deleted', 'staffDeleted', 'staff:statusChanged', 'staffStatusChanged'].forEach((evt) => {
      socketInstance.on(evt, (data) => handleStaffChange(evt, data));
    });

    // 2b. User & Athlete Assignment Synchronization Events
    const handleUserChange = (eventName, data) => {
      console.log(`[Socket.IO] Received "${eventName}":`, data);
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['trainers'] });
      window.dispatchEvent(new CustomEvent('pams:realtime_user_updated', { detail: { event: eventName, ...data } }));
    };

    ['userCreated', 'userUpdated', 'userDeleted', 'user:updated', 'coaching:updated', 'membership:updated'].forEach((evt) => {
      socketInstance.on(evt, (data) => handleUserChange(evt, data));
    });

    // 3. Sports & Categories
    const handleSportsChange = (eventName, data) => {
      console.log(`[Socket.IO] Received "${eventName}":`, data);
      queryClient.invalidateQueries({ queryKey: ['sports'] });
      window.dispatchEvent(new CustomEvent('pams:realtime_sports_updated', { detail: data }));
      window.dispatchEvent(new CustomEvent('pams:sports_data_updated', { detail: data }));
      window.dispatchEvent(new CustomEvent('pams_services_updated', { detail: data }));
    };

    ['sportsUpdated', 'sport:created', 'sport:updated', 'sport:deleted', 'category:updated', 'categoryUpdated'].forEach((evt) => {
      socketInstance.on(evt, (data) => handleSportsChange(evt, data));
    });

    // 4. Courts & Availability
    const handleCourtsChange = (eventName, data) => {
      console.log(`[Socket.IO] Received "${eventName}":`, data);
      queryClient.invalidateQueries({ queryKey: ['courts'] });
      queryClient.invalidateQueries({ queryKey: ['sports'] });
      window.dispatchEvent(new CustomEvent('pams:realtime_courts_updated', { detail: data }));
      window.dispatchEvent(new CustomEvent('pams_courts_updated', { detail: data }));
    };

    ['courtsUpdated', 'court:created', 'court:updated'].forEach((evt) => {
      socketInstance.on(evt, (data) => handleCourtsChange(evt, data));
    });

    socketInstance.on('courtAvailabilityUpdated', (data) => {
      console.log('[Socket.IO] Received "courtAvailabilityUpdated":', data);
      queryClient.invalidateQueries({ queryKey: ['courts'] });
      queryClient.invalidateQueries({ queryKey: ['courtAvailability', data.courtId] });
      window.dispatchEvent(new CustomEvent('pams:realtime_availability_updated', { detail: data }));
    });

    socketInstance.on('court:availabilityChanged', (data) => {
      console.log('[Socket.IO] Received "court:availabilityChanged":', data);
      queryClient.invalidateQueries({ queryKey: ['courts'] });
      queryClient.invalidateQueries({ queryKey: ['courtAvailability', data.courtId] });
      window.dispatchEvent(new CustomEvent('pams:realtime_availability_updated', { detail: data }));
    });

    // 5. Pricing
    const handlePricingChange = (eventName, data) => {
      console.log(`[Socket.IO] Received "${eventName}":`, data);
      queryClient.invalidateQueries({ queryKey: ['sports'] });
      queryClient.invalidateQueries({ queryKey: ['courts'] });
      window.dispatchEvent(new CustomEvent('pams:realtime_pricing_updated', { detail: data }));
    };

    ['pricingUpdated', 'pricing:updated'].forEach((evt) => {
      socketInstance.on(evt, (data) => handlePricingChange(evt, data));
    });

    // 6. Bookings
    const handleBookingCreated = (eventName, data) => {
      console.log(`[Socket.IO] Received "${eventName}":`, data);
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['sports-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['courts'] });
      window.dispatchEvent(new CustomEvent('pams:realtime_booking_created', { detail: data }));
      window.dispatchEvent(new CustomEvent('pams:sports_data_updated', { detail: data }));
    };

    ['bookingCreated', 'booking:created'].forEach((evt) => {
      socketInstance.on(evt, (data) => handleBookingCreated(evt, data));
    });

    const handleBookingConfirmed = (eventName, data) => {
      console.log(`[Socket.IO] Received "${eventName}":`, data);
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['sports-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['courts'] });
      queryClient.invalidateQueries({ queryKey: ['courtAvailability'] });
      window.dispatchEvent(new CustomEvent('pams:realtime_booking_confirmed', { detail: data }));
      window.dispatchEvent(new CustomEvent('pams:slot_booking_updated', { detail: data }));
      window.dispatchEvent(new CustomEvent('pams:sports_data_updated', { detail: data }));
    };

    ['bookingConfirmed', 'booking:updated'].forEach((evt) => {
      socketInstance.on(evt, (data) => handleBookingConfirmed(evt, data));
    });

    const handleBookingCancelled = (eventName, data) => {
      console.log(`[Socket.IO] Received "${eventName}":`, data);
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['sports-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['courts'] });
      queryClient.invalidateQueries({ queryKey: ['courtAvailability'] });
      window.dispatchEvent(new CustomEvent('pams:realtime_booking_cancelled', { detail: data }));
      window.dispatchEvent(new CustomEvent('pams:slot_booking_updated', { detail: data }));
      window.dispatchEvent(new CustomEvent('pams:sports_data_updated', { detail: data }));
    };

    ['bookingCancelled', 'booking:cancelled'].forEach((evt) => {
      socketInstance.on(evt, (data) => handleBookingCancelled(evt, data));
    });

    socketInstance.on('paymentStatusUpdated', (data) => {
      console.log('[Socket.IO] Received "paymentStatusUpdated":', data);
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      window.dispatchEvent(new CustomEvent('pams:realtime_payment_updated', { detail: data }));
    });

    // 7. Booking Workflow Lifecycle, Assignments & Notifications
    ['booking:new', 'booking:statusUpdated', 'trainer:assigned'].forEach((evt) => {
      socketInstance.on(evt, (data) => {
        queryClient.invalidateQueries({ queryKey: ['bookings'] });
        queryClient.invalidateQueries({ queryKey: ['trainers'] });
        queryClient.invalidateQueries({ queryKey: ['users'] });
        window.dispatchEvent(new CustomEvent('pams:workflow_booking_updated', { detail: { event: evt, ...data } }));
        if (evt === 'trainer:assigned') {
          window.dispatchEvent(new CustomEvent('pams:realtime_trainer_updated', { detail: { event: evt, ...data } }));
          window.dispatchEvent(new CustomEvent('pams:realtime_user_updated', { detail: { event: evt, ...data } }));
        }
      });
    });

    // 8. Attendance, Enquiries & Tickets
    ['attendance:created', 'attendance:updated'].forEach((evt) => {
      socketInstance.on(evt, (data) => {
        queryClient.invalidateQueries({ queryKey: ['attendance'] });
        window.dispatchEvent(new CustomEvent('pams:realtime_attendance_updated', { detail: { event: evt, ...data } }));
      });
    });

    ['enquiry:created', 'enquiry:updated'].forEach((evt) => {
      socketInstance.on(evt, (data) => {
        queryClient.invalidateQueries({ queryKey: ['enquiries'] });
        window.dispatchEvent(new CustomEvent('pams:realtime_enquiry_updated', { detail: { event: evt, ...data } }));
      });
    });

    ['ticket:created', 'ticket:updated'].forEach((evt) => {
      socketInstance.on(evt, (data) => {
        queryClient.invalidateQueries({ queryKey: ['tickets'] });
        window.dispatchEvent(new CustomEvent('pams:realtime_ticket_updated', { detail: { event: evt, ...data } }));
      });
    });

    socketInstance.on('notification:new', (data) => {
      window.dispatchEvent(new CustomEvent('pams:realtime_notification', { detail: data }));
    });

    socketInstance.on('chat:message', (data) => {
      window.dispatchEvent(new CustomEvent('pams:realtime_chat_message', { detail: data }));
    });
  }

  return socketInstance;
};

/**
 * Re-authenticates the active Socket.IO connection whenever login/logout occurs in the SPA.
 */
export const refreshSocketAuth = (explicitToken = null) => {
  try {
    const token =
      explicitToken ||
      sessionManager.getAuthToken() ||
      (typeof window !== 'undefined'
        ? sessionStorage.getItem('pams_auth_token') ||
          localStorage.getItem('pams_auth_token') ||
          sessionStorage.getItem('titan_token') ||
          localStorage.getItem('titan_token') ||
          localStorage.getItem('token')
        : '') ||
      '';
    const socket = getSocket();
    socket.auth = { token };
    socket.emit('authenticate', { token });
  } catch (err) {
    console.warn('[Socket.IO] refreshSocketAuth warning:', err.message);
  }
};

/**
 * Custom React Hook to subscribe to a Socket.IO event with automatic cleanup on unmount.
 * Prevents duplicate listeners and ensures clean component lifecycle.
 */
export const useSocketEvent = (eventName, handler) => {
  useEffect(() => {
    if (!eventName || typeof handler !== 'function') return;

    const socket = getSocket();
    socket.on(eventName, handler);

    return () => {
      socket.off(eventName, handler);
    };
  }, [eventName, handler]);
};

export default getSocket;

