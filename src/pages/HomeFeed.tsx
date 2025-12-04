import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { Link } from 'react-router-dom';
import { PlusCircle, Loader2, ChevronDown } from 'lucide-react';
import { WorkoutCard } from '../components/ui/WorkoutCard';
import { getAllFeeds, getMyFeed } from '../services/workoutService';
import type { WorkoutLog } from '../types';
import ReactDOM from 'react-dom'; // Portal 사용을 위해 필요

export const HomeFeed = ({
  user,
  mode = 'all',
}: {
  user: User;
  mode?: 'all' | 'personal';
}) => {
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [loading, setLoading] = useState(true);
  // ✨ 정렬 상태 추가 ('desc': 최신순, 'asc': 과거순)
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const fetchLogs = async () => {
    if (mode === 'personal' && !user) return;
    setLoading(true);
    try {
      // 서비스 함수에 정렬 순서 전달 (서비스 함수 수정 필요)
      const data =
        mode === 'personal'
          ? await getMyFeed(user.uid, sortOrder)
          : await getAllFeeds(sortOrder);
      setLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 정렬 순서가 바뀌면 데이터 다시 불러오기
  useEffect(() => {
    fetchLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, mode, sortOrder]);

  // ✨ Velog 스타일 정렬 Select 박스 ✨
  const SortSelect = () => (
    <div className='relative'>
      <select
        value={sortOrder}
        onChange={(e) => setSortOrder(e.target.value as 'desc' | 'asc')}
        className='appearance-none bg-transparent font-bold text-sm text-slate-500 hover:text-slate-900 pl-2 pr-6 py-1 cursor-pointer outline-none'
      >
        <option value='desc'>최신순</option>
        <option value='asc'>과거순</option>
      </select>
      <ChevronDown
        size={16}
        className='absolute right-0 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none'
      />
    </div>
  );

  return (
    <div>
      {/* ✨ React Portal을 이용해 Layout의 탭 메뉴바 우측에 Select 박스 삽입 ✨ */}
      {document.getElementById('sort-select-container') &&
        ReactDOM.createPortal(
          <SortSelect />,
          document.getElementById('sort-select-container')!
        )}

      {/* 상단 헤더 (타이틀 및 기록하기 버튼) */}
      <div className='flex justify-between items-end mb-6'>
        <div>
          <h1 className='text-2xl font-extrabold text-slate-900'>
            {mode === 'personal' ? '나의 피드 📝' : '모든 피드 🌏'}
          </h1>
        </div>
        <Link
          to='/record'
          className='bg-slate-900 text-white px-4 py-2 rounded-full shadow-md hover:bg-slate-800 transition-transform active:scale-95 flex items-center gap-2 font-bold text-sm'
        >
          <PlusCircle size={16} />
          <span>새 글 작성</span>
        </Link>
      </div>

      {/* 피드 컨텐츠 */}
      <div>
        {loading ? (
          <div className='h-64 flex flex-col items-center justify-center text-slate-400 gap-3'>
            <Loader2 className='animate-spin text-slate-600' size={32} />
          </div>
        ) : logs.length === 0 ? (
          /* 빈 화면 (기존과 동일) */
          <div className='h-64 flex flex-col items-center justify-center text-center border-2 border-dashed border-slate-200 rounded-2xl'>
            <p className='text-slate-500 font-bold mb-2'>
              아직 게시물이 없습니다.
            </p>
          </div>
        ) : (
          /* ✨ Velog 스타일 그리드 레이아웃 (반응형) ✨ */
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {logs.map((log) => (
              <WorkoutCard
                key={log.id}
                log={log}
                currentUser={user}
                onRefresh={fetchLogs}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
