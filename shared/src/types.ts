export interface Item {
  _id: string;
  name: string;
  description?: string;
  explanation?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateItemInput {
  name: string;
  description?: string;
}

export interface ApiError {
  message: string;
}
