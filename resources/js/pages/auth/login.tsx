import { Head, useForm, Link } from '@inertiajs/react';
import { LoaderCircle, Eye, EyeOff, Mail, Lock, ArrowRight } from 'lucide-react';
import { FormEventHandler, useState } from 'react';
import ToappAuthLayout from '@/layouts/auth/toapp-auth-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import InputError from '@/components/input-error';

type LoginForm = {
    email: string;
    password: string;
    remember: boolean;
};

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm<Required<LoginForm>>({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    const handleDemoLogin = (role: 'guest' | 'premium') => {
        const demoCredentials = {
            guest: { email: 'guest@toapp.id', password: 'password123' },
            premium: { email: 'premium@toapp.id', password: 'password123' }
        };

        setData({
            ...data,
            email: demoCredentials[role].email,
            password: demoCredentials[role].password
        });
    };

    return (
        <ToappAuthLayout
            title="Masuk ke Akun Anda"
            description="Masukkan email dan password untuk melanjutkan belajar"
            authType="login"
        >
            <Head title="Masuk - TOAPP" />

            {/* Status Message */}
            {status && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm font-medium text-green-800">{status}</p>
                </div>
            )}

            <form className="space-y-6" onSubmit={submit}>
                {/* Email Field */}
                <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                        Alamat Email
                    </Label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                            id="email"
                            type="email"
                            required
                            autoFocus
                            tabIndex={1}
                            autoComplete="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="nama@example.com"
                            className={`pl-10 h-12 ${errors.email ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'}`}
                        />
                    </div>
                    <InputError message={errors.email} />
                </div>

                {/* Password Field */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                            Password
                        </Label>
                        {canResetPassword && (
                            <Link
                                href={route('password.request')}
                                className="text-sm text-blue-600 hover:text-blue-500 font-medium"
                                tabIndex={5}
                            >
                                Lupa password?
                            </Link>
                        )}
                    </div>
                    <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            required
                            tabIndex={2}
                            autoComplete="current-password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="Masukkan password Anda"
                            className={`pl-10 pr-10 h-12 ${errors.password ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'}`}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                    </div>
                    <InputError message={errors.password} />
                </div>

                {/* Remember Me */}
                <div className="flex items-center space-x-3">
                    <Checkbox
                        id="remember"
                        checked={data.remember}
                        onCheckedChange={(checked) => setData('remember', checked as boolean)}
                        tabIndex={3}
                    />
                    <Label htmlFor="remember" className="text-sm text-gray-600 cursor-pointer">
                        Ingat saya
                    </Label>
                </div>

                {/* Submit Button */}
                <Button
                    type="submit"
                    className="w-full h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
                    tabIndex={4}
                    disabled={processing}
                >
                    {processing ? (
                        <LoaderCircle className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                        <ArrowRight className="h-4 w-4 mr-2" />
                    )}
                    {processing ? 'Sedang masuk...' : 'Masuk ke TOAPP'}
                </Button>

                {/* Demo Login Buttons */}
                <div className="space-y-3">
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-300" />
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-3 bg-white text-gray-500">Atau coba demo</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <Button
                            type="button"
                            variant="yellow"
                            onClick={() => handleDemoLogin('guest')}
                            className="h-10 text-sm"
                            disabled={processing}
                        >
                            Demo Guest
                        </Button>
                        <Button
                            type="button"
                            variant="purple"
                            onClick={() => handleDemoLogin('premium')}
                            className="h-10 text-sm"
                            disabled={processing}
                        >
                            Demo Premium
                        </Button>
                    </div>
                </div>

                {/* Register Link */}
                <div className="text-center space-y-4">
                    <p className="text-sm text-gray-600">
                        Belum punya akun?{' '}
                        <Link
                            href={route('register')}
                            className="font-semibold text-blue-600 hover:text-blue-500 underline-offset-4 hover:underline"
                            tabIndex={6}
                        >
                            Daftar sekarang
                        </Link>
                    </p>

                    <p className="text-xs text-gray-500">
                        Dengan masuk, Anda menyetujui{' '}
                        <a href="#" className="text-blue-600 hover:underline">Syarat & Ketentuan</a>
                        {' '}dan{' '}
                        <a href="#" className="text-blue-600 hover:underline">Kebijakan Privasi</a>
                    </p>
                </div>
            </form>
        </ToappAuthLayout>
    );
}
