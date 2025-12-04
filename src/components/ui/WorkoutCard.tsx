import { useState, useEffect, useRef } from 'react';
import type { User } from 'firebase/auth';
import type { WorkoutLog } from '../../types';
import { Copy, Activity, HeartPulse, MessageSquare, MoreVertical, Edit2, Trash2, X, Save, Sparkles, Loader2 } from 'lucide-react';
import { updateWorkoutLog, deleteWorkoutLog, toggleFollow, checkIsFollowing } from '../../services/workoutService';
import { getAICoaching } from '../../services/aiCoach';
import { Button } from './Button';

const getConditionBadge = (score: number) => {
  if (score >= 9) return { emoji: '🔥', label: '컨디션 폭발' };
  if (score >= 7) return { emoji: '💪', label: '아주 좋음' };
  if (score >= 4) return { emoji: '😐', label: '보통' };
  return { emoji: '🚑', label: '컨디션 난조' };
};

export const WorkoutCard = ({ log, currentUser, onRefresh }: { log: WorkoutLog, currentUser: User, onRefresh: () => void }) => {
  const badge = getConditionBadge(log.condition);
  const isOwner = currentUser.uid === log.userId;

  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(log.content);
  const [isFollowing, setIsFollowing] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  
  // 메뉴 감지용 Ref
  const menuRef = useRef<HTMLDivElement>(null);

  // 외부 클릭 감지 로직
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (showMenu && menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showMenu]);

  // 팔로우 상태 확인
  useEffect(() => {
    if (!isOwner) {
      checkIsFollowing(currentUser.uid, log.userId).then(setIsFollowing);
    }
  }, [currentUser.uid, log.userId, isOwner]);

  // 1. [단순 저장]
  const handleSimpleSave = async () => {
    const success = await updateWorkoutLog(log.id, editContent, log.feedback);
    if (success) { setIsEditing(false); onRefresh(); } 
    else { alert("수정 실패!"); }
  };

  // 2. [AI 재코칭 저장]
  const handleAiSave = async () => {
    setAiLoading(true);
    try {
      // 기존 피드백에서 사용자 메모만 분리 (AI 태그 기준)
      const userNote = log.feedback ? log.feedback.split('\n\n[🤖 AI Coach]:')[0] : '';
      
      const newAdvice = await getAICoaching(`이름: ${log.user}`, editContent);
      
      const finalFeedback = userNote 
        ? `${userNote}\n\n[🤖 코치]: ${newAdvice}`
        : `[🤖 코치]: ${newAdvice}`;

      const success = await updateWorkoutLog(log.id, editContent, finalFeedback);
      if (success) {
        setIsEditing(false);
        onRefresh();
        alert("내용 수정 및 AI 코칭이 완료되었습니다!");
      } else { alert("저장 실패!"); }
    } catch (e) {
      console.error(e);
      alert("오류 발생");
    } finally { setAiLoading(false); }
  };

  // 삭제
  const handleDelete = async () => {
    if (window.confirm("정말 이 기록을 삭제하시겠습니까?")) {
      const success = await deleteWorkoutLog(log.id);
      if (success) onRefresh();
    }
  };

  // 팔로우
  const handleFollow = async () => {
    const newState = await toggleFollow(currentUser.uid, log.userId);
    setIsFollowing(newState);
  };

  const tooltipStyle = "bg-slate-800/90 backdrop-blur-sm text-white text-[11px] font-medium rounded-md px-2 py-1.5 shadow-xl relative";
  const tooltipArrowStyle = "absolute top-full w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[4px] border-t-slate-800/90";

  return (
    <div className="bg-white rounded-2xl shadow-[0_4px_16px_rgba(0,0,0,0.04)] border border-slate-100 overflow-hidden hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-all duration-300 flex flex-col h-full relative">
      
      {/* 1. 상단 헤더 */}
      <div className="p-5 pb-0 flex justify-between items-start mb-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm flex-shrink-0 ${log.type === 'SWIM' ? 'bg-cyan-500' : 'bg-slate-800'}`}>
            {log.user[0]}
          </div>
          
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5 h-5">
              <h3 className="font-bold text-slate-900 text-sm leading-none break-all">{log.user}</h3>
              
              {!isOwner && (
                <Button 
                  variant={isFollowing ? 'outline' : 'soft'} 
                  size="xs" 
                  onClick={handleFollow}
                  className={`ml-1 h-5 ${isFollowing ? 'bg-slate-50 text-slate-500 border-slate-200' : ''}`}
                >
                  {isFollowing ? '팔로잉' : '+팔로우'}
                </Button>
              )}

              <div className="relative group cursor-help shrink-0 z-10 ml-1">
                <span className="text-base filter drop-shadow-sm block">{badge.emoji}</span>
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50 w-max pointer-events-none">
                  <div className={tooltipStyle}>
                    {badge.label} ({log.condition}점)
                    <div className={`${tooltipArrowStyle} left-1/2 -translate-x-1/2`}></div>
                  </div>
                </div>
              </div>
            </div>
            <span className="text-[11px] text-slate-400 mt-1 leading-none">
              {log.date} • {log.type === 'WEIGHT' ? '웨이트' : log.type === 'SWIM' ? '수영' : '유산소'} 
            </span>
          </div>
        </div>

        {/* 우측 상단 버튼 */}
        <div className="flex items-center gap-1">
          {isOwner ? (
            <div className="relative" ref={menuRef}>
              <Button variant="ghost" size="icon" onClick={() => setShowMenu(!showMenu)} className="rounded-full w-8 h-8">
                <MoreVertical size={16} />
              </Button>
              {showMenu && (
                <div className="absolute right-0 top-full mt-1 w-28 bg-white border border-slate-200 shadow-xl rounded-xl overflow-hidden z-50 py-1">
                  <button onClick={() => { setIsEditing(true); setShowMenu(false); }} className="w-full text-left px-4 py-2 text-xs hover:bg-slate-50 flex items-center gap-2 text-slate-700">
                    <Edit2 size={14} /> 수정하기
                  </button>
                  <button onClick={handleDelete} className="w-full text-left px-4 py-2 text-xs hover:bg-red-50 text-red-600 flex items-center gap-2">
                    <Trash2 size={14} /> 삭제하기
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="relative group self-center">
              <Button variant="ghost" size="icon" className="text-slate-400 hover:text-blue-600 rounded-full w-8 h-8">
                <Copy size={18} />
              </Button>
              <div className="absolute bottom-full right-0 mb-1 hidden group-hover:block z-50 w-max pointer-events-none">
                <div className={tooltipStyle}>
                  루틴 가져오기
                  <div className={`${tooltipArrowStyle} right-2`}></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. 컨텐츠 영역 */}
      <div className="px-5 pb-5 flex-1 flex flex-col">
        {isEditing ? (
          <div className="mb-3">
            <textarea 
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full p-3 rounded-xl border-2 border-indigo-100 focus:border-indigo-500 focus:outline-none text-sm font-mono bg-indigo-50/30 resize-none"
              rows={6}
            />
            <div className="flex flex-col sm:flex-row justify-end gap-2 mt-3">
              <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}>
                <X size={14} /> 취소
              </Button>
              <Button variant="outline" size="sm" onClick={handleSimpleSave} disabled={aiLoading}>
                <Save size={14} /> 저장
              </Button>
              <Button variant="primary" size="sm" onClick={handleAiSave} disabled={aiLoading}>
                {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} className="text-yellow-300" />}
                {aiLoading ? '분석 중...' : '재코칭'}
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-sm text-slate-700 whitespace-pre-line mb-4 font-mono leading-relaxed flex-1">
            {log.content}
          </div>
        )}

        {/* 3. 특이사항 & AI 피드백 (전체 표시) */}
        {log.feedback && (
          <div className="bg-orange-50/50 p-4 rounded-xl text-xs text-slate-700 border border-orange-100/50 relative mt-auto">
            <div className="flex items-start gap-2 mb-2">
               <Activity size={14} className="mt-0.5 flex-shrink-0 text-orange-600" />
               <span className="font-bold text-orange-800">AI Coach Says:</span>
            </div>
            {/* [🤖 AI Coach]: 태그 제거 및 전체 내용 표시 */}
            <div className="pl-6 leading-relaxed whitespace-pre-line text-slate-600">
              {log.feedback.replace(/\[🤖 코치\]:/g, '').trim()}
            </div>
          </div>
        )}
      </div>

      {/* 4. 하단 버튼 */}
      <div className="px-5 py-3 border-t border-slate-50 bg-slate-50/30 flex items-center justify-between text-xs text-slate-500 mt-auto">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="xs" className="text-slate-400 hover:text-red-500 p-0 h-auto font-medium gap-1.5 hover:bg-transparent">
            <HeartPulse size={16} /> 응원 {log.likes}
          </Button>
          <Button variant="ghost" size="xs" className="text-slate-400 hover:text-blue-600 p-0 h-auto font-medium gap-1.5 hover:bg-transparent">
            <MessageSquare size={16} /> 훈수두기
          </Button>
        </div>
      </div>
    </div>
  );
};