import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-10 items-center justify-center rounded-md">
                <img src="/logo.png" alt="Logo" className="w-full" />
            </div>
        </>
    );
}
