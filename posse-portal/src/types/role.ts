export type Role = {
  id: number;
  key: string;
  name: string;
};

export type UserRole = {
  userId: string;
  roleId: number;
};
