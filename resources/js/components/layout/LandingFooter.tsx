import { BookOpen, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Youtube } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LandingFooterProps {
  onLoginClick: () => void;
}

const LandingFooter: React.FC<LandingFooterProps> = ({ onLoginClick }) => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    platform: [
      { name: 'Tryout', href: '#tryout' },
      { name: 'Video Pembelajaran', href: '#video' },
      { name: 'Latihan Soal', href: '#latihan' },
      { name: 'Info PTN', href: '#ptn-info' },
    ],
    support: [
      { name: 'Pusat Bantuan', href: '#help' },
      { name: 'FAQ', href: '#faq' },
      { name: 'Hubungi Kami', href: '#contact' },
      { name: 'Panduan Penggunaan', href: '#guide' },
    ],
    company: [
      { name: 'Tentang Kami', href: '#about' },
      { name: 'Blog', href: '#blog' },
      { name: 'Karir', href: '#career' },
      { name: 'Kemitraan', href: '#partnership' },
    ],
    legal: [
      { name: 'Kebijakan Privasi', href: '#privacy' },
      { name: 'Syarat & Ketentuan', href: '#terms' },
      { name: 'Kebijakan Cookie', href: '#cookies' },
    ],
  };

  const socialLinks = [
    { name: 'Facebook', icon: Facebook, href: '#facebook', color: 'hover:text-blue-600' },
    { name: 'Twitter', icon: Twitter, href: '#twitter', color: 'hover:text-blue-400' },
    { name: 'Instagram', icon: Instagram, href: '#instagram', color: 'hover:text-pink-600' },
    { name: 'YouTube', icon: Youtube, href: '#youtube', color: 'hover:text-red-600' },
  ];

  return (
    <footer className="bg-muted/30 border-t">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Brand & Description */}
            <div className="lg:col-span-4 space-y-6">
              <div className="flex items-center space-x-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <BookOpen className="h-5 w-5" />
                </div>
                <span className="text-xl font-bold text-primary">TOAPP</span>
              </div>

              <p className="text-muted-foreground text-sm leading-relaxed max-w-md">
                Platform bimbel online terdepan untuk persiapan UTBK. Bergabunglah dengan ribuan siswa
                yang telah meraih impian masuk PTN favorit mereka bersama kami.
              </p>

              {/* Contact Info */}
              <div className="space-y-3">
                <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4 text-primary" />
                  <span>info@toapp.com</span>
                </div>
                <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                  <Phone className="h-4 w-4 text-primary" />
                  <span>+62 812-3456-7890</span>
                </div>
                <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span>Jakarta, Indonesia</span>
                </div>
              </div>

              {/* Social Links */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-foreground">Ikuti Kami</h4>
                <div className="flex space-x-3">
                  {socialLinks.map((social) => (
                    <a
                      key={social.name}
                      href={social.href}
                      className={`p-2 rounded-md bg-background border transition-colors ${social.color}`}
                      aria-label={social.name}
                    >
                      <social.icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Links Grid */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {/* Platform */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-foreground">Platform</h4>
                <ul className="space-y-2">
                  {footerLinks.platform.map((link) => (
                    <li key={link.name}>
                      <a
                        href={link.href}
                        className="text-sm text-muted-foreground hover:text-primary transition-colors"
                      >
                        {link.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Support */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-foreground">Dukungan</h4>
                <ul className="space-y-2">
                  {footerLinks.support.map((link) => (
                    <li key={link.name}>
                      <a
                        href={link.href}
                        className="text-sm text-muted-foreground hover:text-primary transition-colors"
                      >
                        {link.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Company */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-foreground">Perusahaan</h4>
                <ul className="space-y-2">
                  {footerLinks.company.map((link) => (
                    <li key={link.name}>
                      <a
                        href={link.href}
                        className="text-sm text-muted-foreground hover:text-primary transition-colors"
                      >
                        {link.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Legal */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-foreground">Legal</h4>
                <ul className="space-y-2">
                  {footerLinks.legal.map((link) => (
                    <li key={link.name}>
                      <a
                        href={link.href}
                        className="text-sm text-muted-foreground hover:text-primary transition-colors"
                      >
                        {link.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Newsletter Subscription */}
          <div className="mt-12 pt-8 border-t">
            <div className="max-w-md mx-auto text-center space-y-4">
              <h4 className="text-lg font-semibold text-foreground">
                Dapatkan Update Terbaru
              </h4>
              <p className="text-sm text-muted-foreground">
                Berlangganan newsletter untuk mendapat info tryout dan tips belajar terbaru
              </p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Masukkan email Anda"
                  className="flex-1 px-3 py-2 text-sm border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <Button size="sm">
                  Berlangganan
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              © {currentYear} TOAPP. Semua hak cipta dilindungi.
            </p>

            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={onLoginClick}>
                Masuk
              </Button>
              <Button size="sm">
                Daftar Gratis
              </Button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default LandingFooter;
