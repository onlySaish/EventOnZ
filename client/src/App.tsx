import './App.css'
import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { useAppDispatch, useAppSelector } from './hooks'; 
import { store } from './app/store';
import {
  checkAuthAsync,
  selectUserChecked,
} from './features/auth/authSlice';
import Protected from './features/auth/components/Protected';
import LandingPage from './pages/LandingPage';
import NotFound from './pages/NotFound';
import Login from './features/auth/components/Login';
import Signup from './features/auth/components/Signup';
import CreateEvent from './pages/CreateEvent';
import HostedEvents from './pages/HostedEvents';
import AttendedEvents from './pages/AttendedEvents';
import EventDetail from './pages/EventDetail';
import SiteNavbar from './components/SiteNavbar';
import ForgotPasswordByEmail from './features/auth/components/ForgotPassword';
import ResetPassword from './features/auth/components/ResetPassword';
import PopupBar from './features/PopupBar';
import Loader from './features/Loader';

function AppInner() {
  const dispatch = useAppDispatch();
  const userChecked = useAppSelector(selectUserChecked);
  const location = useLocation();

  useEffect(() => {
    dispatch(checkAuthAsync());
  }, [dispatch]);

  if (!userChecked) return null;

  return (
    <>
      <Loader />
      {location.pathname !== '/' && <SiteNavbar />}
      <PopupBar/>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgotpassword" element={<ForgotPasswordByEmail />} />
        <Route path="/resetpassword/:token" element={<ResetPassword />} />

        {/* Event Detail - Public route, must be before other /events routes */}
        <Route path="/events/:id" element={<EventDetail />} />

        <Route
          path="/events/create"
          element={
            <Protected>
              <CreateEvent />
            </Protected>
          }
        />
        <Route
          path="/events/hosted"
          element={
            <Protected>
              <HostedEvents />
            </Protected>
          }
        />
        <Route
          path="/events/attended"
          element={
            <Protected>
              <AttendedEvents />
            </Protected>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <Provider store={store}>
      <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID!}>
        <BrowserRouter>
          <AppInner />
        </BrowserRouter>
      </GoogleOAuthProvider>
    </Provider>
  )
}

export default App
