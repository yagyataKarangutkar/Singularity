import { useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const isLanding = pathname === '/';

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#F6F1EA] text-[#171717]">
      <Navbar />
      <main className={isLanding ? 'flex-1' : 'mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8'}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
