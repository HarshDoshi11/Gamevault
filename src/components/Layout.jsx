export function Layout({ children }) {
  return (
    <div className="min-h-screen relative w-full flex overflow-x-hidden text-white">
      <div
        className="fixed inset-0 z-0 bg-[#05050a]"
        aria-hidden
      />
      <div className="flex-1 ml-[56px] relative z-10 flex flex-col items-center w-[calc(100%-56px)] min-h-screen">
        {children}
      </div>
    </div>
  );
}
