import { useState, useEffect } from 'react';
import type { User } from 'firebase/auth';
import { PlusCircle, Lock, LogOut, Edit3, Save, X, Check } from 'lucide-react';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import {
  updateNickname,
  getUserProfile,
  addProfileTag,
  removeProfileTag,
  updateGoal,
} from '../services/userService';
import type { UserProfile } from '../services/userService';

export const MyProfile = ({ user }: { user: User }) => {
  const navigate = useNavigate();

  // 1. 데이터 상태
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // 닉네임 변경 상태
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState(user.displayName || '');

  // 목표 변경 상태
  const [goalInput, setGoalInput] = useState('');
  const [isEditingGoal, setIsEditingGoal] = useState(false);

  // ✨ 태그 입력 상태 (새로 추가됨)
  // activeField: 현재 어느 섹션(지병 or 유연성)에 입력을 열었는지 추적
  const [activeField, setActiveField] = useState<
    'diseases' | 'flexibilities' | null
  >(null);
  const [tagInput, setTagInput] = useState('');

  const fetchProfile = async () => {
    if (!user) return;
    const data = await getUserProfile(user.uid);
    if (data) {
      setProfile(data);
      setGoalInput(data.goal || '');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleLogout = async () => {
    if (window.confirm('정말 로그아웃 하시겠습니까?')) {
      await signOut(auth);
      navigate('/');
    }
  };

  const handleUpdateName = async () => {
    if (!newName.trim()) return;
    const result = await updateNickname(user, newName);
    if (result && result.success) {
      alert(result.message);
      setIsEditingName(false);
      window.location.reload();
    } else {
      alert(result?.message || '변경 실패');
    }
  };

  const handleSaveGoal = async () => {
    const success = await updateGoal(user.uid, goalInput);
    if (success) {
      setIsEditingGoal(false);
      setProfile((prev) => (prev ? { ...prev, goal: goalInput } : null));
    } else {
      alert('목표 저장 실패');
    }
  };

  // ✨ 태그 입력 모드 켜기
  const startAdding = (field: 'diseases' | 'flexibilities') => {
    setActiveField(field);
    setTagInput(''); // 입력창 초기화
  };

  // ✨ 태그 저장 실행 (Enter 키 또는 확인 버튼)
  const confirmAddTag = async () => {
    if (!activeField || !tagInput.trim()) {
      setActiveField(null); // 내용 없으면 그냥 닫기
      return;
    }

    const field = activeField;
    const tag = tagInput.trim();

    // 낙관적 업데이트
    const prevProfile = profile;
    setProfile((prev) =>
      prev ? { ...prev, [field]: [...(prev[field] || []), tag] } : null
    );

    // 입력창 닫기 및 초기화
    setActiveField(null);
    setTagInput('');

    // 서버 저장
    const success = await addProfileTag(user.uid, field, tag);
    if (!success) {
      alert('저장 실패!');
      setProfile(prevProfile); // 롤백
    }
  };

  const handleRemoveTag = async (
    field: 'diseases' | 'flexibilities',
    tag: string
  ) => {
    if (!window.confirm(`'${tag}' 항목을 삭제하시겠습니까?`)) return;
    const prevProfile = profile;
    setProfile((prev) =>
      prev ? { ...prev, [field]: prev[field]?.filter((t) => t !== tag) } : null
    );
    const success = await removeProfileTag(user.uid, field, tag);
    if (!success) {
      alert('삭제 실패!');
      setProfile(prevProfile);
    }
  };

  if (loading) return <div className='p-10 text-center'>로딩 중...</div>;

  return (
    <div className='p-5 max-w-2xl mx-auto pb-24'>
      {/* 상단 프로필 헤더 */}
      <div className='flex items-center justify-between mb-8'>
        <div>
          <div className='flex items-center gap-2 mb-1'>
            {isEditingName ? (
              <div className='flex items-center gap-2'>
                <input
                  type='text'
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className='border-b-2 border-slate-900 font-bold text-xl outline-none w-32 bg-transparent'
                  autoFocus
                />
                <button
                  onClick={handleUpdateName}
                  className='bg-slate-900 text-white p-1.5 rounded-lg hover:bg-slate-700'
                >
                  <Save size={16} />
                </button>
                <button
                  onClick={() => setIsEditingName(false)}
                  className='bg-slate-200 text-slate-600 p-1.5 rounded-lg hover:bg-slate-300'
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <>
                <h2 className='text-2xl font-bold text-slate-900'>
                  {user.displayName || '회원'}님
                </h2>
                <button
                  onClick={() => {
                    setIsEditingName(true);
                    setNewName(user.displayName || '');
                  }}
                  className='text-slate-400 hover:text-blue-600 p-1'
                >
                  <Edit3 size={18} />
                </button>
              </>
            )}
          </div>
          <p className='text-xs text-slate-500'>{user.email}</p>
        </div>
        <div className='w-14 h-14 rounded-full bg-slate-200 overflow-hidden border border-slate-300 shadow-sm'>
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt='Profile'
              className='w-full h-full object-cover'
            />
          ) : (
            <div className='w-full h-full flex items-center justify-center text-xl font-bold text-slate-500'>
              나
            </div>
          )}
        </div>
      </div>

      {/* 1. 지병 섹션 */}
      <div className='mb-6'>
        <div className='flex items-center gap-2 mb-3'>
          <h3 className='font-bold text-slate-800'>
            ⚠️ 주의가 필요한 지병/부상
          </h3>
        </div>
        <div className='bg-white p-5 rounded-2xl shadow-sm border border-slate-200 space-y-4'>
          <div>
            <label className='text-xs font-bold text-slate-500 block mb-2'>
              보유 질환 및 수술 이력
            </label>
            <div className='flex flex-wrap gap-2 items-center'>
              {profile?.diseases?.map((tag, idx) => (
                <span
                  key={idx}
                  className='bg-red-50 text-red-600 px-3 py-1.5 rounded-full text-sm font-bold border border-red-100 flex items-center gap-2 animate-fadeIn'
                >
                  {tag}
                  <button
                    onClick={() => handleRemoveTag('diseases', tag)}
                    className='hover:text-red-800'
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}

              {/* ✨ 입력 모드 전환 로직 ✨ */}
              {activeField === 'diseases' ? (
                <div className='flex items-center gap-1 animate-fadeIn'>
                  <input
                    type='text'
                    autoFocus
                    placeholder='입력 후 엔터'
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && confirmAddTag()}
                    className='bg-slate-50 border border-slate-300 rounded-full px-3 py-1.5 text-sm outline-none w-40 focus:border-red-400 focus:ring-2 focus:ring-red-100 transition-all'
                  />
                  <button
                    onClick={confirmAddTag}
                    className='bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600 shadow-sm'
                  >
                    <Check size={14} />
                  </button>
                  <button
                    onClick={() => setActiveField(null)}
                    className='bg-slate-200 text-slate-500 p-1.5 rounded-full hover:bg-slate-300'
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => startAdding('diseases')}
                  className='bg-slate-50 text-slate-400 px-3 py-1.5 rounded-full text-sm font-bold border border-slate-200 border-dashed flex items-center gap-1 hover:bg-slate-100 hover:text-slate-600 transition-colors'
                >
                  <PlusCircle size={14} /> 추가
                </button>
              )}
            </div>
          </div>
          <div className='text-[10px] text-slate-400 flex items-center gap-1'>
            <Lock size={10} /> 이 정보는 AI 코칭 시 안전 가이드로 활용됩니다.
          </div>
        </div>
      </div>

      {/* 2. 유연성 섹션 */}
      <div className='mb-6'>
        <div className='flex items-center gap-2 mb-3'>
          <h3 className='font-bold text-slate-800'>🧘 유연성 및 가동범위</h3>
        </div>
        <div className='bg-white p-5 rounded-2xl shadow-sm border border-slate-200 space-y-4'>
          <div>
            <label className='text-xs font-bold text-slate-500 block mb-2'>
              신체적 특징
            </label>
            <div className='flex flex-wrap gap-2 items-center'>
              {profile?.flexibilities?.map((tag, idx) => (
                <span
                  key={idx}
                  className='bg-blue-50 text-blue-600 px-3 py-1.5 rounded-full text-sm font-bold border border-blue-100 flex items-center gap-2 animate-fadeIn'
                >
                  {tag}
                  <button
                    onClick={() => handleRemoveTag('flexibilities', tag)}
                    className='hover:text-blue-800'
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}

              {/* ✨ 유연성 입력 모드 ✨ */}
              {activeField === 'flexibilities' ? (
                <div className='flex items-center gap-1 animate-fadeIn'>
                  <input
                    type='text'
                    autoFocus
                    placeholder='입력 후 엔터'
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && confirmAddTag()}
                    className='bg-slate-50 border border-slate-300 rounded-full px-3 py-1.5 text-sm outline-none w-40 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all'
                  />
                  <button
                    onClick={confirmAddTag}
                    className='bg-blue-500 text-white p-1.5 rounded-full hover:bg-blue-600 shadow-sm'
                  >
                    <Check size={14} />
                  </button>
                  <button
                    onClick={() => setActiveField(null)}
                    className='bg-slate-200 text-slate-500 p-1.5 rounded-full hover:bg-slate-300'
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => startAdding('flexibilities')}
                  className='bg-slate-50 text-slate-400 px-3 py-1.5 rounded-full text-sm font-bold border border-slate-200 border-dashed flex items-center gap-1 hover:bg-slate-100 hover:text-slate-600 transition-colors'
                >
                  <PlusCircle size={14} /> 추가
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. 운동 목표 */}
      <div className='mb-8'>
        <div className='flex items-center gap-2 mb-3'>
          <h3 className='font-bold text-slate-800'>🎯 현재 운동 목표</h3>
        </div>
        <div className='bg-white p-4 rounded-2xl shadow-sm border border-slate-200 relative group'>
          {isEditingGoal ? (
            <div className='flex gap-2'>
              <input
                type='text'
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveGoal()} // 엔터 키 지원
                className='w-full font-bold text-slate-700 outline-none border-b-2 border-slate-900 pb-1'
                autoFocus
              />
              <button
                onClick={handleSaveGoal}
                className='text-slate-900 bg-slate-100 p-2 rounded-lg hover:bg-slate-200'
              >
                <Save size={18} />
              </button>
            </div>
          ) : (
            <div
              className='flex justify-between items-center cursor-pointer py-1'
              onClick={() => setIsEditingGoal(true)}
            >
              <span className='font-bold text-slate-700 w-full'>
                {profile?.goal || '목표를 설정해주세요'}
              </span>
              <Edit3
                size={16}
                className='text-slate-300 group-hover:text-slate-500'
              />
            </div>
          )}
        </div>
      </div>

      {/* 계정 관리 */}
      <div className='border-t border-slate-200 pt-6 mt-6'>
        <h3 className='text-sm font-bold text-slate-400 mb-4 ml-1'>
          계정 관리
        </h3>
        <button
          onClick={handleLogout}
          className='w-full bg-slate-100 text-slate-600 font-bold py-3.5 rounded-xl hover:bg-red-50 hover:text-red-600 transition-colors flex items-center justify-center gap-2'
        >
          <LogOut size={18} /> 로그아웃
        </button>
      </div>
    </div>
  );
};
