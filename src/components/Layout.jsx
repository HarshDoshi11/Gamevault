import { Header } from './Header';
import { AnimatedBackground } from './AnimatedBackground';

export function Layout({ children }) {
  return (
    <div className="min-h-screen relative w-full flex flex-col">
      <AnimatedBackground />
      <Header />
      <div className="flex-1 w-full relative z-0">
        {/* Grain overlay */}
        <div 
          className="fixed inset-0 pointer-events-none z-[9999] opacity-25"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.06'/%3E%3C/svg%3E")`
          }}
        />
        {children}
      </div>
    </div>
  );
}
