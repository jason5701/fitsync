import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Activity, LogOut, User as UserIcon, RefreshCw } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';

export const Layout = ({
  children,
  user,
}: {
  children: React.ReactNode;
  user: FirebaseUser | null;
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    if (window.confirm('정말 로그아웃 하시겠습니까?')) {
      await signOut(auth);
      navigate('/');
    }
  };

  const tabs = [
    { name: 'All', path: '/', isActive: location.pathname === '/' },
    { name: 'My', path: '/my', isActive: location.pathname === '/my' },
    { name: '멤버', path: '/users', isActive: location.pathname === '/users' },
  ];

  const otherMenus = [
    // { name: '기록하기', path: '/record' },
    { name: 'AI 코칭', path: '/coach' },
    { name: '내 정보', path: '/profile' },
  ];

  // ✨ 메뉴바가 보여야 할 경로들 정의
  const showNavPaths = ['/', '/my', '/users'];

  return (
    <div className='min-h-screen bg-slate-50 text-slate-900 font-sans relative'>
      {/* 헤더 */}
      <header className='bg-white border-b border-slate-200 sticky top-0 z-50'>
        <div className='max-w-5xl mx-auto px-4 h-16 flex items-center justify-between'>
          <Link to='/' className='flex items-center gap-1 group select-none'>
            <div className='relative flex items-center justify-center w-8 h-8 bg-blue-600 rounded-lg transform -skew-x-12 shadow-md group-hover:bg-slate-900 transition-colors'>
              <Activity
                className='text-white transform skew-x-12'
                size={20}
                strokeWidth={3}
              />
              <div className='absolute -bottom-1 -right-1 bg-white rounded-full p-[2px] border border-slate-100'>
                <RefreshCw
                  size={10}
                  className='text-blue-600 group-hover:text-slate-900'
                />
              </div>
            </div>
            <div className='flex flex-col ml-1 leading-none'>
              <span className='text-xl font-black italic tracking-tighter text-slate-900 group-hover:text-blue-600 transition-colors'>
                FIT
                <span className='text-blue-600 group-hover:text-slate-900'>
                  SYNC
                </span>
              </span>
            </div>
          </Link>

          <div className='relative' ref={profileMenuRef}>
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className='w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200 hover:ring-2 hover:ring-blue-100 transition-all'
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt='Me'
                  className='w-full h-full object-cover'
                />
              ) : (
                <UserIcon className='text-slate-400' size={18} />
              )}
            </button>

            {showProfileMenu && (
              <div className='absolute right-0 top-full mt-2 w-48 bg-white border border-slate-200 shadow-xl rounded-xl overflow-hidden z-50 py-1'>
                <div className='px-4 py-3 border-b border-slate-50 bg-slate-50/50'>
                  <p className='font-bold text-sm truncate text-slate-800'>
                    {user?.displayName || '익명'}
                  </p>
                  <p className='text-[11px] text-slate-400 truncate'>
                    {user?.email}
                  </p>
                </div>
                {otherMenus.map((menu) => (
                  <Link
                    key={menu.path}
                    to={menu.path}
                    onClick={() => setShowProfileMenu(false)}
                    className='block px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-blue-600 font-medium transition-colors'
                  >
                    {menu.name}
                  </Link>
                ))}
                <div className='h-[1px] bg-slate-100 my-1'></div>
                <button
                  onClick={handleLogout}
                  className='w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2 font-medium'
                >
                  <LogOut size={14} /> 로그아웃
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ✨ 탭 메뉴바 (경로 조건 수정됨) ✨ */}
      {showNavPaths.includes(location.pathname) && (
        <nav className='bg-white border-b border-slate-200 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)]'>
          <div className='max-w-5xl mx-auto px-4 flex items-center h-12'>
            {tabs.map((tab) => (
              <Link
                key={tab.path}
                to={tab.path}
                className={`mr-6 h-full flex items-center font-bold text-sm transition-all relative ${
                  tab.isActive
                    ? 'text-slate-900 after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-slate-900'
                    : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                {tab.name}
              </Link>
            ))}
            {/* 정렬 Select 박스 공간 (UserList에서는 비어있음) */}
            <div id='sort-select-container' className='ml-auto'></div>
          </div>
        </nav>
      )}

      <main className='max-w-5xl mx-auto px-4 py-8 pb-20'>{children}</main>
    </div>
  );
};
