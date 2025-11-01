import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../hooks';
import { showPopup } from '../features/auth/authSlice';
import axiosInstance from '../api/axiosInstance';

interface FormState {
  title: string;
  description: string;
  location: string;
  date: string;
  maxParticipants: string;
}

const CreateEvent = () => {
  const [form, setForm] = useState<FormState>({
    title: '',
    description: '',
    location: '',
    date: '',
    maxParticipants: '',
  });
  const [loading, setLoading] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    // Validation
    if (!form.title.trim()) {
      dispatch(
        showPopup({
          message: 'Title is required.',
          duration: 3000,
          type: 'error',
        })
      );
      setLoading(false);
      return;
    }

    if (!form.description.trim()) {
      dispatch(
        showPopup({
          message: 'Description is required.',
          duration: 3000,
          type: 'error',
        })
      );
      setLoading(false);
      return;
    }

    if (!form.location.trim()) {
      dispatch(
        showPopup({
          message: 'Location is required.',
          duration: 3000,
          type: 'error',
        })
      );
      setLoading(false);
      return;
    }

    if (!form.date) {
      dispatch(
        showPopup({
          message: 'Event date is required.',
          duration: 3000,
          type: 'error',
        })
      );
      setLoading(false);
      return;
    }

    // Validate date is in the future
    const eventDate = new Date(form.date);
    if (eventDate <= new Date()) {
      dispatch(
        showPopup({
          message: 'Event date must be in the future.',
          duration: 3000,
          type: 'error',
        })
      );
      setLoading(false);
      return;
    }

    if (!form.maxParticipants) {
      dispatch(
        showPopup({
          message: 'Maximum participants is required.',
          duration: 3000,
          type: 'error',
        })
      );
      setLoading(false);
      return;
    }

    const maxParticipants = Number.parseInt(form.maxParticipants, 10);
    if (Number.isNaN(maxParticipants) || maxParticipants < 1) {
      dispatch(
        showPopup({
          message: 'Maximum participants must be at least 1.',
          duration: 3000,
          type: 'error',
        })
      );
      setLoading(false);
      return;
    }

    try {
      const response = await axiosInstance.post('/events', {
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        date: eventDate.toISOString(),
        maxParticipants,
      });

      if (response.data?.statusCode === 201 || response.status === 201) {
        dispatch(
          showPopup({
            message: 'Event created successfully!',
            duration: 3000,
            type: 'success',
          })
        );
        
        // Navigate to hosted events page after a short delay
        setTimeout(() => {
          navigate('/events/hosted');
        }, 500);
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        'Failed to create event. Please try again.';
      
      dispatch(
        showPopup({
          message: errorMessage,
          duration: 3000,
          type: 'error',
        })
      );
    } finally {
      setLoading(false);
    }
  };

  // Get minimum date (now + 1 hour) for datetime-local input
  const getMinDate = () => {
    const minDate = new Date();
    minDate.setHours(minDate.getHours() + 1);
    // Format as YYYY-MM-DDTHH:mm for datetime-local
    const year = minDate.getFullYear();
    const month = String(minDate.getMonth() + 1).padStart(2, '0');
    const day = String(minDate.getDate()).padStart(2, '0');
    const hours = String(minDate.getHours()).padStart(2, '0');
    const minutes = String(minDate.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-950 via-slate-925 to-slate-900 pt-20 px-4">
      <div className="w-full max-w-2xl border border-white/10 bg-white/10 backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.35)] rounded-2xl p-8">
        <h2 className="text-center text-3xl font-bold mb-6 text-white">
          Create New Event
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title Input */}
          <div className="relative">
            <input
              type="text"
              id="title"
              className="peer w-full bg-white/10 text-white px-4 pt-5 pb-2 rounded-md outline-none border border-white/10 focus:border-cyan-400"
              placeholder=" "
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <label
              htmlFor="title"
              className="absolute left-4 top-2 text-slate-300 text-sm transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-400 peer-focus:top-1 peer-focus:text-sm peer-focus:text-cyan-300"
            >
              Event Title
            </label>
          </div>

          {/* Description Input */}
          <div className="relative">
            <textarea
              id="description"
              rows={4}
              className="peer w-full bg-white/10 text-white px-4 pt-5 pb-2 rounded-md outline-none border border-white/10 focus:border-cyan-400 resize-none"
              placeholder=" "
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <label
              htmlFor="description"
              className="absolute left-4 top-2 text-slate-300 text-sm transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-400 peer-focus:top-1 peer-focus:text-sm peer-focus:text-cyan-300"
            >
              Description
            </label>
          </div>

          {/* Location Input */}
          <div className="relative">
            <input
              type="text"
              id="location"
              className="peer w-full bg-white/10 text-white px-4 pt-5 pb-2 rounded-md outline-none border border-white/10 focus:border-cyan-400"
              placeholder=" "
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <label
              htmlFor="location"
              className="absolute left-4 top-2 text-slate-300 text-sm transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-400 peer-focus:top-1 peer-focus:text-sm peer-focus:text-cyan-300"
            >
              Location
            </label>
          </div>

          {/* Date and Max Participants Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Date Input */}
            <div className="relative">
              <input
                type="datetime-local"
                id="date"
                min={getMinDate()}
                className="w-full bg-white/10 text-white px-4 py-3 rounded-md outline-none border border-white/10 focus:border-cyan-400"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
              <label
                htmlFor="date"
                className="absolute left-4 -top-2.5 text-slate-300 text-xs bg-white/10 px-1 pointer-events-none"
              >
                Event Date & Time
              </label>
            </div>

            {/* Max Participants Input */}
            <div className="relative">
              <input
                type="number"
                id="maxParticipants"
                min="1"
                className="peer w-full bg-white/10 text-white px-4 pt-5 pb-2 rounded-md outline-none border border-white/10 focus:border-cyan-400"
                placeholder=" "
                value={form.maxParticipants}
                onChange={(e) => setForm({ ...form, maxParticipants: e.target.value })}
              />
              <label
                htmlFor="maxParticipants"
                className="absolute left-4 top-2 text-slate-300 text-sm transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-400 peer-focus:top-1 peer-focus:text-sm peer-focus:text-cyan-300"
              >
                Max Participants
              </label>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white text-lg font-semibold py-3 rounded-lg transition"
          >
            {loading ? 'Creating Event...' : 'Create Event'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateEvent;
