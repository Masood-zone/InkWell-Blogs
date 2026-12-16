import type { Pagination } from "./api";

export interface Author {
  id: string;
  name: string;
  image: string | null;
  handle?: string | null;
  bio?: string | null;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
  blogCount?: number;
}

export interface BlogCounts {
  likes: number;
  comments: number;
}

export interface Blog {
  id: number;
  title: string;
  shortDescription: string;
  content: string;
  published: boolean;
  coverImage: string | null;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  authorId: string;
  author: Author;
  tags: Tag[];
  _count: BlogCounts;
  likedByMe?: boolean;
}

export interface Comment {
  id: number;
  content: string;
  createdAt: string;
  blogId: number;
  authorId: string;
  author: Author;
}

export interface BlogListResult {
  blogs: Blog[];
  pagination: Pagination;
}

export interface LikeResult {
  liked: boolean;
  likes: number;
}

export interface BlogInput {
  title: string;
  shortDescription: string;
  content: string;
  coverImage?: string;
  published?: boolean;
  tags?: string[];
}