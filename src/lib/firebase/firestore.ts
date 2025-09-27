
import { collection, addDoc, getDocs, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { db } from './firebase';
import type { Group, GroupFormData } from '@/types';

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
