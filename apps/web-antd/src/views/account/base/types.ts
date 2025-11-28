interface ActivationPlane {
  id: number;
  name: string;
  valid_time: number;
  max_account: number;
  next_id: number;
  created_at: string;
  updated_at: string;
}

interface SubAccount {
  id: number;
  account: string;
  status: number;
  create_user: number;
  platform: number;
  expire_time: number;
  last_ip: string;
  parent_id: number;
  inviter_id: number;
  is_partner: number;
  created_at: string;
  updated_at: string;
}
export type { ActivationPlane, SubAccount };
