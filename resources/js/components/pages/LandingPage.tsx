import { useState, useEffect } from 'react';
import { LandingPageProps } from '@/types';
import LandingHeader from '@/components/layout/LandingHeader';
import HeroBanner from '@/components/layout/HeroBanner';
import FeatureOverview from '@/components/layout/FeatureOverview';
import PtnInfoPreview from '@/components/layout/PtnInfoPreview';
import NewsPreviewComponent from '@/components/layout/NewsPreview';
import LandingFooter from '@/components/layout/LandingFooter';
import { initializeTheme } from '@/hooks/use-appearance';

const LandingPage: React.FC<LandingPageProps> = ({ data }) => {
  const [isScrolled, setIsScrolled] = useState(false);

  // Handle scroll effect for header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Initialize theme on component mount
  useEffect(() => {
    initializeTheme();
  }, []);

  // Event handlers
  const handleLoginClick = () => {
    window.location.href = '/login';
  };

  const handleTryAsGuestClick = () => {
    window.location.href = '/register?type=guest';
  };

  const handleFeatureLearnMore = (feature: string) => {
    console.log(`Learn more about: ${feature}`);
    // Navigate to specific feature page
  };

  const handleViewAllPtn = () => {
    window.location.href = '/ptn';
  };

  const handleViewAllNews = () => {
    window.location.href = '/news';
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <LandingHeader
        onLoginClick={handleLoginClick}
        onTryAsGuestClick={handleTryAsGuestClick}
      />

      {/* Main Content */}
      <main>
        {/* Hero Section */}
        <HeroBanner
          welcomeMessage={data.welcomeMessage}
          tagline={data.tagline}
          promotionalBanner={data.promotionalBanner}
          onLoginClick={handleLoginClick}
          onTryAsGuestClick={handleTryAsGuestClick}
        />

        {/* Feature Overview */}
        <FeatureOverview
          features={data.featureOverview}
          onLearnMoreClick={handleFeatureLearnMore}
        />

        {/* PTN Info Preview */}
        <PtnInfoPreview
          ptnData={data.limitedPtnInfo}
          onViewAllClick={handleViewAllPtn}
        />

        {/* News & Events Preview */}
        <NewsPreviewComponent
          newsData={data.latestNews}
          onViewAllClick={handleViewAllNews}
        />
      </main>

      {/* Footer */}
      <LandingFooter onLoginClick={handleLoginClick} />
    </div>
  );
};

export default LandingPage;
