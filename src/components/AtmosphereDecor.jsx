/** Scanlines + slow rotating ring outlines (PS5-menu vibe). Pointer-events none. */
export function AtmosphereDecor() {
  return (
    <>
      <div
        className="fixed inset-0 z-[1] pointer-events-none opacity-[0.02]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent 0px, transparent 1px, rgba(255,255,255,0.9) 1px, rgba(255,255,255,0.9) 2px)',
        }}
      />
      <div className="fixed inset-0 z-[1] pointer-events-none overflow-hidden">
        <div className="absolute left-[48%] top-[52%] -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px]">
          <div className="w-full h-full rounded-full border border-white/[0.02] vault-ring-a" />
        </div>
        <div className="absolute left-[52%] top-[48%] -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px]">
          <div className="w-full h-full rounded-full border border-white/[0.02] vault-ring-b" />
        </div>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[1200px]">
          <div className="w-full h-full rounded-full border border-white/[0.02] vault-ring-c" />
        </div>
      </div>
    </>
  );
}
