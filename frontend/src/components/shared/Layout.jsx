import { useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const isLanding = pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-soft text-navy">
      <Navbar />
      <main className={isLanding ? 'flex-1' : 'mx-auto w-full max-w-6xl flex-1 px-4 py-6'}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
