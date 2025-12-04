import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
  limit,
  where,
  doc,
  updateDoc,
  deleteDoc,
  setDoc,
  getDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { WorkoutLog, ExerciseType } from '../types';

const COLLECTION_NAME = 'workouts';

// 1. [기존] 운동 기록 생성
export const addWorkoutLog = async (
  userId: string,
  userName: string,
  type: ExerciseType,
  content: string,
  condition: number,
  feedback: string
) => {
  try {
    await addDoc(collection(db, COLLECTION_NAME), {
      userId,
      user: userName,
      type,
      content,
      condition,
      feedback,
      likes: 0,
      createdAt: serverTimestamp(),
      date: new Date().toLocaleDateString(),
    });
    return true;
  } catch (error) {
    console.error('Error adding document: ', error);
    return false;
  }
};

// 2. [변경] 내 글 + 팔로우한 사람 글만 가져오기 (Feed)
export const getCustomFeed = async (myUserId: string) => {
  try {
    // 1. 내가 팔로우한 사람 목록 가져오기
    const followSnap = await getDocs(
      collection(db, `users/${myUserId}/following`)
    );
    const followingIds = followSnap.docs.map((doc) => doc.id);

    // 2. 검색 대상에 '나' 포함 (핵심)
    // 배열에 내 ID가 없으면 내 글이 안 보입니다.
    const targetIds = [myUserId, ...followingIds];

    // 3. Firestore 쿼리
    // 주의: 'in' 연산자는 최대 10개(또는 30개)까지만 지원하므로, 팔로우가 많으면 로직을 분리해야 합니다.
    // 현재는 최대 30명분만 가져오도록 슬라이싱합니다.
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', 'in', targetIds.slice(0, 30)),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as WorkoutLog[];
  } catch (error) {
    console.error('피드 로딩 실패:', error);
    return [];
  }
};

// 1. 소셜 피드 (나 + 팔로우한 사람)
export const getSocialFeed = async (
  myUserId: string,
  sortOrder: 'desc' | 'asc' = 'desc'
) => {
  try {
    const followSnap = await getDocs(
      collection(db, `users/${myUserId}/following`)
    );
    const followingIds = followSnap.docs.map((doc) => doc.id);
    const targetIds = [myUserId, ...followingIds]; // 나 + 팔로잉

    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', 'in', targetIds.slice(0, 30)),
      orderBy('createdAt', sortOrder),
      limit(20)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as WorkoutLog[];
  } catch (error) {
    console.error('소셜 피드 로딩 실패:', error);
    return [];
  }
};

// 2. [신규] 내 피드 (나만)
export const getMyFeed = async (
  myUserId: string,
  sortOrder: 'desc' | 'asc' = 'desc'
) => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', myUserId), // 오직 나만!
      orderBy('createdAt', sortOrder),
      limit(20)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as WorkoutLog[];
  } catch (error) {
    console.error('내 피드 로딩 실패:', error);
    return [];
  }
};

// 3. [신규] 글 수정하기 (Update)
export const updateWorkoutLog = async (
  logId: string,
  content: string,
  feedback: string
) => {
  try {
    const logRef = doc(db, COLLECTION_NAME, logId);
    await updateDoc(logRef, { content, feedback });
    return true;
  } catch (error) {
    console.error('수정 실패:', error);
    return false;
  }
};

// 4. [신규] 글 삭제하기 (Delete)
export const deleteWorkoutLog = async (logId: string) => {
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, logId));
    return true;
  } catch (error) {
    console.error('삭제 실패:', error);
    return false;
  }
};

// 5. [신규] 팔로우/언팔로우 토글 기능
export const toggleFollow = async (myId: string, targetId: string) => {
  const ref = doc(db, `users/${myId}/following/${targetId}`);
  const snap = await getDoc(ref);

  if (snap.exists()) {
    await deleteDoc(ref); // 이미 팔로우 중이면 취소
    return false; // 언팔로우됨
  } else {
    await setDoc(ref, { createdAt: serverTimestamp() }); // 없으면 팔로우
    return true; // 팔로우됨
  }
};

// 6. [신규] 내가 팔로우한 사람인지 확인
export const checkIsFollowing = async (myId: string, targetId: string) => {
  const snap = await getDoc(doc(db, `users/${myId}/following/${targetId}`));
  return snap.exists();
};

export const getAllFeeds = async (sortOrder: 'desc' | 'asc' = 'desc') => {
  try {
    // 조건(where) 없이 모든 글을 시간순 정렬
    const q = query(
      collection(db, COLLECTION_NAME),
      orderBy('createdAt', sortOrder),
      limit(20)
    );

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as WorkoutLog[];
  } catch (error) {
    console.error('전체 피드 로딩 실패:', error);
    return [];
  }
};

export const getMyRecentLogs = async (userId: string, count: number = 10) => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(count)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      // AI에게 보낼 텍스트 형태로 변환
      return `날짜: ${data.date}, 종목: ${data.type}, 내용: ${data.content}, 컨디션: ${data.condition}, 특이사항: ${data.feedback}`;
    });
  } catch (error) {
    console.error('최근 기록 로딩 실패:', error);
    return [];
  }
};
