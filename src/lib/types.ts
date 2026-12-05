export type AppRole = "ADMIN" | "STAFF" | "USER";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  notifyOnDay: boolean;
  countFrom: string | null;
  role: AppRole;
  permissions: string[];
};

export type FormState = { error: string };
