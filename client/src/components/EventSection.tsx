import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Users } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';

interface Event {
  _id: string;
  title: string;
  description: string;
  location: string;
  date: string;
  attendees?: number;
}

const EventSection = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get('/events');
        
        // Handle different API response structures
        let eventsData: Event[] = [];
        
        // ApiResponse structure: { statusCode, data: { docs: [...], ... }, message }
        if (response.data?.data?.docs && Array.isArray(response.data.data.docs)) {
          eventsData = response.data.data.docs;
        } else if (response.data?.docs && Array.isArray(response.data.docs)) {
          // Direct paginated structure
          eventsData = response.data.docs;
        } else if (Array.isArray(response.data)) {
          eventsData = response.data;
        } else if (response.data?.events && Array.isArray(response.data.events)) {
          eventsData = response.data.events;
        } else if (response.data?.data && Array.isArray(response.data.data)) {
          eventsData = response.data.data;
        }
        
        setEvents(eventsData);
        setError(null);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load events. Please try again later.');
        setEvents([]); // Ensure events is always an array
        console.error('Error fetching events:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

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

  if (loading) {
    return (
      <section id="events" className="py-20 px-4 md:px-8 lg:px-16">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4 text-white">
            Discover <span className="bg-clip-text text-transparent bg-gradient-to-r from-fuchsia-400 via-violet-400 to-cyan-300">Amazing Events</span>
          </h2>
          <p className="text-slate-400 text-center mb-12 text-lg">
            Loading exciting events...
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border border-white/10 bg-white/10 backdrop-blur-xl rounded-2xl p-6 animate-pulse">
                <div className="h-6 bg-white/20 rounded mb-4"></div>
                <div className="h-4 bg-white/20 rounded mb-2"></div>
                <div className="h-4 bg-white/20 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="events" className="py-20 px-4 md:px-8 lg:px-16">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4 text-white">
            Discover <span className="bg-clip-text text-transparent bg-gradient-to-r from-fuchsia-400 via-violet-400 to-cyan-300">Amazing Events</span>
          </h2>
          <div className="border border-red-500/20 bg-red-500/10 backdrop-blur-xl rounded-2xl p-8 text-center">
            <p className="text-red-400 text-lg">{error}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="events" className="py-20 px-4 md:px-8 lg:px-16">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4 text-white">
            Discover <span className="bg-clip-text text-transparent bg-gradient-to-r from-fuchsia-400 via-violet-400 to-cyan-300">Amazing Events</span>
          </h2>
          <p className="text-slate-400 text-center mb-12 text-lg">
            Join thousands of people at incredible events happening near you
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event, index) => (
            <motion.div
              key={event._id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="border border-white/10 bg-white/10 backdrop-blur-xl rounded-2xl p-6 hover:bg-white/15 transition"
            >
              <div className="mb-4">
                <h3 className="text-xl font-bold text-white mb-3 line-clamp-2">
                  {event.title}
                </h3>
                <p className="text-slate-300 text-sm line-clamp-2">
                  {event.description}
                </p>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <MapPin className="w-4 h-4 text-cyan-300 shrink-0" />
                  <span className="line-clamp-1">{event.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <Calendar className="w-4 h-4 text-cyan-300 shrink-0" />
                  <span>{formatDate(event.date)}</span>
                </div>
                {event.attendees !== undefined && (
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Users className="w-4 h-4 text-cyan-300 shrink-0" />
                    <span>{event.attendees} attending</span>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-white/10">
                <Link
                  to={`/events/${event._id}`}
                  className="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition font-semibold"
                >
                  View Details
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

        {events.length === 0 && (
          <div className="text-center py-12">
            <div className="border border-white/10 bg-white/10 backdrop-blur-xl rounded-2xl p-8">
              <p className="text-slate-300 text-lg">No events available at the moment. Check back soon!</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default EventSection;
