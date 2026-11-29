
import { apiClient } from './apiClient';
import {
  ApiResponse,
  Post,
  PostPayload,
  PostListParams,
  PostListResponse,
  PostReactionResponse,
} from '@/types';

export const postService = {
  async list(params?: PostListParams): Promise<PostListResponse> {
    const res = await apiClient.get<ApiResponse<PostListResponse>>(
      '/posts',
      { params }
    );
    return res.data.data;
  },

  async getById(id: string): Promise<Post> {
    const res = await apiClient.get<ApiResponse<{ post: Post }>>(
      `/posts/${id}`
    );
    return res.data.data.post;
  },

  async create(payload: PostPayload): Promise<Post> {
    const res = await apiClient.post<ApiResponse<{ post: Post }>>(
      '/posts',
      payload
    );
    return res.data.data.post;
  },

  async update(
    id: string,
    payload: Partial<PostPayload>
  ): Promise<Post> {
    const res = await apiClient.patch<ApiResponse<{ post: Post }>>(
      `/posts/${id}`,
      payload
    );
    return res.data.data.post;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/posts/${id}`);
  },

  async like(id: string): Promise<PostReactionResponse> {
    const res = await apiClient.post<
      ApiResponse<{ post: PostReactionResponse }>
    >(`/posts/${id}/like`);

    return res.data.data.post;
  },

  async unlike(id: string): Promise<PostReactionResponse> {
    const res = await apiClient.delete<
      ApiResponse<{ post: PostReactionResponse }>
    >(`/posts/${id}/like`);

    return res.data.data.post;
  },
};
