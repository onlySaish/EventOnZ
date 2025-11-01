import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks';
import { selectLoggedInUser, signOutAsync } from '../features/auth/authSlice';
import { motion } from 'framer-motion';
import { Menu, X, Calendar, Users, Sparkles, Mail, Github, Twitter, Linkedin, ArrowRight } from 'lucide-react';
import EventSection from '../components/EventSection';

const Index = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const user = useAppSelector(selectLoggedInUser);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsMobileMenuOpen(false);
    }
  };

  const handleLogout = async () => {
    await dispatch(signOutAsync());
    navigate('/');
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-slate-950 via-slate-925 to-slate-900 text-white overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="absolute top-1/3 -right-20 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute bottom-10 left-1/3 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(40%_60%_at_50%_0%,rgba(255,255,255,0.06),rgba(0,0,0,0))]" />
      </div>
      {/* Navbar */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-smooth ${
          isScrolled ? 'backdrop-blur-xl bg-white/5 border-b border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.25)]' : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-16">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-fuchsia-400 via-violet-400 to-cyan-300 cursor-pointer drop-shadow-[0_2px_10px_rgba(59,130,246,0.25)]"
              onClick={() => scrollToSection('home')}
            >
              EventOnZ
            </motion.div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <button
                onClick={() => scrollToSection('home')}
                className="text-slate-200 hover:text-white/90 transition-smooth font-medium"
              >
                Home
              </button>
              <button
                onClick={() => scrollToSection('about')}
                className="text-slate-200 hover:text-white/90 transition-smooth font-medium"
              >
                About
              </button>
              <button
                onClick={() => scrollToSection('events')}
                className="text-slate-200 hover:text-white/90 transition-smooth font-medium"
              >
                Events
              </button>
              <button
                onClick={() => scrollToSection('contact')}
                className="text-slate-200 hover:text-white/90 transition-smooth font-medium"
              >
                Contact
              </button>
              {!user && (
                <div className="flex items-center gap-3">
                  <Link to="/login" className="text-slate-200 hover:text-white transition-smooth font-semibold">
                    Login
                  </Link>
                  <Link to="/signup" className="group relative inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-500 text-white font-semibold shadow-[0_8px_30px_rgba(59,130,246,0.35)]">
                    <span className="relative z-10">Get Started</span>
                    <ArrowRight className="relative z-10 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    <span className="absolute inset-0 rounded-xl bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </div>
              )}
              {user && (
                <div className="flex items-center gap-4">
                  <Link to="/events/create" className="text-slate-200 hover:text-white/90 transition-smooth font-medium">
                    Host Event
                  </Link>
                  <Link to="/events/hosted" className="text-slate-200 hover:text-white/90 transition-smooth font-medium">
                    Hosted
                  </Link>
                  <Link to="/events/attended" className="text-slate-200 hover:text-white/90 transition-smooth font-medium">
                    Attended
                  </Link>
                  <button onClick={handleLogout} className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold transition-smooth border border-white/10">
                    Logout
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
              <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden text-slate-200"
            >
              {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="md:hidden py-4 space-y-4"
            >
              <button
                onClick={() => scrollToSection('home')}
                className="block w-full text-left px-4 py-2 text-slate-200 hover:bg-white/5 rounded-lg transition-smooth"
              >
                Home
              </button>
              <button
                onClick={() => scrollToSection('about')}
                className="block w-full text-left px-4 py-2 text-slate-200 hover:bg-white/5 rounded-lg transition-smooth"
              >
                About
              </button>
              <button
                onClick={() => scrollToSection('events')}
                className="block w-full text-left px-4 py-2 text-slate-200 hover:bg-white/5 rounded-lg transition-smooth"
              >
                Events
              </button>
              <button
                onClick={() => scrollToSection('contact')}
                className="block w-full text-left px-4 py-2 text-slate-200 hover:bg-white/5 rounded-lg transition-smooth"
              >
                Contact
              </button>
              {!user && (
                <div className="px-4 flex flex-col gap-3">
                  <Link to="/login" className="w-full text-center text-slate-200 hover:text-white transition-smooth font-semibold">
                    Login
                  </Link>
                  <Link to="/signup" className="w-full text-center px-6 py-2.5 rounded-lg bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-500 text-white font-semibold">
                    Get Started
                  </Link>
                </div>
              )}
              {user && (
                <div className="px-4 space-y-2">
                  <Link to="/events/create" className="block w-full text-left px-4 py-2 text-slate-200 hover:bg-white/5 rounded-lg transition-smooth">
                    Host Event
                  </Link>
                  <Link to="/events/hosted" className="block w-full text-left px-4 py-2 text-slate-200 hover:bg-white/5 rounded-lg transition-smooth">
                    Hosted
                  </Link>
                  <Link to="/events/attended" className="block w-full text-left px-4 py-2 text-slate-200 hover:bg-white/5 rounded-lg transition-smooth">
                    Attended
                  </Link>
                  <button onClick={handleLogout} className="w-full px-6 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold">
                    Logout
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative min-h-[92vh] flex items-center justify-center overflow-hidden pt-16">
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 lg:px-16 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-sm mb-6">
              <Sparkles className="h-4 w-4 text-amber-300" />
              Elevate your next gathering
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold mb-6 leading-[1.1] tracking-tight">
              Create unforgettable
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-fuchsia-400 via-violet-400 to-cyan-300">events and experiences</span>
            </h1>
            <p className="text-base md:text-lg text-slate-300 mb-10 max-w-2xl mx-auto">
              Host with confidence, discover with joy, and connect with your community—all in one beautiful platform.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => scrollToSection('events')}
                className="w-full sm:w-auto group relative inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-slate-900 font-semibold shadow-[0_8px_30px_rgba(255,255,255,0.2)]"
              >
                Explore Events
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <a
                href="#about"
                onClick={(e) => { e.preventDefault(); scrollToSection('about'); }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold border border-white/10"
              >
                Learn More
              </a>
            </div>
          </motion.div>

          {/* Floating Icons Animation */}
          <div className="absolute top-20 left-10 opacity-20">
            <motion.div
              animate={{ y: [0, -20, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <Calendar className="w-16 h-16 text-primary" />
            </motion.div>
          </div>
          <div className="absolute bottom-20 right-10 opacity-20">
            <motion.div
              animate={{ y: [0, 20, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              <Users className="w-16 h-16 text-secondary" />
            </motion.div>
          </div>
          <div className="absolute top-1/2 right-20 opacity-20">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="w-12 h-12 text-accent" />
            </motion.div>
          </div>
        </div>
      </section>

      

      {/* About Section */}
      <section id="about" className="py-20 px-4 md:px-8 lg:px-16">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Why <span className="gradient-text">EventOnZ</span>?
            </h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              EventOnZ brings people together through meaningful events. From workshops to concerts — host or attend effortlessly.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-card rounded-2xl p-8 shadow-soft hover:shadow-medium transition-smooth text-center"
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl gradient-primary flex items-center justify-center">
                <Calendar className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-3">Easy Event Creation</h3>
              <p className="text-muted-foreground">
                Create and manage events in minutes with our intuitive platform. No technical skills required.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-card rounded-2xl p-8 shadow-soft hover:shadow-medium transition-smooth text-center"
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-secondary flex items-center justify-center">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-3">Growing Community</h3>
              <p className="text-muted-foreground">
                Connect with like-minded individuals and build lasting relationships through shared experiences.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-card rounded-2xl p-8 shadow-soft hover:shadow-medium transition-smooth text-center"
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-accent flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-3">Memorable Moments</h3>
              <p className="text-muted-foreground">
                From intimate gatherings to large-scale events, create experiences that people will never forget.
              </p>
            </motion.div>
          </div>
          
        </div>
      </section>

      {/* Event Section */}
      <EventSection />

      

      {/* CTA */}
      <section className="pb-20 px-4 md:px-8 lg:px-16">
        <div className="max-w-6xl mx-auto rounded-3xl border border-white/10 bg-gradient-to-r from-fuchsia-600/20 via-violet-600/20 to-cyan-600/20 p-8 md:p-12 text-center">
          <h3 className="text-3xl md:text-4xl font-extrabold mb-3">Ready to host something incredible?</h3>
          <p className="text-slate-300 mb-6">Create your first event in minutes and wow your audience with a delightful experience.</p>
          <div className="flex items-center justify-center gap-3">
            <Link to="/events/create" className="px-6 py-3 rounded-xl bg-white text-slate-900 font-semibold">Start Hosting</Link>
            <a href="#events" onClick={(e)=>{e.preventDefault(); scrollToSection('events');}} className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10">Explore Events</a>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 px-4 md:px-8 lg:px-16">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Let's <span className="gradient-text">Connect</span>
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Have questions or want to learn more? We'd love to hear from you.
            </p>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <button className="px-6 py-3 rounded-xl bg-card shadow-soft hover:shadow-medium transition-smooth flex items-center gap-2 font-semibold">
                <Mail className="w-5 h-5 text-primary" />
                contact@eventonz.com
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 md:px-8 lg:px-16 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <p className="text-muted-foreground">© 2025 EventOnZ. All rights reserved.</p>
            </div>
            <div className="flex items-center gap-6">
              <a href="#" className="text-muted-foreground hover:text-primary transition-smooth">
                Privacy
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-smooth">
                Terms
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-smooth">
                Contact
              </a>
            </div>
            <div className="flex items-center gap-4">
              <a className="text-muted-foreground hover:text-primary transition-smooth">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="https://github.com/onlySaish" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-smooth">
                <Github className="w-5 h-5" />
              </a>
              <a href="https://www.linkedin.com/in/saish-more" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-smooth">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
