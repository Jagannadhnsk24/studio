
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
  id: string;
  name: string;
  description: string;
  ownerId: string;
  members: GroupMember[];
  createdAt: Date;
};

export type GroupFormData = {
    name: string;
    description: string;
}
