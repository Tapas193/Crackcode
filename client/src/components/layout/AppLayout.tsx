import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar.js';
import { Header } from './Header.js';
import { SyncStatusModal } from '../ui/SyncStatusModal.js';

interface AppLayoutProps {
  children?: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans selection:bg-[#2563EB] selection:text-white overflow-x-clip">
      {/* Sidebar (Fixed Navy #142B52) */}
      <Sidebar
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
        onOpenSyncModal={() => setIsSyncModalOpen(true)}
      />

      {/* Main Content Area (offset by fixed 64-unit sidebar on md+) */}
      <div className="flex-1 flex flex-col min-w-0 md:pl-64">
        <Header
          onToggleMobile={() => setIsMobileOpen(!isMobileOpen)}
          onOpenSyncModal={() => setIsSyncModalOpen(true)}
        />

        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          {children || <Outlet />}
        </main>
      </div>

      {/* Global Sync Status Modal */}
      <SyncStatusModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
      />
    </div>
  );
};
