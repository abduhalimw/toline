import { ExternalLink, MapPin, Users, GraduationCap } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PtnPreview } from '@/types';

interface PtnInfoPreviewProps {
  ptnData: PtnPreview[];
  onViewAllClick: () => void;
}

const PtnInfoPreview: React.FC<PtnInfoPreviewProps> = ({ ptnData, onViewAllClick }) => {
  const formatNumber = (num: number): string => {
    return new Intl.NumberFormat('id-ID').format(num);
  };

  const getCompetitionRatio = (applicants: number, capacity: number): string => {
    const ratio = Math.round(applicants / capacity);
    return `1:${ratio}`;
  };

  const getCompetitionLevel = (applicants: number, capacity: number): 'low' | 'medium' | 'high' => {
    const ratio = applicants / capacity;
    if (ratio < 10) return 'low';
    if (ratio < 30) return 'medium';
    return 'high';
  };

  const getCompetitionColor = (level: 'low' | 'medium' | 'high'): string => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
    }
  };

  return (
    <section id="ptn-info" className="py-16 lg:py-24 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center space-y-4 mb-16">
          <div className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium bg-blue-50 text-blue-700 border-blue-200">
            🎓 Info PTN
          </div>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Info PTN Singkat
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Informasi terkini tentang perguruan tinggi negeri favorit dan statistik penerimaan mahasiswa baru
          </p>
        </div>

        {/* PTN Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {ptnData.map((ptn) => {
            const competitionLevel = getCompetitionLevel(ptn.applicants, ptn.capacity);
            const competitionColor = getCompetitionColor(competitionLevel);

            return (
              <Card key={ptn.id} className="group hover:shadow-lg transition-all duration-300">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <CardTitle className="text-xl group-hover:text-primary transition-colors">
                        {ptn.name}
                      </CardTitle>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4 mr-1" />
                        {ptn.location}
                      </div>
                    </div>
                    <div className={`px-2 py-1 rounded-md border text-xs font-medium ${competitionColor}`}>
                      {competitionLevel === 'low' && 'Mudah'}
                      {competitionLevel === 'medium' && 'Sedang'}
                      {competitionLevel === 'high' && 'Kompetitif'}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Statistics */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-center mb-2">
                        <Users className="h-4 w-4 text-primary" />
                      </div>
                      <div className="text-lg font-bold text-foreground">
                        {formatNumber(ptn.applicants)}
                      </div>
                      <div className="text-xs text-muted-foreground">Pendaftar</div>
                    </div>

                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-center mb-2">
                        <GraduationCap className="h-4 w-4 text-primary" />
                      </div>
                      <div className="text-lg font-bold text-foreground">
                        {formatNumber(ptn.capacity)}
                      </div>
                      <div className="text-xs text-muted-foreground">Daya Tampung</div>
                    </div>
                  </div>

                  {/* Competition Ratio */}
                  <div className="text-center p-3 bg-primary/5 rounded-lg border border-primary/20">
                    <div className="text-sm text-muted-foreground mb-1">Tingkat Persaingan</div>
                    <div className="text-lg font-bold text-primary">
                      {getCompetitionRatio(ptn.applicants, ptn.capacity)}
                    </div>
                  </div>

                  {/* Action Button */}
                  <Button variant="outline" className="w-full group/btn">
                    Lihat Detail
                    <ExternalLink className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* View All Button */}
        <div className="text-center">
          <Button size="lg" onClick={onViewAllClick} className="group">
            Lihat Semua Info PTN
            <ExternalLink className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default PtnInfoPreview;
