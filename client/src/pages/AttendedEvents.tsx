import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';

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
  createdAt?: string;
  updatedAt?: string;
}

interface PaginatedResponse {
  docs: Event[];
  totalDocs: number;
  limit: number;
  page: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

const AttendedEvents = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<{
    page: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  }>({
    page: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  useEffect(() => {
    fetchEvents();
  }, [pagination.page]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axiosInstance.get('/events/attended', {
        params: {
          page: pagination.page,
          limit: 10,
        },
      });

      let eventsData: PaginatedResponse;
      
      // Handle API response structure
      if (response.data?.data) {
        eventsData = response.data.data;
      } else if (response.data?.docs) {
        eventsData = response.data;
      } else {
        // If it's already the paginated structure
        eventsData = response.data as PaginatedResponse;
      }

      setEvents(eventsData.docs || []);
      setPagination({
        page: eventsData.page || 1,
        totalPages: eventsData.totalPages || 1,
        hasNextPage: eventsData.hasNextPage || false,
        hasPrevPage: eventsData.hasPrevPage || false,
      });
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          'Failed to load attended events. Please try again later.'
      );
      setEvents([]);
      console.error('Error fetching attended events:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  };

  if (loading && events.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-950 via-slate-925 to-slate-900 pt-20 px-4">
        <div className="w-full max-w-6xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">
              Attended Events
            </h1>
            <p className="text-slate-400">Loading your events...</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="border border-white/10 bg-white/10 backdrop-blur-xl rounded-2xl p-6 animate-pulse"
              >
                <div className="h-6 bg-white/20 rounded mb-4"></div>
                <div className="h-4 bg-white/20 rounded mb-2"></div>
                <div className="h-4 bg-white/20 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error && events.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-950 via-slate-925 to-slate-900 pt-20 px-4">
        <div className="w-full max-w-2xl border border-white/10 bg-white/10 backdrop-blur-xl rounded-2xl p-8 text-center">
          <h1 className="text-3xl font-bold text-white mb-4">
            Attended Events
          </h1>
          <p className="text-red-400 mb-6">{error}</p>
          <button
            onClick={() => {
              setPagination({ ...pagination, page: 1 });
              fetchEvents();
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-925 to-slate-900 pt-20 px-4 pb-12">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white mb-2">
            Attended Events
          </h1>
          <p className="text-slate-400">
            View all events you've joined or are planning to attend
          </p>
        </div>

        {events.length === 0 ? (
          <div className="border border-white/10 bg-white/10 backdrop-blur-xl rounded-2xl p-12 text-center">
            <p className="text-slate-300 text-lg mb-4">
              You haven't joined any events yet.
            </p>
            <p className="text-slate-400 text-sm">
              Explore events and join ones that interest you!
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {events.map((event) => (
                <div
                  key={event._id}
                  className="border border-white/10 bg-white/10 backdrop-blur-xl rounded-2xl p-6 hover:bg-white/15 transition"
                >
                  <h3 className="text-xl font-bold text-white mb-3 line-clamp-2">
                    {event.title}
                  </h3>
                  <p className="text-slate-300 text-sm mb-4 line-clamp-2">
                    {event.description}
                  </p>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <MapPin className="w-4 h-4 text-cyan-300" />
                      <span className="line-clamp-1">{event.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Calendar className="w-4 h-4 text-cyan-300" />
                      <span>{formatDate(event.date)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Users className="w-4 h-4 text-cyan-300" />
                      <span>Max {event.maxParticipants} participants</span>
                    </div>
                    {event.host && (
                      <div className="flex items-center gap-2 text-sm text-slate-300 mt-2 pt-2 border-t border-white/10">
                        <span className="text-xs text-slate-400">
                          Host: {event.host.fullName || event.host.username}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-white/10">
                    <Link
                      to={`/events/${event._id}`}
                      className="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {(pagination.hasNextPage || pagination.hasPrevPage) && (
              <div className="flex justify-center items-center gap-4 mt-8">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={!pagination.hasPrevPage}
                  className="px-4 py-2 bg-white/10 hover:bg-white/15 disabled:bg-white/5 disabled:cursor-not-allowed text-white rounded-lg border border-white/10 transition"
                >
                  Previous
                </button>
                <span className="text-slate-300">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={!pagination.hasNextPage}
                  className="px-4 py-2 bg-white/10 hover:bg-white/15 disabled:bg-white/5 disabled:cursor-not-allowed text-white rounded-lg transition border border-white/10"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AttendedEvents;
