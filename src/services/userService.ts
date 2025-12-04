import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  collection,
  query,
  limit,
  getDocs,
  type Timestamp,
} from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { db } from '../lib/firebase';

export interface UserProfile {
  uid: string;
  email: string;
  nickname: string;
  photoURL: string;
  createdAt: Timestamp | null;
  lastNicknameUpdate: Timestamp | null;
  // ✨ 추가된 필드들
  diseases?: string[]; // 지병 목록
  flexibilities?: string[]; // 유연성 목록
  goal?: string; // 운동 목표
}

// 1. 유저 프로필 가져오기 (기존 동일)
export const getUserProfile = async (uid: string) => {
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  return snap.exists() ? (snap.data() as UserProfile) : null;
};

// 2. 신규 가입 (기존 동일)
export const createUserProfile = async (user: User, nickname: string) => {
  /* ... 기존 코드 유지 ... */
  const ref = doc(db, 'users', user.uid);
  await setDoc(ref, {
    uid: user.uid,
    email: user.email,
    nickname: nickname,
    photoURL: user.photoURL,
    createdAt: serverTimestamp(),
    lastNicknameUpdate: serverTimestamp(),
    // 초기값 설정
    diseases: [],
    flexibilities: [],
    goal: '3대 500 달성하기',
  });
  await updateProfile(user, { displayName: nickname });
};

// 3. 닉네임 변경 (3일 제한 체크)
export const updateNickname = async (user: User, newNickname: string) => {
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);

  if (!snap.exists())
    return { success: false, message: '유저 정보가 없습니다.' };

  const data = snap.data() as UserProfile;
  const lastUpdate = data.lastNicknameUpdate?.toDate() || new Date(0);
  const now = new Date();

  // 3일(72시간) 체크
  const diffTime = Math.abs(now.getTime() - lastUpdate.getTime());
  const diffDays = diffTime / (1000 * 60 * 60 * 24);

  if (diffDays < 3) {
    const remainHours = Math.ceil((3 - diffDays) * 24);
    return {
      success: false,
      message: `닉네임은 3일에 한 번만 바꿀 수 있습니다.\n(${remainHours}시간 남음)`,
    };
  }

  // 통과되면 업데이트
  await updateDoc(ref, {
    nickname: newNickname,
    lastNicknameUpdate: serverTimestamp(),
  });

  // Auth 프로필 동기화
  await updateProfile(user, { displayName: newNickname });

  return { success: true, message: '닉네임이 변경되었습니다!' };
};

// ✨ 4. 태그(지병/유연성) 추가하기
export const addProfileTag = async (
  uid: string,
  field: 'diseases' | 'flexibilities',
  tag: string
) => {
  try {
    const ref = doc(db, 'users', uid);
    await updateDoc(ref, {
      [field]: arrayUnion(tag), // 배열에 추가 (중복 방지됨)
    });
    return true;
  } catch (e) {
    console.error(e);
    return false;
  }
};

// ✨ 5. 태그 삭제하기
export const removeProfileTag = async (
  uid: string,
  field: 'diseases' | 'flexibilities',
  tag: string
) => {
  try {
    const ref = doc(db, 'users', uid);
    await updateDoc(ref, {
      [field]: arrayRemove(tag), // 배열에서 제거
    });
    return true;
  } catch (e) {
    console.error(e);
    return false;
  }
};

// ✨ 6. 운동 목표 수정하기
export const updateGoal = async (uid: string, goal: string) => {
  try {
    const ref = doc(db, 'users', uid);
    await updateDoc(ref, { goal });
    return true;
  } catch (e) {
    console.error(e);
    return false;
  }
};

export const getAllUsers = async () => {
  try {
    const q = query(collection(db, 'users'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((doc) => doc.data() as UserProfile);
  } catch (e) {
    console.error(e);
    return [];
  }
};

// ✨ 2. 내가 팔로우한 사람 ID 목록 가져오기
export const getFollowingIds = async (myUid: string) => {
  try {
    const ref = collection(db, `users/${myUid}/following`);
    const snap = await getDocs(ref);
    return snap.docs.map((doc) => doc.id); // ID만 배열로 반환 ['user1', 'user2'...]
  } catch (e) {
    console.error(e);
    return [];
  }
};
