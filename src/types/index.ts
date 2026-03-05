export interface Novel {
  id: string;
  user_id: string;
  title: string;
  description: string;
  cover_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Chapter {
  id: string;
  novel_id: string;
  title: string;
  content: string;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface Character {
  id: string;
  novel_id: string;
  name: string;
  description: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Setting {
  id: string;
  novel_id: string;
  category: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}
