import { Layout } from './components/Layout';

function App() {
  return (
    <Layout>
      <header className="flex items-center justify-between mb-12">
        <div>
          <h2 className="text-4xl font-heading tracking-wide mb-1 neon-text-blue">Game Library</h2>
          <p className="text-space-600 font-sans">Organize and track your adventures</p>
        </div>
        
        <button className="flex items-center space-x-2 px-6 py-3 rounded-full bg-gradient-to-r from-neon-blue to-neon-purple text-white font-bold tracking-wide hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all hover:scale-105 active:scale-95">
          <span>+ ADD GAME</span>
        </button>
      </header>

      {/* Grid placeholder for games */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {/* We will render game cards here in the future */}
        <div className="glass-panel aspect-[3/4] rounded-2xl flex items-center justify-center border-dashed border-2 border-space-600/50">
          <p className="text-space-600 text-sm font-medium">Empty Slot</p>
        </div>
        <div className="glass-panel aspect-[3/4] rounded-2xl flex items-center justify-center border-dashed border-2 border-space-600/50">
          <p className="text-space-600 text-sm font-medium">Empty Slot</p>
        </div>
        <div className="glass-panel aspect-[3/4] rounded-2xl flex items-center justify-center border-dashed border-2 border-space-600/50">
          <p className="text-space-600 text-sm font-medium">Empty Slot</p>
        </div>
      </div>
    </Layout>
  );
}

export default App;
