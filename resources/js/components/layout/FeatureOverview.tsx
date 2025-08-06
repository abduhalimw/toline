import { Trophy, Video, BookOpen, BarChart3, Users, Target, Lock } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FeatureCard } from '@/types';

interface FeatureOverviewProps {
  features: FeatureCard[];
  onLearnMoreClick: (feature: string) => void;
}

const FeatureOverview: React.FC<FeatureOverviewProps> = ({ features, onLearnMoreClick }) => {
  const getFeatureIcon = (iconName: string) => {
    switch (iconName) {
      case 'Trophy': return Trophy;
      case 'Video': return Video;
      case 'BookOpen': return BookOpen;
      case 'BarChart3': return BarChart3;
      case 'Users': return Users;
      case 'Target': return Target;
      default: return BookOpen;
    }
  };

  return (
    <section className="py-16 lg:py-24 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center space-y-4 mb-16">
          <div className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium bg-secondary/10 text-secondary-foreground border-secondary/20">
            ✨ Fitur Unggulan
          </div>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Rangkuman Fitur Bimbel
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Platform pembelajaran online terlengkap untuk persiapan UTBK dengan fitur canggih dan metode belajar yang efektif
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const IconComponent = getFeatureIcon(feature.icon);

            return (
              <Card
                key={index}
                className={`relative group transition-all duration-300 hover:scale-105 ${
                  feature.isLocked ? 'opacity-60' : ''
                }`}
              >
                {/* Lock Overlay */}
                {feature.isLocked && (
                  <div className="absolute inset-0 bg-background/80 backdrop-blur-sm rounded-lg flex items-center justify-center z-10">
                    <div className="text-center space-y-2">
                      <Lock className="h-8 w-8 text-muted-foreground mx-auto" />
                      <p className="text-sm font-medium text-muted-foreground">Premium Only</p>
                    </div>
                  </div>
                )}

                <CardHeader className="text-center pb-4">
                  <div className="mx-auto w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <IconComponent className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>

                <CardContent className="text-center space-y-4">
                  <CardDescription className="text-sm leading-relaxed">
                    {feature.description}
                  </CardDescription>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onLearnMoreClick(feature.title)}
                    disabled={feature.isLocked}
                    className="w-full"
                  >
                    {feature.isLocked ? 'Butuh Premium' : 'Pelajari'}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <div className="max-w-2xl mx-auto space-y-6">
            <h3 className="text-2xl font-bold">
              Siap Meningkatkan Kemampuanmu?
            </h3>
            <p className="text-muted-foreground">
              Bergabunglah dengan ribuan siswa yang telah merasakan manfaat belajar di platform kami
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="group">
                Mulai Belajar Gratis
                <Trophy className="ml-2 h-4 w-4" />
              </Button>
              <Button variant="outline" size="lg">
                Lihat Semua Fitur
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeatureOverview;
