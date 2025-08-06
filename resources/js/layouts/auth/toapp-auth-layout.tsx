import { Link } from '@inertiajs/react';
import { type PropsWithChildren } from 'react';
import { BookOpen, Trophy, Users, Target, Star, Video } from 'lucide-react';

interface ToappAuthLayoutProps {
  title: string;
  description: string;
  authType: 'login' | 'register';
}

export default function ToappAuthLayout({
  children,
  title,
  description,
  authType
}: PropsWithChildren<ToappAuthLayoutProps>) {
  const features = [
    {
      icon: Trophy,
      title: "Tryout UTBK",
      description: "Simulasi ujian dengan sistem timer yang akurat"
    },
    {
      icon: Video,
      title: "Video Pembelajaran",
      description: "Materi berkualitas dari tutor terbaik"
    },
    {
      icon: Target,
      title: "Analisis Mendalam",
      description: "Laporan detail dan rekomendasi PTN"
    }
  ];

  const stats = [
    { label: "Siswa Aktif", value: "10,000+", icon: Users },
    { label: "Tryout Tersedia", value: "50+", icon: BookOpen },
    { label: "Rating Platform", value: "4.9/5", icon: Star }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex">
      {/* Left Side - Branding & Information */}
      <div className="hidden lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:px-12 lg:py-16">
        <div className="mx-auto max-w-lg">
          {/* Logo & Branding */}
          <Link href="/" className="inline-flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">TOAPP</h1>
              <p className="text-sm text-gray-600">Platform Bimbel Online Terdepan</p>
            </div>
          </Link>

          {/* Main Message */}
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              {authType === 'login'
                ? 'Selamat Datang Kembali!'
                : 'Bergabung dengan Ribuan Siswa'}
            </h2>
            <p className="text-lg text-gray-600 leading-relaxed">
              {authType === 'login'
                ? 'Lanjutkan persiapan UTBK mu dengan platform terpercaya'
                : 'Mulai persiapan UTBK dengan platform pembelajaran terdepan di Indonesia'}
            </p>
          </div>

          {/* Features */}
          <div className="space-y-6 mb-10">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start gap-4">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{feature.title}</h3>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-3 gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <stat.icon className="w-4 h-4 text-white" />
                </div>
                <div className="text-xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-xs text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side - Auth Form */}
      <div className="flex-1 flex flex-col justify-center px-6 py-12 lg:px-16 lg:py-16">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden mb-8 text-center">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <h1 className="text-xl font-bold text-gray-900">TOAPP</h1>
                <p className="text-xs text-gray-600">Platform Bimbel Online</p>
              </div>
            </Link>
          </div>

          {/* Form Header */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
            <p className="mt-2 text-sm text-gray-600">{description}</p>
          </div>

          {/* Auth Form */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            {children}
          </div>

          {/* Mobile Features */}
          <div className="lg:hidden mt-8">
            <div className="grid grid-cols-3 gap-4 text-center">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="w-6 h-6 bg-blue-600 rounded-md flex items-center justify-center mx-auto mb-1">
                    <stat.icon className="w-3 h-3 text-white" />
                  </div>
                  <div className="text-sm font-bold text-gray-900">{stat.value}</div>
                  <div className="text-xs text-gray-600">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Security Notice */}
          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500">
              🔒 Data Anda aman dan terenkripsi
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
