import React from 'react';
import { Home, Receipt, PieChart, Settings, UserPlus, HelpCircle, Shield } from 'lucide-react';
import { ActiveTab, Member } from '../types';
import { AppLogo } from './AppLogo';
import { formatDisplayName } from '../utils/format';

interface NavigationSidebarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  householdName?: string;
  currentMember?: Member;
  onOpenInvite?: () => void;
  onOpenHelp?: () => void;
}

export const NavigationSidebar: React.FC<NavigationSidebarProps> = ({
  activeTab,
  onTabChange,
  householdName,
  currentMember,
  onOpenInvite,
  onOpenHelp,
}) => {
  const tabs = [
    { id: 'inicio' as ActiveTab, label: 'Inicio', icon: Home },
    { id: 'actividad' as ActiveTab, label: 'Historial', icon: Receipt },
    { id: 'presupuesto' as ActiveTab, label: 'Presupuesto', icon: PieChart },
    { id: 'hogar' as ActiveTab, label: 'Ajustes', icon: Settings },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 lg:w-72 shrink-0 bg-[#ffffff] border-r border-[#dedfe2] h-screen sticky top-0 z-30 select-none">
      {/* Brand & Household identity */}
      <div className="p-6 pb-4 border-b border-[#dedfe2]">
        <div className="flex items-center gap-3">
          <AppLogo className="w-8 h-8 rounded-[8px]" />
          <div className="min-w-0">
            <h1 className="font-display text-[20px] font-extrabold tracking-wider text-[#0a0b0d] leading-none">
              KOPAR
            </h1>
            {householdName && (
              <p className="text-[12px] text-[#5b616e] font-medium truncate mt-1">
                {householdName}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Main Navigation links */}
      <div className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold text-[#8a919e] uppercase tracking-wider">
          Menú principal
        </div>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#0052ff] text-[#ffffff]'
                  : 'text-[#5b616e] hover:text-[#0a0b0d] hover:bg-[#f7f8f9]'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}

        {/* Quick Action: Invitar integrante */}
        {onOpenInvite && (
          <div className="pt-4">
            <button
              onClick={onOpenInvite}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-[#dedfe2] bg-[#ffffff] hover:bg-[#f7f8f9] text-[#0052ff] text-xs font-semibold transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Invitar integrante</span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom Profile Info Block */}
      <div className="p-4 border-t border-[#dedfe2] bg-[#f7f8f9]/50">
        <div className="flex items-center justify-between gap-3 p-2.5 rounded-[16px] bg-[#ffffff] border border-[#dedfe2]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full overflow-hidden border border-[#dedfe2] shrink-0">
              {currentMember?.avatar ? (
                <img
                  src={currentMember.avatar}
                  alt={currentMember.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-[#eef0f3] text-[#0052ff] flex items-center justify-center text-xs font-bold">
                  {currentMember?.name ? currentMember.name.charAt(0).toUpperCase() : 'U'}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#0a0b0d] truncate">
                {formatDisplayName(currentMember?.name)}
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                {currentMember?.role === 'admin' && (
                  <Shield className="w-2.5 h-2.5 text-[#0052ff]" />
                )}
                <span className="text-[10px] text-[#5b616e] uppercase tracking-wider font-semibold">
                  {currentMember?.role === 'admin' ? 'Administrador' : 'Miembro'}
                </span>
              </div>
            </div>
          </div>

          {onOpenHelp && (
            <button
              onClick={onOpenHelp}
              className="w-7 h-7 rounded-full flex items-center justify-center border border-[#dedfe2] bg-[#ffffff] text-[#5b616e] hover:text-[#0052ff] hover:bg-[#f7f8f9] transition-colors cursor-pointer"
              title="Centro de ayuda"
              aria-label="Centro de ayuda"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
