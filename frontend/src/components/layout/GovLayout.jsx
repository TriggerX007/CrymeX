import { Link, useLocation } from 'react-router-dom';
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useMeasure from 'react-use-measure';
import { HugeiconsIcon } from "@hugeicons/react";
import {
  UserIcon,
  Settings01Icon as SettingsIcon,
  Logout01Icon as LogoutIcon,
  MoreHorizontalCircle01Icon
} from "@hugeicons/core-free-icons";

import { 
  IoPulseOutline,
  IoShieldCheckmarkOutline,
  IoNotificationsOutline,
  IoHomeOutline,
  IoMapOutline,
  IoDocumentTextOutline,
  IoAnalyticsOutline
} from 'react-icons/io5';
import axios from 'axios';

const menuItems = [
  { id: "profile", label: "Profile", icon: UserIcon },
  { id: "settings", label: "Settings", icon: SettingsIcon },
  { id: "divider", label: "", icon: null },
  { id: "logout", label: "Logout", icon: LogoutIcon },
];

const easeOutQuint = [0.23, 1, 0.32, 1];

const GovLayout = ({ children, logoutUser, user }) => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const containerRef = useRef(null);
  const [contentRef, contentBounds] = useMeasure();
  const [time, setTime] = useState(new Date().toISOString().replace('T', ' ').split('.')[0] + ' UTC');
  const [notificationCount, setNotificationCount] = useState(0);

  const fetchNotifications = async () => {
    try {
      const [sosRes, statsRes] = await Promise.all([
        axios.get('/api/sos-alerts'),
        axios.get('/api/stats')
      ]);
      setNotificationCount(sosRes.data.length + (statsRes.data.pending || 0));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const intervalTimer = setInterval(fetchNotifications, 10000); // Check every 10s
    return () => clearInterval(intervalTimer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toISOString().replace('T', ' ').split('.')[0] + ' UTC');
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const userRole = user?.role || localStorage.getItem('gov_role');
  const isFieldOfficer = userRole === 'field_officer';

  const navMenuItems = isFieldOfficer ? [
    { title: 'Home', path: '/dashboard/field-officer', icon: <IoHomeOutline />, gradientFrom: '#a955ff', gradientTo: '#ea51ff' },
    { title: 'Heatmap', path: '/dashboard/government/heatmap', icon: <IoMapOutline />, gradientFrom: '#56CCF2', gradientTo: '#2F80ED' },
    { title: 'Reports', path: '/dashboard/field-officer', icon: <IoDocumentTextOutline />, gradientFrom: '#FF9966', gradientTo: '#FF5E62' }
  ] : [
    { title: 'Home', path: '/gov/portal', icon: <IoHomeOutline />, gradientFrom: '#a955ff', gradientTo: '#ea51ff' },
    { title: 'Heatmap', path: '/dashboard/government/heatmap', icon: <IoMapOutline />, gradientFrom: '#56CCF2', gradientTo: '#2F80ED' },
    { title: 'Reports', path: '/dashboard/government/reports', icon: <IoDocumentTextOutline />, gradientFrom: '#FF9966', gradientTo: '#FF5E62' },
    { title: 'Analytics', path: '/dashboard/government/analytics', icon: <IoAnalyticsOutline />, gradientFrom: '#ffa9c6', gradientTo: '#f434e2' },
    { title: 'Forecast', path: '/dashboard/government/forecast', icon: <IoPulseOutline />, gradientFrom: '#ff3b3b', gradientTo: '#ff9d00' }
  ];

  const openHeight = Math.max(44, Math.ceil(contentBounds.height));

  return (
    <div className="bg-[#020617] min-h-screen text-[#e0faff] font-sans">
      
      {/* Top Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 h-24 bg-[#050b15]/90 backdrop-blur-3xl border-b border-[#00e6ff]/20 z-[9999] px-8 flex items-center justify-between shadow-[0_4px_30px_rgba(0,0,0,0.8)]">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00e6ff] to-[#0066ff] flex items-center justify-center shadow-[0_0_20px_rgba(0,230,255,0.3)]">
            <IoShieldCheckmarkOutline size={24} className="text-[#020617]" />
          </div>
          <div className="hidden lg:block">
            <div className="text-[10px] font-black tracking-[4px] text-[#00e6ff] uppercase opacity-60">Control</div>
            <div className="text-lg font-bold tracking-[1px] text-white uppercase">GCAS CORE</div>
          </div>
        </div>

        {/* Center Gradient Menu */}
        <ul className="flex items-center gap-4 lg:gap-8 m-0 p-0 list-none">
          {navMenuItems.map(({ title, path, icon, gradientFrom, gradientTo }, idx) => {
            const isActive = location.pathname === path;
            return (
              <li
                key={idx}
                style={{ '--gradient-from': gradientFrom, '--gradient-to': gradientTo }}
                className={`group relative w-[54px] lg:w-[60px] h-[54px] lg:h-[60px] bg-white/[0.03] border rounded-full flex items-center justify-center transition-all duration-500 hover:w-[150px] lg:hover:w-[180px] cursor-pointer ${isActive ? 'border-[#00e6ff] shadow-[0_0_20px_rgba(0,230,255,0.15)]' : 'border-white/10 shadow-lg'}`}
              >
                <Link to={path} className="absolute inset-0 z-20 flex items-center justify-center no-underline">
                  <span className={`relative z-30 transition-all duration-500 group-hover:scale-0 ${isActive ? 'text-[#00e6ff]' : 'text-white/60'}`}>
                    <span className="text-xl lg:text-2xl">{icon}</span>
                  </span>
                  <span className="absolute z-30 text-white uppercase tracking-widest text-[10px] lg:text-xs font-black transition-all duration-500 scale-0 group-hover:scale-100 delay-100 whitespace-nowrap px-4">
                    {title}
                  </span>
                </Link>
                <span className="absolute inset-x-0 h-full rounded-full bg-[linear-gradient(45deg,var(--gradient-from),var(--gradient-to))] opacity-0 group-hover:opacity-100 transition-all duration-500 z-10"></span>
                <span className="absolute top-[8px] inset-x-2 h-full rounded-full bg-[linear-gradient(45deg,var(--gradient-from),var(--gradient-to))] blur-[18px] opacity-0 group-hover:opacity-60 transition-all duration-500 -z-10"></span>
                {isActive && (
                  <div className="absolute -bottom-2 w-1.5 h-1.5 rounded-full bg-[#00e6ff] shadow-[0_0_10px_#00e6ff] group-hover:opacity-0 transition-opacity"></div>
                )}
              </li>
            );
          })}
        </ul>

        {/* Right Actions & Animated Dropdown */}
        <div className="flex items-center gap-6">
          <div className="hidden xl:block font-mono text-[#00e6ff]/60 text-xs tracking-widest px-4 border-r border-white/10">
            {time}
          </div>

          <div className="relative group p-2 cursor-pointer">
            <IoNotificationsOutline size={22} className={`${notificationCount > 0 ? 'text-red-500 animate-pulse' : 'text-white/40'}`} />
            <AnimatePresence>
              {notificationCount > 0 && (
                <motion.span 
                  initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                  className="absolute top-1 right-1 w-4 h-4 bg-red-600 text-white text-[8px] font-black rounded-full flex items-center justify-center shadow-[0_0_10px_rgba(220,38,38,0.5)] border border-[#050b15]"
                >
                  {notificationCount}
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <div ref={containerRef} className="relative h-11 w-11">
            <motion.div
              layout
              initial={false}
              animate={{
                width: isOpen ? 220 : 44,
                height: isOpen ? openHeight : 44,
                borderRadius: isOpen ? 16 : 14,
              }}
              transition={{
                type: "spring",
                damping: 34,
                stiffness: 380,
                mass: 0.8,
              }}
              className="absolute top-0 right-0 bg-[#050b15]/90 backdrop-blur-2xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6)] overflow-hidden cursor-pointer origin-top-right z-[1100]"
              onClick={() => !isOpen && setIsOpen(true)}
            >
              <motion.div
                initial={false}
                animate={{
                  opacity: isOpen ? 0 : 1,
                  scale: isOpen ? 0.8 : 1,
                }}
                transition={{ duration: 0.15 }}
                className="absolute inset-0 flex items-center justify-center p-2"
                style={{
                  pointerEvents: isOpen ? "none" : "auto",
                  willChange: "transform",
                }}
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-700 to-slate-900 border border-white/10 flex items-center justify-center text-[#00e6ff] font-bold text-[10px] uppercase shadow-inner">
                  {user?.username?.substring(0, 2) || 'AD'}
                </div>
              </motion.div>

              {/* Menu Content */}
              <div ref={contentRef}>
                <motion.div
                  layout
                  initial={false}
                  animate={{
                    opacity: isOpen ? 1 : 0,
                  }}
                  transition={{
                    duration: 0.2,
                    delay: isOpen ? 0.08 : 0,
                  }}
                  className="p-3"
                  style={{
                    pointerEvents: isOpen ? "auto" : "none",
                    willChange: "transform",
                  }}
                >
                  <div className="px-2 pb-3 mb-2 border-b border-white/5">
                    <p className="text-[9px] text-white/30 uppercase font-black tracking-widest m-0">Authorized Personnel</p>
                    <p className="text-xs font-bold text-white truncate m-0">{user?.username || 'Administrator'}</p>
                  </div>

                  <ul className="flex flex-col gap-1 m-0 p-0 list-none">
                    {menuItems.map((item, index) => {
                      if (item.id === "divider") {
                        return (
                          <motion.hr
                            key={item.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: isOpen ? 1 : 0 }}
                            transition={{ delay: isOpen ? 0.12 + index * 0.015 : 0 }}
                            className="border-white/5 my-2"
                          />
                        );
                      }

                      const isLogout = item.id === "logout";
                      const isHovered = hoveredItem === item.id;
                      const itemDelay = isOpen ? 0.06 + index * 0.02 : 0;

                      return (
                        <motion.li
                          key={item.id}
                          initial={{ opacity: 0, x: 8 }}
                          animate={{
                            opacity: isOpen ? 1 : 0,
                            x: isOpen ? 0 : 8,
                          }}
                          transition={{
                            delay: itemDelay,
                            duration: 0.15,
                            ease: easeOutQuint,
                          }}
                          onClick={() => {
                            if (isLogout) {
                              setIsOpen(false);
                              logoutUser();
                            }
                          }}
                          onMouseEnter={() => setHoveredItem(item.id)}
                          onMouseLeave={() => setHoveredItem(null)}
                          className={`relative flex items-center gap-3 rounded-xl text-xs cursor-pointer transition-all duration-200 ease-out pl-3 py-2.5 ${
                            isLogout && isHovered
                              ? "text-red-400"
                              : isHovered
                              ? "text-white bg-white/5 border-l-2 border-[#00e6ff]"
                              : isLogout
                              ? "text-white/40 hover:text-red-400"
                              : "text-white/50 hover:text-white"
                          }`}
                        >
                          {/* Animated background on hover */}
                          {isHovered && (
                            <motion.div
                              layoutId="activeIndicator"
                              className={`absolute inset-0 rounded-xl -z-10 ${
                                isLogout ? "bg-red-500/10" : "bg-white/5"
                              }`}
                              transition={{
                                type: "spring",
                                damping: 30,
                                stiffness: 520,
                                mass: 0.8,
                              }}
                            />
                          )}
                          <HugeiconsIcon
                            icon={item.icon}
                            size={18}
                            className={`relative z-10 ${isHovered && !isLogout ? 'text-[#00e6ff]' : ''}`}
                          />
                          <span className="font-bold tracking-tight relative z-10">
                            {item.label}
                          </span>
                        </motion.li>
                      );
                    })}
                  </ul>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </nav>

      {/* Main Content Container */}
      <main className="pt-24 min-h-screen relative">
        {children}
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-in { animation: fadeIn 0.3s ease-out; }
      `}} />
    </div>
  );
};

export default GovLayout;
