import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { getAllUsers, getFollowingIds } from '../services/userService';
import type { UserProfile } from '../services/userService';
import { toggleFollow } from '../services/workoutService'; // 기존 팔로우 함수 재사용
import {
  User as UserIcon,
  UserPlus,
  UserCheck,
  Search,
  Loader2,
} from 'lucide-react';

export const UserList = ({ currentUser }: { currentUser: User }) => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 1. 모든 유저 가져오기
        const allUsers = await getAllUsers();
        // 2. 내가 팔로우한 목록 가져오기
        const myFollowing = await getFollowingIds(currentUser.uid);

        setUsers(allUsers);
        setFollowingIds(new Set(myFollowing)); // 빠른 조회를 위해 Set으로 변환
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [currentUser]);

  // 팔로우 토글 핸들러
  const handleToggleFollow = async (targetUid: string) => {
    // 낙관적 업데이트 (UI 먼저 변경)
    const isFollowing = followingIds.has(targetUid);
    const newSet = new Set(followingIds);
    if (isFollowing) newSet.delete(targetUid);
    else newSet.add(targetUid);
    setFollowingIds(newSet);

    // 서버 요청
    await toggleFollow(currentUser.uid, targetUid);
  };

  // 검색 필터링
  const filteredUsers = users.filter(
    (u) =>
      u.nickname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className='max-w-3xl mx-auto'>
      <div className='mb-8'>
        <h1 className='text-2xl font-extrabold text-slate-900 mb-2'>
          멤버 찾기 👥
        </h1>
        <p className='text-slate-500 text-sm mb-6'>
          함께 운동할 동료를 찾아보세요.
        </p>

        {/* 검색창 */}
        <div className='relative'>
          <input
            type='text'
            placeholder='닉네임 또는 이메일 검색'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className='w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100 transition-all bg-white'
          />
          <Search
            className='absolute left-3 top-1/2 -translate-y-1/2 text-slate-400'
            size={20}
          />
        </div>
      </div>

      {loading ? (
        <div className='flex justify-center py-20'>
          <Loader2 className='animate-spin text-slate-400' size={32} />
        </div>
      ) : (
        <div className='grid gap-4'>
          {filteredUsers.map((user) => {
            const isMe = user.uid === currentUser.uid;
            const isFollowing = followingIds.has(user.uid);

            return (
              <div
                key={user.uid}
                className='bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow'
              >
                <div className='flex items-center gap-4'>
                  {/* 프로필 이미지 */}
                  <div className='w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-100'>
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.nickname}
                        className='w-full h-full object-cover'
                      />
                    ) : (
                      <UserIcon className='text-slate-400' size={24} />
                    )}
                  </div>

                  {/* 정보 */}
                  <div>
                    <h3 className='font-bold text-slate-900 flex items-center gap-2'>
                      {user.nickname}
                      {isMe && (
                        <span className='text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-medium'>
                          나
                        </span>
                      )}
                    </h3>
                    <p className='text-xs text-slate-400'>{user.email}</p>
                    {/* 목표가 있다면 표시 */}
                    {user.goal && (
                      <p className='text-xs text-blue-600 mt-1 font-medium truncate max-w-[200px]'>
                        🎯 {user.goal}
                      </p>
                    )}
                  </div>
                </div>

                {/* 버튼 (나는 버튼 없음) */}
                {!isMe && (
                  <button
                    onClick={() => handleToggleFollow(user.uid)}
                    className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                      isFollowing
                        ? 'bg-slate-100 text-slate-500 hover:bg-red-50 hover:text-red-500'
                        : 'bg-slate-900 text-white hover:bg-slate-700'
                    }`}
                  >
                    {isFollowing ? (
                      <>
                        <UserCheck size={14} /> 팔로잉
                      </>
                    ) : (
                      <>
                        <UserPlus size={14} /> 팔로우
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}

          {filteredUsers.length === 0 && (
            <div className='text-center py-10 text-slate-400 text-sm'>
              검색 결과가 없습니다.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
