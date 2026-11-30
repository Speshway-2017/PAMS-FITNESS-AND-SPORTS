import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import { isDummySport } from '../services/sportsConfigService';
import { useSocketEvent } from '../services/socket';

/**
 * Fetch all sports from MongoDB through the backend API.
 * Automatically invalidates and refetches when Socket.IO sportsUpdated event is received.
 */
export const useSports = () => {
  const queryClient = useQueryClient();

  // Listen to real-time socket events and invalidate query cache
  useSocketEvent('sportsUpdated', () => {
    queryClient.invalidateQueries({ queryKey: ['sports'] });
  });

  useSocketEvent('pricingUpdated', (data) => {
    if (data?.type === 'sport') {
      queryClient.invalidateQueries({ queryKey: ['sports'] });
    }
  });

  return useQuery({
    queryKey: ['sports'],
    queryFn: async () => {
      const res = await api.get('/api/services?category=sports');
      const raw = res.data?.data;
      if (Array.isArray(raw)) {
        return raw.filter((s) => !isDummySport(s));
      }
      return [];
    },
    staleTime: 1000 * 60 * 2,
  });
};

/**
 * Fetch courts from MongoDB through the backend API.
 * Filters by sportName if provided.
 * Automatically invalidates and refetches on courtsUpdated or courtAvailabilityUpdated.
 */
export const useCourts = (sportName = '') => {
  const queryClient = useQueryClient();

  useSocketEvent('courtsUpdated', () => {
    queryClient.invalidateQueries({ queryKey: ['courts'] });
  });

  useSocketEvent('courtAvailabilityUpdated', () => {
    queryClient.invalidateQueries({ queryKey: ['courts'] });
  });

  useSocketEvent('pricingUpdated', (data) => {
    if (data?.type === 'court') {
      queryClient.invalidateQueries({ queryKey: ['courts'] });
    }
  });

  return useQuery({
    queryKey: ['courts', sportName || 'all'],
    queryFn: async () => {
      const url = sportName && sportName !== 'all'
        ? `/api/courts?sport=${encodeURIComponent(sportName)}`
        : '/api/courts';
      const res = await api.get(url);
      const raw = res.data?.data;
      if (Array.isArray(raw)) {
        return raw.filter((c) => {
          if (!c || !c.name) return false;
          const cId = String(c.id || c._id || '');
          if (cId === 'court_badminton_1' || cId.startsWith('court_badminton_') || cId.startsWith('court-badminton-')) return false;
          if (c.facility === 'Main Campus') return false;
          if (String(c.description || '').toLowerCase().includes('wooden synthetic')) return false;
          if (String(c.description || '').toLowerCase().includes('tournament-ready')) return false;
          return true;
        });
      }
      return [];
    },
    staleTime: 1000 * 60 * 2,
  });
};

/**
 * Mutation to create a new sport in MongoDB.
 */
export const useCreateSport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sportData) => {
      const res = await api.post('/api/services', {
        ...sportData,
        category: 'sports',
      });
      return res.data?.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sports'] });
    },
  });
};

/**
 * Mutation to update a sport in MongoDB.
 */
export const useUpdateSport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await api.put(`/api/services/${id}`, data);
      return res.data?.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sports'] });
    },
  });
};

/**
 * Mutation to delete a sport from MongoDB.
 */
export const useDeleteSport = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sportId) => {
      const res = await api.delete(`/api/services/${sportId}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sports'] });
      queryClient.invalidateQueries({ queryKey: ['courts'] });
    },
  });
};

/**
 * Mutation to create a new court in MongoDB.
 */
export const useCreateCourt = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (courtData) => {
      const res = await api.post('/api/courts', courtData);
      return res.data?.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courts'] });
      queryClient.invalidateQueries({ queryKey: ['sports'] });
    },
  });
};

/**
 * Mutation to update court details in MongoDB.
 */
export const useUpdateCourt = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await api.put(`/api/courts/${id}`, data);
      return res.data?.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courts'] });
    },
  });
};

/**
 * Mutation to delete a court from MongoDB.
 */
export const useDeleteCourt = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (courtId) => {
      const res = await api.delete(`/api/courts/${courtId}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courts'] });
      queryClient.invalidateQueries({ queryKey: ['sports'] });
    },
  });
};

/**
 * Mutation to update court availability (slot status / booking) in MongoDB.
 */
export const useUpdateCourtAvailability = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ courtId, payload }) => {
      const res = await api.patch(`/api/courts/${courtId}/availability`, payload);
      return res.data?.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['courts'] });
      queryClient.invalidateQueries({ queryKey: ['courtAvailability', variables.courtId] });
    },
  });
};

/**
 * Hook to fetch all sports bookings for Admin Dashboard with TanStack Query and Socket.IO.
 */
export const useSportsBookings = (filters = {}) => {
  const queryClient = useQueryClient();

  useSocketEvent('bookingCreated', () => {
    queryClient.invalidateQueries({ queryKey: ['sports-bookings'] });
  });

  useSocketEvent('bookingConfirmed', () => {
    queryClient.invalidateQueries({ queryKey: ['sports-bookings'] });
  });

  useSocketEvent('bookingCancelled', () => {
    queryClient.invalidateQueries({ queryKey: ['sports-bookings'] });
  });

  return useQuery({
    queryKey: ['sports-bookings', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.sport && filters.sport !== 'all') params.append('sport', filters.sport);
      if (filters.court && filters.court !== 'all') params.append('court', filters.court);
      if (filters.date && filters.date !== 'all') params.append('date', filters.date);
      if (filters.status && filters.status !== 'all') params.append('bookingStatus', filters.status);
      if (filters.paymentStatus && filters.paymentStatus !== 'all') params.append('paymentStatus', filters.paymentStatus);
      if (filters.search) params.append('search', filters.search);

      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await api.get(`/api/bookings/admin${qs}`);
      return res.data?.data || [];
    },
    staleTime: 1000 * 30,
  });
};

/**
 * Hook to fetch customer's sports bookings with TanStack Query and Socket.IO.
 */
export const useMySportsBookings = () => {
  const queryClient = useQueryClient();

  useSocketEvent('bookingConfirmed', () => {
    queryClient.invalidateQueries({ queryKey: ['my-sports-bookings'] });
  });

  useSocketEvent('bookingCancelled', () => {
    queryClient.invalidateQueries({ queryKey: ['my-sports-bookings'] });
  });

  return useQuery({
    queryKey: ['my-sports-bookings'],
    queryFn: async () => {
      const res = await api.get('/api/bookings/my-bookings');
      return res.data?.data || [];
    },
    staleTime: 1000 * 30,
  });
};


