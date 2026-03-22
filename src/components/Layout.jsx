import { Sidebar } from './Sidebar';

export function Layout({ children }) {
  return (
    <div className="flex min-h-screen relative w-full">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 lg:p-12 relative z-0">
        {/* Main content background decorative elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-neon-blue/5 rounded-full blur-[120px] pointer-events-none -z-10" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-neon-purple/5 rounded-full blur-[150px] pointer-events-none -z-10" />
        
        {children}
      </main>
    </div>
  );
}
