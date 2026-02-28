import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface Plan {
  id: string;
  name: string;
  ram: string;
  cpu: string;
  disk: string;
  price_monthly: number;
  price_yearly: number;
  image_url: string;
  logo_url: string;
  specs: string[];
  billing_url: string;
}

export interface UserProfile {
  id: string;
  email: string;
  role: 'user' | 'admin';
  status: 'active' | 'suspended';
  created_at: string;
}

export interface BillingRecord {
  id: string;
  user_id: string;
  plan_id: string;
  status: 'pending' | 'purchased' | 'cancelled';
  amount: number;
  created_at: string;
}

export interface SocialLinks {
  discord: string;
  instagram: string;
  twitter: string;
  youtube: string;
  email: string;
}
