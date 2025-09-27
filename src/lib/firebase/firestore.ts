
import { collection, addDoc, getDocs, serverTimestamp, query, orderBy, where, documentId, doc, getDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';
import type { Group, GroupFormData, Meet, MeetFormData, Resource, ResourceFormData } from '@/types';

export const addGroup = async (groupData: Omit<Group, 'id' | 'createdAt'>) => {
  try {
    const docRef = await addDoc(collection(db, 'groups'), {
      ...groupData,
      createdAt: serverTimestamp(),
    });
    const docSnap = await getDoc(docRef);
    const data = docSnap.data();
    return {
        id: docSnap.id,
        ...data,
        createdAt: data?.createdAt?.toDate(),
    } as Group;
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
        memberIds: data.memberIds,
        createdAt: data.createdAt?.toDate(), // Convert Firestore Timestamp to Date
       } as Group);
    });
    return groups;
  } catch (e) {
    console.error('Error getting documents: ', e);
    return [];
  }
};

export const getGroupById = async (groupId: string): Promise<Group | null> => {
    try {
        const docRef = doc(db, 'groups', groupId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            return {
                id: docSnap.id,
                ...data,
                createdAt: data.createdAt?.toDate(),
            } as Group;
        } else {
            console.log("No such document!");
            return null;
        }
    } catch (e) {
        console.error('Error getting document:', e);
        return null;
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

export const getMeetById = async (meetId: string): Promise<Meet | null> => {
    try {
        const docRef = doc(db, 'meets', meetId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            return {
                id: docSnap.id,
                ...data,
                createdAt: data.createdAt?.toDate(),
                date: data.date?.toDate(),
            } as Meet;
        } else {
            console.log("No such meet document!");
            return null;
        }
    } catch (e) {
        console.error('Error getting meet document:', e);
        return null;
    }
};

export const deleteMeet = async (meetId: string): Promise<void> => {
    try {
        const docRef = doc(db, 'meets', meetId);
        await deleteDoc(docRef);
    } catch (e) {
        console.error('Error deleting meet document:', e);
        throw e;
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

export const getGroupsForUser = async (userId: string): Promise<Group[]> => {
  if (!userId) return [];
  try {
    const groupsQuery = query(collection(db, 'groups'), where('memberIds', 'array-contains', userId));
    
    const querySnapshot = await getDocs(groupsQuery);
    const groups: Group[] = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate(),
      } as Group;
    });
    return groups;
  } catch (e) {
    console.error('Error getting groups for user: ', e);
    return [];
  }
};

export const getResourcesForUser = async (userId: string): Promise<Resource[]> => {
    try {
        const userGroups = await getGroupsForUser(userId);
        const groupIds = userGroups.map(g => g.id);

        if (groupIds.length === 0) {
            return [];
        }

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

export const getResourcesForGroup = async (groupId: string): Promise<Resource[]> => {
    if (!groupId) return [];
    try {
        const q = query(collection(db, 'resources'), where('groupId', '==', groupId), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const resources: Resource[] = [];
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            resources.push({
                id: doc.id,
                title: data.title,
                fileURL: data.fileURL,
                fileType: data.fileType,
                groupId: data.groupId,
                groupName: data.groupName,
                uploaderId: data.uploaderId,
                uploaderName: data.uploaderName,
                createdAt: data.createdAt?.toDate(),
            } as Resource);
        });
        return resources;
    } catch (e) {
        console.error('Error getting resources for group: ', e);
        return [];
    }
};

    
