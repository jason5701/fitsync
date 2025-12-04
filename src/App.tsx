// src/App.tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { auth } from './lib/firebase';
import { getUserProfile } from './services/userService'; // 추가
import { Layout } from './components/Layout';
import { HomeFeed } from './pages/HomeFeed';
import { RecordLog } from './pages/RecordLog';
import { AICoach } from './pages/AICoach';
import { MyProfile } from './pages/MyProfile';
import { Login } from './pages/Login';
import { SignupSetup } from './pages/SignupSetup'; // 추가
import { Loader2 } from 'lucide-react';
import { UserList } from './pages/UserList';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [init, setInit] = useState(false);
  const [hasProfile, setHasProfile] = useState(false); // 프로필 존재 여부

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // 로그인했다면 DB에 프로필이 있는지 확인
        const profile = await getUserProfile(currentUser.uid);
        setHasProfile(!!profile);
      }
      setInit(true);
    });
    return () => unsubscribe();
  }, []);

  if (!init)
    return (
      <div className='h-screen flex items-center justify-center'>
        <Loader2 className='animate-spin text-blue-600' size={40} />
      </div>
    );

  return (
    <BrowserRouter>
      {!user ? (
        <Routes>
          <Route path='*' element={<Login />} />
        </Routes>
      ) : !hasProfile ? (
        // ✨ 로그인했는데 프로필이 없으면 설정 화면으로 ✨
        <SignupSetup user={user} onComplete={() => setHasProfile(true)} />
      ) : (
        <Layout user={user}>
          <Routes>
            <Route path='/' element={<HomeFeed user={user} mode='all' />} />
            <Route
              path='/my'
              element={<HomeFeed user={user} mode='personal' />}
            />
            <Route path='/users' element={<UserList currentUser={user} />} />
            <Route path='/record' element={<RecordLog user={user} />} />
            <Route path='/coach' element={<AICoach />} />
            <Route path='/profile' element={<MyProfile user={user} />} />
          </Routes>
        </Layout>
      )}
    </BrowserRouter>
  );
}

export default App;
