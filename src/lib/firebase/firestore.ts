

import { collection, addDoc, getDocs, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { db } from './firebase';
import type { Group, GroupFormData, Meet, MeetFormData } from '@/types';

export const addGroup = async (groupData: Omit<Group, 'id' | 'createdAt'>) => {
  try {
    const docRef = await addDoc(collection(db, 'groups'), {
      ...groupData,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (e) {
    console.error('Error adding document: ', e);
    throw e;
  }
};

export const getGroups = async (): Promise<Group[]> => {
  try {
    const q = query(collection(db, 'groups'), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    const groups: Group[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      groups.push({ 
        id: doc.id,
        name: data.name,
        description: data.description,
        ownerId: data.ownerId,
        members: data.members,
        createdAt: data.createdAt?.toDate(), // Convert Firestore Timestamp to Date
       } as Group);
    });
    return groups;
  } catch (e) {
    console.error('Error getting documents: ', e);
    return [];
  }
};

export const addMeet = async (meetData: Omit<Meet, 'id' | 'createdAt' | 'date'> & { date: Date }) => {
  try {
    const docRef = await addDoc(collection(db, 'meets'), {
      ...meetData,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (e) {
    console.error('Error adding document: ', e);
    throw e;
  }
};

export const getMeets = async (): Promise<Meet[]> => {
  try {
    const q = query(collection(db, 'meets'), orderBy('date', 'asc'));
    const querySnapshot = await getDocs(q);
    const meets: Meet[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      meets.push({ 
        id: doc.id,
        title: data.title,
        agenda: data.agenda,
        date: data.date?.toDate(),
        groupName: data.groupName,
        groupId: data.groupId,
        ownerId: data.ownerId,
        members: data.members,
        createdAt: data.createdAt?.toDate(),
       } as Meet);
    });
    return meets;
  } catch (e) {
    console.error('Error getting documents: ', e);
    return [];
  }
};
