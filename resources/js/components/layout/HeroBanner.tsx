import { ArrowRight, Play, Star, Users, Trophy, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeroBannerProps {
  welcomeMessage: string;
  tagline: string;
  promotionalBanner: {
    title: string;
    description: string;
    imageUrl?: string;
  };
  onLoginClick: () => void;
  onTryAsGuestClick: () => void;
}

const HeroBanner: React.FC<HeroBannerProps> = ({
  welcomeMessage,
  tagline,
  promotionalBanner,
  onLoginClick,
  onTryAsGuestClick,
}) => {
  const stats = [
    { icon: Users, label: 'Siswa Aktif', value: '10,000+' },
    { icon: Trophy, label: 'Tryout Tersedia', value: '50+' },
    { icon: Target, label: 'Tingkat Kelulusan', value: '95%' },
    { icon: Star, label: 'Rating', value: '4.9/5' },
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-primary/10 to-secondary/5">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="space-y-8">
            {/* Welcome Message */}
            <div className="space-y-4">
              <div className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium bg-primary/10 text-primary border-primary/20">
                <Star className="h-3 w-3 mr-1" />
                Platform Bimbel #1 di Indonesia
              </div>

              <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                {welcomeMessage}
              </h1>

              <p className="text-xl text-muted-foreground max-w-2xl">
                {tagline}
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" onClick={onLoginClick} className="group">
                Mulai Belajar Sekarang
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
              <Button variant="outline" size="lg" onClick={onTryAsGuestClick} className="group">
                <Play className="mr-2 h-4 w-4" />
                Coba Demo Gratis
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8 border-t">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="flex justify-center mb-2">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <stat.icon className="h-5 w-5 text-primary" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Visual/Image */}
          <div className="relative">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-primary to-blue-300 p-8">
              {/* Promotional Banner Content */}
              <div className="text-white space-y-6">
                <h3 className="text-2xl font-bold">{promotionalBanner.title}</h3>
                <p className="text-primary-foreground/90 text-lg">
                  {promotionalBanner.description}
                </p>

                {/* Feature Highlights */}
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 rounded-full bg-white" />
                    <span className="text-primary-foreground/90">Tryout UTBK Terlengkap</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 rounded-full bg-white" />
                    <span className="text-primary-foreground/90">Video Pembelajaran HD</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 rounded-full bg-white" />
                    <span className="text-primary-foreground/90">Analisis Mendalam</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 rounded-full bg-white" />
                    <span className="text-primary-foreground/90">Rekomendasi PTN</span>
                  </div>
                </div>

                <Button variant="secondary" size="lg" className="w-full">
                  Lihat Preview Materi
                </Button>
              </div>

              {/* Decorative Elements */}
              <div className="absolute top-4 right-4 w-16 h-16 rounded-full bg-white/10 flex items-center justify-center">
                <Trophy className="h-8 w-8 text-white" />
              </div>

              <div className="absolute bottom-4 left-4 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
                <Target className="h-6 w-6 text-white" />
              </div>
            </div>

            {/* Floating Elements */}
            <div className="absolute -top-4 -right-4 w-8 h-8 rounded-full bg-primary shadow-lg flex items-center justify-center">
              <Star className="h-4 w-4 text-primary-foreground" />
            </div>

            <div className="absolute -bottom-4 -left-4 w-6 h-6 rounded-full bg-secondary shadow-lg" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
