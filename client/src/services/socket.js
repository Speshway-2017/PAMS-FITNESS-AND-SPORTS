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
    });

    socketInstance.on('reconnect', (attempt) => {
      console.log(`[Socket.IO] Reconnected after ${attempt} attempts. Invalidating cache for fresh data...`);
      // Refetch latest state from MongoDB on reconnect
      queryClient.invalidateQueries({ queryKey: ['sports'] });
      queryClient.invalidateQueries({ queryKey: ['courts'] });
      queryClient.invalidateQueries({ queryKey: ['courtAvailability'] });
    });

    socketInstance.on('connect_error', (err) => {
      console.warn('[Socket.IO] Connection notice:', err.message);
    });

    socketInstance.on('disconnect', (reason) => {
      console.log('[Socket.IO] Disconnected:', reason);
    });

    // Central Real-time Event Invalidation Handlers
    socketInstance.on('sportsUpdated', (data) => {
      console.log('[Socket.IO] Received "sportsUpdated":', data);
      queryClient.invalidateQueries({ queryKey: ['sports'] });
      window.dispatchEvent(new CustomEvent('pams:realtime_sports_updated', { detail: data }));
    });

    socketInstance.on('courtsUpdated', (data) => {
      console.log('[Socket.IO] Received "courtsUpdated":', data);
      queryClient.invalidateQueries({ queryKey: ['courts'] });
      queryClient.invalidateQueries({ queryKey: ['sports'] });
      window.dispatchEvent(new CustomEvent('pams:realtime_courts_updated', { detail: data }));
    });

    socketInstance.on('courtAvailabilityUpdated', (data) => {
      console.log('[Socket.IO] Received "courtAvailabilityUpdated":', data);
      queryClient.invalidateQueries({ queryKey: ['courts'] });
      queryClient.invalidateQueries({ queryKey: ['courtAvailability', data.courtId] });
      window.dispatchEvent(new CustomEvent('pams:realtime_availability_updated', { detail: data }));
    });

    socketInstance.on('pricingUpdated', (data) => {
      console.log('[Socket.IO] Received "pricingUpdated":', data);
      queryClient.invalidateQueries({ queryKey: ['sports'] });
      queryClient.invalidateQueries({ queryKey: ['courts'] });
      window.dispatchEvent(new CustomEvent('pams:realtime_pricing_updated', { detail: data }));
    });

    socketInstance.on('bookingCreated', (data) => {
      console.log('[Socket.IO] Received "bookingCreated":', data);
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['sports-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['courts'] });
      window.dispatchEvent(new CustomEvent('pams:realtime_booking_created', { detail: data }));
    });

    socketInstance.on('bookingConfirmed', (data) => {
      console.log('[Socket.IO] Received "bookingConfirmed":', data);
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['sports-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['courts'] });
      queryClient.invalidateQueries({ queryKey: ['courtAvailability'] });
      window.dispatchEvent(new CustomEvent('pams:realtime_booking_confirmed', { detail: data }));
      window.dispatchEvent(new CustomEvent('pams:slot_booking_updated', { detail: data }));
    });

    socketInstance.on('bookingCancelled', (data) => {
      console.log('[Socket.IO] Received "bookingCancelled":', data);
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['sports-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['courts'] });
      queryClient.invalidateQueries({ queryKey: ['courtAvailability'] });
      window.dispatchEvent(new CustomEvent('pams:realtime_booking_cancelled', { detail: data }));
      window.dispatchEvent(new CustomEvent('pams:slot_booking_updated', { detail: data }));
    });

    socketInstance.on('paymentStatusUpdated', (data) => {
      console.log('[Socket.IO] Received "paymentStatusUpdated":', data);
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      window.dispatchEvent(new CustomEvent('pams:realtime_payment_updated', { detail: data }));
    });
  }

  return socketInstance;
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

