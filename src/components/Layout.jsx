import { LightRays } from './LightRays';

export function Layout({ children }) {
  return (
    <div className="min-h-screen relative w-full flex overflow-x-hidden text-white">
      <div
        className="fixed inset-0 z-0 bg-gradient-to-br from-[#12081c] via-[#0a0d16] to-[#05060c]"
        aria-hidden
      />
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none',
        }}
        aria-hidden
      >
        <div className="absolute inset-0">
          <LightRays
            raysOrigin="top-left"
            raysColor="#4a00ff"
            raysSpeed={0.6}
            lightSpread={1.8}
            rayLength={4}
            followMouse={true}
            mouseInfluence={0.15}
            noiseAmount={0.05}
            distortion={0.3}
            pulsating={true}
            fadeDistance={1.5}
            saturation={1.2}
          />
        </div>
        <div className="absolute inset-0">
          <LightRays
            raysOrigin="top-right"
            raysColor="#00aaff"
            raysSpeed={0.4}
            lightSpread={1.6}
            rayLength={3.5}
            followMouse={true}
            mouseInfluence={0.08}
            noiseAmount={0.03}
            distortion={0.2}
            pulsating={true}
            fadeDistance={1.3}
            saturation={1.0}
          />
        </div>
      </div>
      <div className="flex-1 ml-[56px] relative z-10 flex flex-col items-center w-[calc(100%-56px)] min-h-screen">
        {children}
      </div>
    </div>
  );
}
