import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Map, ShieldAlert, Shield, LogOut, Bell, User, Settings, Info } from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useMeasure from 'react-use-measure';
import PublicChatbot from '../ui/PublicChatbot';

const menuItems = [
  { id: "profile", label: "Profile", icon: User },
  { id: "settings", label: "Settings", icon: Settings },
  { id: "logout", label: "Logout", icon: LogOut },
];

const easeOutQuint = [0.23, 1, 0.32, 1];

const PublicLayout = ({ children, logoutUser, user, hideBackground }) => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const containerRef = useRef(null);
  const [contentRef, contentBounds] = useMeasure();

  // Notification Feed State
  const [notifications, setNotifications] = useState([]);
  const [showPanel, setShowPanel] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [readIds, setReadIds] = useState(() => {
    const saved = localStorage.getItem('readNotifications');
    return saved ? JSON.parse(saved) : [];
  });

  // Fetch notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch('/api/notifications');
        const data = await res.json();
        setNotifications(data);
        const unread = data.filter(n => !readIds.includes(n.id));
        setUnreadCount(unread.length);
      } catch (err) {
        console.error("Failed to fetch Intel Feed:", err);
      }
    };
    
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [readIds]);

  // Mark all as read
  const markAllRead = () => {
    const allIds = notifications.map(n => n.id);
    setReadIds(allIds);
    localStorage.setItem('readNotifications', JSON.stringify(allIds));
    setUnreadCount(0);
  };

  // Close panel on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (showPanel && !e.target.closest('.notification-wrapper')) {
        setShowPanel(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showPanel]);

  useEffect(() => {
    const handleClickOutsideProfile = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setIsOpen(false);
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutsideProfile);
    return () => document.removeEventListener('mousedown', handleClickOutsideProfile);
  }, [isOpen]);

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard/public', icon: LayoutDashboard },
    { name: 'Map View', path: '/dashboard/public/map', icon: Map },
    { name: 'Safe Zones', path: '/dashboard/public/safe-zones', icon: Shield },
    { name: 'Report Crime', path: '/report-crime', icon: ShieldAlert },
  ];

  const openHeight = Math.max(44, Math.ceil(contentBounds.height));

  return (
    <>
      {!hideBackground && (
        <>
          <div className="bg-image"></div>
          <div className="bg-glow"></div>
        </>
      )}

      <div className="page lg:pl-[70px] min-h-screen relative z-10 flex flex-col">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex sidebar w-[70px] hover:w-[220px] fixed left-0 top-0 bottom-0 bg-[#051412]/45 backdrop-blur-[40px] border-r border-white/10 flex-col z-[3000] shadow-[2px_0_20px_rgba(0,0,0,0.3)] transition-[width] duration-400 ease-[cubic-bezier(0.2,0.8,0.2,1)] overflow-hidden group">
          <Link to="/dashboard/public" className="h-[70px] flex items-center border-b border-white/10 mb-5 no-underline">
            <div className="text-[1.8rem] text-teal min-w-[70px] text-center font-bold">C</div>
            <div className="text-xl font-bold tracking-tight text-white opacity-0 whitespace-nowrap transition-opacity duration-200 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-hover:delay-100">
              <span className="text-teal drop-shadow-[0_0_10px_rgba(0,229,200,0.8)]">C</span>ryme<span className="text-red drop-shadow-[0_0_10px_rgba(255,92,122,0.7)]">X</span>
            </div>
          </Link>
          <div className="flex flex-col gap-1 flex-1 m-0 p-0">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center h-[50px] no-underline font-semibold text-[14px] transition-all duration-300 relative
                    ${isActive ? 'text-teal bg-teal/10 border-r-[3px] border-teal' : 'text-white/60 hover:bg-teal/5 hover:text-white'}`}
                >
                  <div className="min-w-[70px] flex justify-center text-[18px]">
                    <Icon size={20} />
                  </div>
                  <span className="whitespace-nowrap opacity-0 transition-opacity duration-200 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-hover:delay-100">
                    {link.name}
                  </span>
                </Link>
              );
            })}
          </div>
          <div className="mt-auto border-t border-white/10 py-2.5">
            <button
              onClick={logoutUser}
              className="w-full flex items-center h-[50px] bg-transparent border-none cursor-pointer text-white/60 font-semibold text-[14px] transition-all duration-300 hover:bg-teal/5 hover:text-white group/btn"
            >
              <div className="min-w-[70px] flex justify-center text-[18px]">
                <LogOut size={20} />
              </div>
              <span className="whitespace-nowrap flex-1 text-left opacity-0 transition-opacity duration-200 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-hover:delay-100">
                Logout
              </span>
            </button>
          </div>
        </aside>

        {/* Floating Actions (on air) */}
        <div className="fixed top-6 right-6 z-[3000] flex items-center gap-3">

          <div className="notification-wrapper" style={{ position: 'relative' }}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setShowPanel(!showPanel);
                if (!showPanel) markAllRead();
              }}
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.06)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                position: 'relative',
                boxShadow: unreadCount > 0
                  ? '0 0 20px rgba(255,59,59,0.3), inset 0 1px 0 rgba(255,255,255,0.15)'
                  : 'inset 0 1px 0 rgba(255,255,255,0.1), 0 4px 12px rgba(0,0,0,0.2)',
                transition: 'all 0.3s ease',
              }}
            >
              {/* Bell icon - use lucide-react */}
              <Bell 
                size={18}
                color={unreadCount > 0 ? '#ff5c7a' : '#00e5c8'}
                style={{
                  filter: unreadCount > 0
                    ? 'drop-shadow(0 0 6px rgba(255,92,122,0.8))'
                    : 'drop-shadow(0 0 6px rgba(0,229,200,0.6))',
                }}
              />

              {/* Unread count badge */}
              {unreadCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  style={{
                    position: 'absolute',
                    top: '-3px', right: '-3px',
                    width: '18px', height: '18px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #ff3b3b, #ff5c7a)',
                    boxShadow: '0 0 10px rgba(255,59,59,0.7)',
                    fontSize: '10px',
                    fontWeight: '700',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1.5px solid rgba(5,10,25,0.8)',
                  }}
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </motion.span>
              )}

              {/* Ping animation when unread */}
              {unreadCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-3px', right: '-3px',
                  width: '18px', height: '18px',
                  borderRadius: '50%',
                  background: 'rgba(255,59,59,0.4)',
                  animation: 'ping 1.5s cubic-bezier(0,0,0.2,1) infinite',
                }} />
              )}
            </motion.button>

            <AnimatePresence>
              {showPanel && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  style={{
                    position: 'absolute',
                    top: '50px', right: 0,
                    width: '320px',
                    maxHeight: '400px',
                    overflowY: 'auto',
                    background: 'rgba(5,10,25,0.92)',
                    backdropFilter: 'blur(30px)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '20px',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                    zIndex: 1000,
                    padding: '16px',
                  }}
                >
                  {/* Header */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '12px',
                    paddingBottom: '12px',
                    borderBottom: '1px solid rgba(255,255,255,0.08)',
                  }}>
                    <span style={{
                      fontSize: '12px',
                      fontWeight: '700',
                      letterSpacing: '2px',
                      color: '#00e5c8',
                    }}>
                      ⚡ INTEL FEED
                    </span>
                    <span style={{
                      fontSize: '10px',
                      color: 'rgba(255,255,255,0.4)',
                    }}>
                      {notifications.length} alerts
                    </span>
                  </div>

                  {/* Notification items */}
                  {notifications.length === 0 ? (
                    <div style={{
                      textAlign: 'center',
                      padding: '20px',
                      color: 'rgba(255,255,255,0.3)',
                      fontSize: '12px',
                    }}>
                      No active alerts
                    </div>
                  ) : (
                    notifications.map((notif, idx) => (
                      <motion.div
                        key={notif.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '12px',
                          marginBottom: '8px',
                          background: notif.type === 'sos'
                            ? 'rgba(255,59,59,0.08)'
                            : 'rgba(255,255,255,0.04)',
                          border: notif.type === 'sos'
                            ? '1px solid rgba(255,59,59,0.2)'
                            : '1px solid rgba(255,255,255,0.06)',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          gap: '8px',
                        }}>
                          <div style={{ flex: 1 }}>
                            <div style={{
                              fontSize: '12px',
                              fontWeight: '600',
                              color: notif.type === 'sos' 
                                ? '#ff5c7a' : '#fff',
                              marginBottom: '3px',
                            }}>
                              {notif.title}
                            </div>
                            <div style={{
                              fontSize: '11px',
                              color: 'rgba(255,255,255,0.4)',
                              lineHeight: '1.4',
                            }}>
                              {notif.message}
                            </div>
                          </div>
                          {/* Severity indicator */}
                          <div style={{
                            width: '8px', height: '8px',
                            borderRadius: '50%',
                            flexShrink: 0,
                            marginTop: '3px',
                            background: notif.severity >= 4 
                              ? '#ff3b3b' 
                              : notif.severity >= 3 
                                ? '#ff8c42' 
                                : '#00e5c8',
                            boxShadow: `0 0 6px ${notif.severity >= 4 
                              ? '#ff3b3b' 
                              : notif.severity >= 3 
                                ? '#ff8c42' 
                                : '#00e5c8'}`,
                          }} />
                        </div>
                        {/* Timestamp */}
                        <div style={{
                          fontSize: '10px',
                          color: 'rgba(255,255,255,0.25)',
                          marginTop: '6px',
                          fontFamily: 'monospace',
                        }}>
                          {new Date(notif.timestamp).toLocaleTimeString()}
                        </div>
                      </motion.div>
                    ))
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div ref={containerRef} className="relative h-11 w-11">
            <motion.div
              layout initial={false}
              animate={{
                width: isOpen ? 200 : 44,
                height: isOpen ? openHeight : 44,
                borderRadius: isOpen ? 20 : 16,
              }}
              transition={{ type: "spring", damping: 30, stiffness: 400, mass: 0.8 }}
              className="absolute top-0 right-0 bg-[#051412]/95 backdrop-blur-3xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6)] overflow-hidden cursor-pointer origin-top-right z-[3100]"
              onClick={() => !isOpen && setIsOpen(true)}
            >
              <motion.div
                animate={{ opacity: isOpen ? 0 : 1, scale: isOpen ? 0.8 : 1 }}
                className="absolute inset-0 flex items-center justify-center"
                style={{ pointerEvents: isOpen ? "none" : "auto" }}
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal to-[#0088aa] flex items-center justify-center text-[13px] font-black text-[#0a1a18] shadow-inner">
                   {user?.username?.charAt(0).toUpperCase() || 'U'}
                </div>
              </motion.div>

              <div ref={contentRef}>
                <motion.div
                  animate={{ opacity: isOpen ? 1 : 0 }}
                  transition={{ duration: 0.2, delay: isOpen ? 0.1 : 0 }}
                  className="p-3"
                  style={{ pointerEvents: isOpen ? "auto" : "none" }}
                >
                  <div className="px-2 pb-3 mb-2 border-b border-white/5">
                    <p className="text-[9px] text-teal uppercase font-black tracking-widest m-0">Verified User</p>
                    <p className="text-xs font-bold text-white truncate m-0">{user?.username || 'User Operative'}</p>
                  </div>

                  <ul className="flex flex-col gap-1 m-0 p-0 list-none">
                    {menuItems.map((item, idx) => {
                      const isLogout = item.id === "logout";
                      const isHovered = hoveredItem === item.id;
                      const Icon = item.icon;

                      return (
                        <motion.li
                          key={item.id}
                          initial={{ opacity: 0, x: 8 }}
                          animate={{ opacity: isOpen ? 1 : 0, x: isOpen ? 0 : 8 }}
                          transition={{ delay: isOpen ? 0.05 + idx * 0.03 : 0, duration: 0.2, ease: easeOutQuint }}
                          onMouseEnter={() => setHoveredItem(item.id)}
                          onMouseLeave={() => setHoveredItem(null)}
                          onClick={() => {
                            if (isLogout) { setIsOpen(false); logoutUser(); }
                          }}
                          className={`flex items-center gap-3 rounded-xl text-xs py-2.5 px-3 transition-all relative
                            ${isLogout && isHovered ? "text-red-400 bg-red-400/10" : isHovered ? "bg-white/5 text-teal" : "text-white/40"}`}
                        >
                          <Icon size={16} />
                          <span className="font-bold tracking-tight">{item.label}</span>
                        </motion.li>
                      );
                    })}
                  </ul>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Main Content (Wide Layout) */}
        <main className="flex-1 w-full p-4 lg:py-8 lg:px-6 mb-[76px] lg:mb-0">
          {children}
        </main>

        {/* Mobile Bottom Nav */}
        <nav className="lg:hidden flex fixed bottom-0 left-0 right-0 h-[76px] bg-[#051412]/85 backdrop-blur-[20px] border-t border-teal/20 z-[9999] justify-around items-center px-2.5 pb-2.5 pt-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            const isReport = link.name === 'Report Crime';

            if (isReport) {
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex flex-col items-center gap-1 font-semibold no-underline w-auto bg-teal/15 border border-teal/40 rounded-full text-teal px-3 py-2 -mt-2 shadow-[0_4px_15px_rgba(0,229,200,0.2)] ${isActive ? 'drop-shadow-[0_0_10px_rgba(0,229,200,0.5)]' : ''}`}
                >
                  <Icon size={20} />
                  <span className="text-[10px] mt-1">Report</span>
                </Link>
              );
            }

            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex flex-col items-center gap-1 no-underline text-[10px] w-1/5 ${isActive ? 'text-teal drop-shadow-[0_0_10px_rgba(0,229,200,0.5)]' : 'text-white/40'}`}
              >
                <Icon size={20} />
                <span className="mt-1">{link.name.split(' ')[0]}</span>
              </Link>
            );
          })}
          <button
            onClick={logoutUser}
            className="flex flex-col items-center gap-1 bg-transparent border-none text-white/40 cursor-pointer text-[10px] w-1/5"
          >
            <LogOut size={20} />
            <span className="mt-1">Logout</span>
          </button>
        </nav>
      </div>
      <PublicChatbot />
    </>
  );
};

export default PublicLayout;
