import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Calendar, MapPin, Users, User, ArrowLeft } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { useAppDispatch, useAppSelector } from '../hooks';
import { selectLoggedInUser, showPopup } from '../features/auth/authSlice';

interface Host {
  _id: string;
  username: string;
  fullName: string;
  avatar: string;
}

interface Event {
  _id: string;
  title: string;
  description: string;
  location: string;
  date: string;
  maxParticipants: number;
  host: Host;
  participantCount?: number;
  isAttending?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const EventDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectLoggedInUser);
  
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [joinLoading, setJoinLoading] = useState(false);
  const [leaveLoading, setLeaveLoading] = useState(false);
  const [localIsAttending, setLocalIsAttending] = useState<boolean | null>(null);

  useEffect(() => {
    if (id) {
      fetchEventDetails();
    }
  }, [id]);

  const fetchEventDetails = async (showLoading = true, preserveLocalState = false) => {
    try {
      if (showLoading) {
        setLoading(true);
      }
      setError(null);
      const response = await axiosInstance.get(`/events/${id}`);
      
      let eventData: Event;
      
      // Handle API response structure
      if (response.data?.data) {
        eventData = response.data.data;
      } else {
        eventData = response.data;
      }
      
      setEvent(eventData);
      // Only sync local state with API response if we're not preserving local state (i.e., initial load)
      if (!preserveLocalState && eventData.isAttending !== undefined) {
        setLocalIsAttending(eventData.isAttending);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          'Failed to load event details. Please try again later.'
      );
      console.error('Error fetching event:', err);
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  };

  const handleJoinEvent = async () => {
    if (!user) {
      dispatch(
        showPopup({
          message: 'Please login to join events.',
          duration: 3000,
          type: 'error',
        })
      );
      navigate('/login');
      return;
    }

    try {
      setJoinLoading(true);
      
      // Optimistically update UI immediately
      setLocalIsAttending(true);
      if (event) {
        setEvent({
          ...event,
          isAttending: true,
          participantCount: (event.participantCount || 0) + 1,
        });
      }
      
      await axiosInstance.post(`/events/${id}/join`);
      
      dispatch(
        showPopup({
          message: 'Successfully joined the event!',
          duration: 3000,
          type: 'success',
        })
      );
      
      // Refresh event details in the background (preserve local state during refresh)
      await fetchEventDetails(false, true);
    } catch (err: any) {
      // Revert optimistic update on error
      setLocalIsAttending(null);
      if (event) {
        setEvent({
          ...event,
          isAttending: false,
          participantCount: Math.max(0, (event.participantCount || 0) - 1),
        });
      }
      
      const errorMessage =
        err.response?.data?.message ||
        'Failed to join event. Please try again.';
      
      dispatch(
        showPopup({
          message: errorMessage,
          duration: 3000,
          type: 'error',
        })
      );
    } finally {
      setJoinLoading(false);
    }
  };

  const handleLeaveEvent = async () => {
    if (!user) {
      return;
    }

    try {
      setLeaveLoading(true);
      
      // Optimistically update UI immediately
      setLocalIsAttending(false);
      if (event) {
        setEvent({
          ...event,
          isAttending: false,
          participantCount: Math.max(0, (event.participantCount || 0) - 1),
        });
      }
      
      await axiosInstance.delete(`/events/${id}/leave`);
      
      dispatch(
        showPopup({
          message: 'Successfully left the event.',
          duration: 3000,
          type: 'success',
        })
      );
      
      // Refresh event details in the background (preserve local state during refresh)
      await fetchEventDetails(false, true);
    } catch (err: any) {
      // Revert optimistic update on error
      setLocalIsAttending(null);
      if (event) {
        setEvent({
          ...event,
          isAttending: true,
          participantCount: (event.participantCount || 0) + 1,
        });
      }
      
      const errorMessage =
        err.response?.data?.message ||
        'Failed to leave event. Please try again.';
      
      dispatch(
        showPopup({
          message: errorMessage,
          duration: 3000,
          type: 'error',
        })
      );
    } finally {
      setLeaveLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isEventPast = (dateString: string) => {
    return new Date(dateString) < new Date();
  };

  const isEventFull = () => {
    if (!event || event.maxParticipants === undefined || event.participantCount === undefined) {
      return false;
    }
    return event.participantCount >= event.maxParticipants;
  };

  const isHost = () => {
    if (!user || !event || !event.host) return false;
    // Handle both AuthResponse structures
    let userId: string | undefined;
    if ('user' in (user.data || {})) {
      // TokenResponseWithTokens structure
      userId = (user.data as { user: { _id: string } }).user._id;
    } else if (user.data) {
      // TokenResponseWithoutTokens structure
      userId = (user.data as { _id: string })._id;
    }
    return userId === event.host._id;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-925 to-slate-900 pt-20 px-4 pb-12">
        <div className="max-w-4xl mx-auto">
          <div className="border border-white/10 bg-white/10 backdrop-blur-xl rounded-2xl p-8 animate-pulse">
            <div className="h-8 bg-white/20 rounded mb-4 w-3/4"></div>
            <div className="h-4 bg-white/20 rounded mb-2"></div>
            <div className="h-4 bg-white/20 rounded w-2/3"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-925 to-slate-900 pt-20 px-4 pb-12">
        <div className="max-w-4xl mx-auto">
          <div className="border border-red-500/20 bg-red-500/10 backdrop-blur-xl rounded-2xl p-8 text-center">
            <p className="text-red-400 text-lg mb-6">
              {error || 'Event not found'}
            </p>
            <button
              onClick={() => navigate(-1)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const eventPast = isEventPast(event.date);
  const eventFull = isEventFull();
  const userIsHost = isHost();
  // Use local state if available, otherwise fall back to API response
  const isAttending = localIsAttending !== null ? localIsAttending : (event.isAttending || false);
  const canJoin = !eventPast && !eventFull && !userIsHost && !isAttending;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-925 to-slate-900 pt-20 px-4 pb-12">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-300 hover:text-white mb-6 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        {/* Event Card */}
        <div className="border border-white/10 bg-white/10 backdrop-blur-xl rounded-2xl p-8">
          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
            {event.title}
          </h1>

          {/* Host Info */}
          {event.host && (
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                {event.host.avatar ? (
                  <img
                    src={event.host.avatar}
                    alt={event.host.fullName || event.host.username}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <User className="w-5 h-5 text-slate-300" />
                )}
              </div>
              <div>
                <p className="text-sm text-slate-400">Hosted by</p>
                <p className="text-white font-medium">
                  {event.host.fullName || event.host.username}
                </p>
              </div>
            </div>
          )}

          {/* Event Details */}
          <div className="space-y-4 mb-6">
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-cyan-300 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-slate-400 mb-1">Date & Time</p>
                <p className="text-white">{formatDate(event.date)}</p>
                {eventPast && (
                  <p className="text-red-400 text-sm mt-1">This event has passed</p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-cyan-300 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-slate-400 mb-1">Location</p>
                <p className="text-white">{event.location}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Users className="w-5 h-5 text-cyan-300 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-slate-400 mb-1">Participants</p>
                <p className="text-white">
                  {event.participantCount || 0} / {event.maxParticipants}
                  {eventFull && (
                    <span className="text-red-400 ml-2">(Event Full)</span>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="mb-6 pt-6 border-t border-white/10">
            <p className="text-sm text-slate-400 mb-2">Description</p>
            <p className="text-slate-300 leading-relaxed">{event.description}</p>
          </div>

          {/* Action Buttons */}
          <div className="pt-6 border-t border-white/10">
            {userIsHost ? (
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 px-4 py-3 bg-blue-600/20 border border-blue-500/30 rounded-lg text-center">
                  <p className="text-blue-300 font-medium">
                    You are hosting this event
                  </p>
                </div>
                <Link
                  to="/events/hosted"
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition text-center font-semibold"
                >
                  Manage Events
                </Link>
              </div>
            ) : isAttending ? (
              <div className="space-y-3">
                <div className="flex items-center justify-center gap-2 px-4 py-3 bg-green-600/20 border border-green-500/30 rounded-lg">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <p className="text-green-300 font-semibold">Joined</p>
                </div>
                <button
                  onClick={handleLeaveEvent}
                  disabled={leaveLoading || eventPast}
                  className="w-full px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-red-800 disabled:cursor-not-allowed text-white rounded-lg transition font-semibold"
                >
                  {leaveLoading ? 'Leaving...' : 'Leave Event'}
                </button>
              </div>
            ) : canJoin ? (
              <button
                onClick={handleJoinEvent}
                disabled={joinLoading}
                className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white rounded-lg transition font-semibold"
              >
                {joinLoading ? 'Joining...' : 'Join Event'}
              </button>
            ) : !user ? (
              <div className="text-center">
                <p className="text-slate-300 mb-4">
                  Please login to join this event
                </p>
                <Link
                  to="/login"
                  className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition font-semibold"
                >
                  Login to Join
                </Link>
              </div>
            ) : (
              <div className="px-4 py-3 bg-slate-700/20 border border-slate-600/30 rounded-lg text-center">
                <p className="text-slate-400">
                  {eventPast
                    ? 'This event has already passed'
                    : eventFull
                    ? 'This event is full'
                    : 'Unable to join this event'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetail;

