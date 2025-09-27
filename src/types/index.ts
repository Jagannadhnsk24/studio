

export type SignUpForm = {
  fullName: string;
  email: string;
  password: string;
};

export type SignInForm = {
  email: string;
  password: string;
};

export type GroupMember = {
  id: string;
  name: string;
  photoURL: string;
};

export type Group = {
  id:string;
  name: string;
  description: string;
  ownerId: string;
  members: GroupMember[];
  memberIds: string[];
  createdAt: Date;
};

export type GroupFormData = {
    name: string;
    description: string;
}

export type Meet = {
  id: string;
  title: string;
  agenda: string;
  date: Date;
  groupName: string;
  groupId: string;
  ownerId: string;
  members: GroupMember[];
  createdAt: Date;
  meetUrl?: string;
};

export type MeetFormData = {
  title: string;
  agenda: string;
  date: Date;
  groupId: string;
  meetUrl?: string;
};

export type Resource = {
  id: string;
  title: string;
  fileURL: string;
  fileType: string;
  groupId: string;
  groupName: string;
  uploaderId: string;
  uploaderName: string;
  createdAt: Date;
  status?: 'uploading' | 'success' | 'error';
};

export type ResourceFormData = {
  title: string;
  groupId: string;
  file: File;
};
