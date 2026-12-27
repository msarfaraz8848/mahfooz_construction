import React from 'react';
import { Navbar } from '../components/common/Navbar';
import { HeroSection } from '../components/public/HeroSection';
import { AboutSection } from '../components/public/AboutSection';
import { ServicesSection } from '../components/public/ServicesSection';
import { ProjectsSection } from '../components/public/ProjectsSection';
import { GallerySection } from '../components/public/GallerySection';
import { AchievementsSection } from '../components/public/AchievementsSection';
import { HowWeWorkSection } from '../components/public/HowWeWorkSection';
import { LocationsSection } from '../components/public/LocationsSection';
import { TestimonialsSection } from '../components/public/TestimonialsSection';
import { QuoteCalculatorSection } from '../components/public/QuoteCalculatorSection';
import { ContactSection } from '../components/public/ContactSection';
import { Footer } from '../components/common/Footer';
import { ToastContainer } from '../components/common/Toast';

interface PublicHomePageProps {
  onNavigateLogin: () => void;
  onNavigateAdmin: () => void;
}

export const PublicHomePage: React.FC<PublicHomePageProps> = ({ onNavigateLogin, onNavigateAdmin }) => {
  return (
    <div className="min-h-screen bg-dark-950 text-slate-100 selection:bg-gold-500 selection:text-black">
      <Navbar onNavigateAdmin={onNavigateAdmin} />
      
      <main>
        <HeroSection />
        <AboutSection />
        <ServicesSection />
        <ProjectsSection />
        <GallerySection />
        <AchievementsSection />
        <HowWeWorkSection />
        <LocationsSection />
        <TestimonialsSection />
        <QuoteCalculatorSection />
        <ContactSection />
      </main>

      <Footer onNavigateLogin={onNavigateLogin} />
      <ToastContainer />
    </div>
  );
};
