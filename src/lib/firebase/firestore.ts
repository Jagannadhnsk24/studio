

import { collection, addDoc, getDocs, serverTimestamp, query, orderBy, where, documentId } from 'firebase/firestore';
import { db } from './firebase';
import type { Group, GroupFormData, Meet, MeetFormData, Resource, ResourceFormData } from '@/types';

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

export const addResource = async (resourceData: Omit<Resource, 'id' | 'createdAt'>) => {
    try {
        const docRef = await addDoc(collection(db, 'resources'), {
            ...resourceData,
            createdAt: serverTimestamp(),
        });
        return docRef.id;
    } catch (e) {
        console.error('Error adding document: ', e);
        throw e;
    }
};

export const getResourcesForUser = async (userId: string): Promise<Resource[]> => {
    try {
        // First, get all groups the user is a member of
        const groupsQuery = query(collection(db, 'groups'), where('members', 'array-contains', { id: userId, name: '', photoURL: '' }));
        const userGroupsQuery = query(collection(db, 'groups'), where('ownerId', '==', userId));
        
        const [memberGroupsSnapshot, ownerGroupsSnapshot] = await Promise.all([
          getDocs(groupsQuery),
          getDocs(userGroupsQuery),
        ]);

        const groupIds: string[] = [];
        memberGroupsSnapshot.forEach((doc) => {
          if(!groupIds.includes(doc.id)) groupIds.push(doc.id);
        });
        ownerGroupsSnapshot.forEach((doc) => {
            if(!groupIds.includes(doc.id)) groupIds.push(doc.id);
        });

        if (groupIds.length === 0) {
            return [];
        }

        // Then, get all resources for those groups
        const resourcesQuery = query(collection(db, 'resources'), where('groupId', 'in', groupIds), orderBy('createdAt', 'desc'));
        const resourcesSnapshot = await getDocs(resourcesQuery);

        const resources: Resource[] = [];
        resourcesSnapshot.forEach((doc) => {
            const data = doc.data();
            resources.push({
                id: doc.id,
                title: data.title,
                fileURL: data.fileURL,
                fileType: data.fileType,
                groupName: data.groupName,
                groupId: data.groupId,
                uploaderId: data.uploaderId,
                uploaderName: data.uploaderName,
                createdAt: data.createdAt?.toDate(),
            } as Resource);
        });

        return resources;
    } catch (e) {
        console.error('Error getting resources: ', e);
        return [];
    }
};

export const getGroupsForUser = async (userId: string): Promise<Group[]> => {
  try {
    const q = query(
      collection(db, 'groups'),
      where('members', 'array-contains', {
        id: userId,
        name: '',
        photoURL: '',
      })
    );

    const querySnapshot = await getDocs(q);
    const groups: Group[] = [];
    querySnapshot.forEach(doc => {
      const data = doc.data();
      groups.push({
        id: doc.id,
        name: data.name,
        description: data.description,
        ownerId: data.ownerId,
        members: data.members,
        createdAt: data.createdAt?.toDate(),
      } as Group);
    });
    return groups;
  } catch (e) {
    console.error('Error getting groups for user: ', e);
    return [];
  }
};
