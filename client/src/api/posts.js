import api from './axiosInstance';
import { ENDPOINTS } from './endpoints';

export const getFeed = async (params = {}) => {
  const { data } = await api.get(ENDPOINTS.POSTS.FEED, { params });
  return data.data;
};

export const getUserPosts = async (userId) => {
  const { data } = await api.get(ENDPOINTS.POSTS.BY_USER(userId));
  return data.data.posts;
};

export const getPostById = async (id) => {
  const { data } = await api.get(ENDPOINTS.POSTS.BY_ID(id));
  return data.data.post;
};

export const createPost = async ({ content = '', image } = {}) => {
  if (image) {
    const formData = new FormData();
    if (content) formData.append('content', content);
    formData.append('image', image);
    const { data } = await api.post(ENDPOINTS.POSTS.BASE, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.post;
  }

  const { data } = await api.post(ENDPOINTS.POSTS.BASE, { content });
  return data.data.post;
};

export const updatePost = async (id, content) => {
  const { data } = await api.patch(ENDPOINTS.POSTS.BY_ID(id), { content });
  return data.data.post;
};

export const deletePost = async (id) => {
  const { data } = await api.delete(ENDPOINTS.POSTS.BY_ID(id));
  return data.data;
};

export const toggleLike = async (id) => {
  const { data } = await api.patch(ENDPOINTS.POSTS.LIKE(id));
  return data.data;
};

export const getComments = async (id) => {
  const { data } = await api.get(ENDPOINTS.POSTS.COMMENTS(id));
  return data.data.comments;
};

export const addComment = async (id, content) => {
  const { data } = await api.post(ENDPOINTS.POSTS.COMMENTS(id), { content });
  return data.data.comment;
};

export const deleteComment = async (id, commentId) => {
  const { data } = await api.delete(ENDPOINTS.POSTS.COMMENT(id, commentId));
  return data.data;
};
