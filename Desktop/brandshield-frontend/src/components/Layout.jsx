import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import AnimatedBackground from './AnimatedBackground';

export default function Layout() {
  return (
    <div className="relative min-h-screen bg-[#0a1026] text-slate-100 flex flex-col overflow-x-hidden">
      {/* Cyber Background with 3D Earth in Right-Bottom (~40% area) */}
      <AnimatedBackground interactiveGlobe={false} />

      {/* Main Content Layers */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <div className="flex flex-1">
          <Sidebar />
          <main className="flex-1 p-6 lg:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
