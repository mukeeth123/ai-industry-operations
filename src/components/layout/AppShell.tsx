import React, { useState } from 'react';
import { FloatingAssistantWidget } from '../assistant/FloatingAssistantWidget';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#182230]">
      <Sidebar
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />
      <div className="lg:pl-64 flex min-h-screen flex-col">
        <TopBar onOpenMobileNav={() => setMobileNavOpen(true)} />
        <main className="flex-1 px-4 sm:px-6 py-5 pb-20 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
      <FloatingAssistantWidget />
    </div>
  );
};
