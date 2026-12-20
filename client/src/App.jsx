import { lazy, useEffect, useState, Suspense } from 'react';
import { Routes, Route, useMatch } from 'react-router-dom';
import { ContentContext } from './data/content';
import defaults from './data/defaults.json';
import { request } from './data/api';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppBtn from './components/WhatsAppBtn';
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Team from './pages/Team';
import Contact from './pages/Contact';
import Reviews from './pages/Reviews';
import Portfolio from './pages/Portfolio';
import Pricing from './pages/Pricing';
import './App.css';

const Admin = lazy(() => import('./pages/Admin'));

function App() {
  const admin = useMatch('/admin/*');
  if (admin) return <Suspense fallback={<p>Loading admin…</p>}><Admin /></Suspense>;
  return <PublicSite />;
}

function PublicSite() {
  const [sections, setSections] = useState(defaults);
  useEffect(() => {
    let current = true;
    async function refresh() {
      try {
        const site = await request('/content');
        if (current && site.sections) setSections({ ...defaults, ...site.sections });
      } catch {
        // Keep the last loaded content (or the bundled snapshot on first visit).
      }
    }
    refresh();
    window.addEventListener('focus', refresh);
    return () => {
      current = false;
      window.removeEventListener('focus', refresh);
    };
  }, []);
  return (
    <ContentContext.Provider value={sections}>
      <div className="app">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/team" element={<Team />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/reviews" element={<Reviews />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/pricing" element={<Pricing />} />
          </Routes>
        </main>
        <Footer />
        <WhatsAppBtn />
      </div>
    </ContentContext.Provider>
  );
}

export default App;
