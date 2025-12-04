// src/pages/SignupSetup.tsx
import { useState } from 'react';
import type { User } from 'firebase/auth';
import { createUserProfile } from '../services/userService';
import { Dumbbell, ArrowRight, Loader2 } from 'lucide-react';

export const SignupSetup = ({
  user,
  onComplete,
}: {
  user: User;
  onComplete: () => void;
}) => {
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) return alert('닉네임을 입력해주세요.');
    if (nickname.length < 2) return alert('두 글자 이상 입력해주세요.');

    setLoading(true);
    try {
      await createUserProfile(user, nickname);
      onComplete(); // 설정 완료 알림
    } catch (error) {
      console.error(error);
      alert('오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen bg-slate-50 flex items-center justify-center p-4'>
      <div className='bg-white p-8 rounded-3xl shadow-xl w-full max-w-md'>
        <div className='text-center mb-8'>
          <div className='bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4'>
            <Dumbbell className='text-blue-600' size={32} />
          </div>
          <h1 className='text-2xl font-extrabold text-slate-900'>
            환영합니다! 🎉
          </h1>
          <p className='text-slate-500 mt-2'>
            FIT-SYNC에서 사용할
            <br />
            멋진 닉네임을 정해주세요.
          </p>
        </div>

        <form onSubmit={handleSubmit} className='space-y-4'>
          <div>
            <label className='block text-sm font-bold text-slate-700 mb-1 ml-1'>
              닉네임
            </label>
            <input
              type='text'
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder='예: 3대500치는어피치'
              className='w-full p-4 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:outline-none font-bold text-lg bg-slate-50'
              maxLength={10}
            />
            <p className='text-xs text-slate-400 mt-2 ml-1'>
              * 나중에 3일마다 변경할 수 있습니다.
            </p>
          </div>

          <button
            type='submit'
            disabled={loading}
            className='w-full bg-slate-900 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors disabled:opacity-70'
          >
            {loading ? (
              <Loader2 className='animate-spin' />
            ) : (
              <>
                시작하기 <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
