import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks';
import { selectLoggedInUser, signOutAsync } from '../features/auth/authSlice';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

const SiteNavbar = () => {
  const user = useAppSelector(selectLoggedInUser);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await dispatch(signOutAsync());
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-30 backdrop-blur-xl bg-white/5 border-b border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.25)]">
      <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-16">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link to="/" className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-fuchsia-400 via-violet-400 to-cyan-300">
            EventOnZ
          </Link>

          <div className="hidden md:flex items-center gap-6 text-slate-200">
            <Link to="/events/create" className="hover:text-white/90 transition-smooth">Host Event</Link>
            <Link to="/events/hosted" className="hover:text-white/90 transition-smooth">Hosted</Link>
            <Link to="/events/attended" className="hover:text-white/90 transition-smooth">Attended</Link>
            {!user && (
              <div className="flex items-center gap-3">
                <Link to="/login" className="hover:text-white transition-smooth font-semibold">Login</Link>
                <Link to="/signup" className="px-4 py-2 rounded-xl bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-500 text-white font-semibold">Get Started</Link>
              </div>
            )}
            {user && (
              <button onClick={handleLogout} className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10">Logout</button>
            )}
          </div>

          <button className="md:hidden text-slate-200" onClick={() => setOpen(!open)}>
            {open ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {open && (
          <div className="md:hidden py-4 space-y-2 text-slate-200">
            <Link to="/events/create" className="block w-full px-4 py-2 hover:bg-white/5 rounded-lg">Host Event</Link>
            <Link to="/events/hosted" className="block w-full px-4 py-2 hover:bg-white/5 rounded-lg">Hosted</Link>
            <Link to="/events/attended" className="block w-full px-4 py-2 hover:bg-white/5 rounded-lg">Attended</Link>
            {!user && (
              <div className="px-4 flex flex-col gap-3">
                <Link to="/login" className="w-full text-center font-semibold hover:text-white">Login</Link>
                <Link to="/signup" className="w-full text-center px-6 py-2.5 rounded-lg bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-500 text-white font-semibold">Get Started</Link>
              </div>
            )}
            {user && (
              <button onClick={handleLogout} className="w-full px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15">Logout</button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default SiteNavbar;


