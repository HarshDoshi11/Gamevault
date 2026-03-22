import { AnimatedBackground } from './AnimatedBackground';

export function Layout({ children }) {
  return (
    <div className="min-h-screen relative w-full flex bg-[#05050a] text-white overflow-x-hidden">
      <AnimatedBackground />
      {/* 56px left margins to offset the static collapsed Sidebar width */}
      <div className="flex-1 ml-[56px] relative z-0 flex flex-col items-center w-[calc(100%-56px)] min-h-screen">
        {children}
      </div>
    </div>
  );
}
