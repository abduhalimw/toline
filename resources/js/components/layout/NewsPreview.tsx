import { Calendar, ArrowRight, Newspaper, Users } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { NewsPreview } from '@/types';

interface NewsPreviewProps {
  newsData: NewsPreview[];
  onViewAllClick: () => void;
}

const NewsPreviewComponent: React.FC<NewsPreviewProps> = ({ newsData, onViewAllClick }) => {
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(date);
  };

  const getTypeConfig = (type: 'news' | 'event') => {
    switch (type) {
      case 'news':
        return {
          icon: Newspaper,
          label: 'Berita',
          bgColor: 'bg-blue-50',
          textColor: 'text-blue-700',
          borderColor: 'border-blue-200'
        };
      case 'event':
        return {
          icon: Users,
          label: 'Kegiatan',
          bgColor: 'bg-green-50',
          textColor: 'text-green-700',
          borderColor: 'border-green-200'
        };
    }
  };

  return (
    <section className="py-16 lg:py-24 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center space-y-4 mb-16">
          <div className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium bg-orange-50 text-orange-700 border-orange-200">
            📰 Berita & Kegiatan
          </div>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Berita & Kegiatan Terbaru
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Ikuti perkembangan terbaru dunia pendidikan dan kegiatan menarik yang bisa kamu ikuti
          </p>
        </div>

        {/* News Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {newsData.map((news) => {
            const typeConfig = getTypeConfig(news.type);
            const IconComponent = typeConfig.icon;

            return (
              <Card key={news.id} className="group hover:shadow-lg transition-all duration-300 overflow-hidden">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className={`inline-flex items-center px-2 py-1 rounded-md border text-xs font-medium ${typeConfig.bgColor} ${typeConfig.textColor} ${typeConfig.borderColor}`}>
                      <IconComponent className="h-3 w-3 mr-1" />
                      {typeConfig.label}
                    </div>
                    <div className="flex items-center text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3 mr-1" />
                      {formatDate(news.publishDate)}
                    </div>
                  </div>

                  <CardTitle className="text-lg leading-tight group-hover:text-primary transition-colors line-clamp-2">
                    {news.title}
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4">
                  <CardDescription className="text-sm leading-relaxed line-clamp-3">
                    {news.excerpt}
                  </CardDescription>

                  <Button variant="ghost" className="w-full group/btn justify-between p-0 h-auto hover:bg-transparent">
                    <span className="text-sm font-medium group-hover/btn:text-primary transition-colors">
                      Baca Selengkapnya
                    </span>
                    <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-1 group-hover/btn:text-primary transition-all" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Featured News */}
        {newsData.length > 3 && (
          <div className="mb-12">
            <Card className="overflow-hidden bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
              <CardContent className="p-8">
                <div className="grid lg:grid-cols-2 gap-8 items-center">
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                        ⭐ Berita Unggulan
                      </div>
                      <h3 className="text-2xl font-bold">
                        Tryout Nasional akan dimulai 1 Juni!
                      </h3>
                      <p className="text-muted-foreground text-lg">
                        Jangan lewatkan kesempatan emas untuk mengikuti tryout nasional terbesar tahun ini.
                        Dapatkan pengalaman ujian yang mendekati kondisi UTBK sesungguhnya.
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4">
                      <Button size="lg" className="group">
                        Daftar Sekarang
                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                      <Button variant="outline" size="lg">
                        Pelajari Lebih Lanjut
                      </Button>
                    </div>
                  </div>

                  <div className="relative">
                    <div className="aspect-video rounded-xl overflow-hidden bg-gradient-to-br from-primary to-secondary p-8 flex items-center justify-center">
                      <div className="text-center text-white space-y-4">
                        <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto">
                          <Users className="h-8 w-8" />
                        </div>
                        <div>
                          <div className="text-3xl font-bold">10,000+</div>
                          <div className="text-primary-foreground/80">Peserta Terdaftar</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* View All Button */}
        <div className="text-center">
          <Button size="lg" onClick={onViewAllClick} className="group">
            Lihat Semua Berita & Kegiatan
            <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default NewsPreviewComponent;
