import "server-only";

import { db } from "@/lib/db";

export type BlogPost = { id: string; slug: string; title: string; excerpt: string; content: string; cover_url: string | null; status: "draft" | "published"; author_id: string | null; published_at: string | null; created_at: string; updated_at: string };

export function blogSlug(title: string) { return title.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/æ/g, "ae").replace(/ø/g, "o").replace(/å/g, "a").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80); }
export async function listPublishedPosts() { return db()<BlogPost[]>`select * from vedoy_blog_posts where status = 'published' order by published_at desc nulls last, created_at desc`; }
export async function getPublishedPost(slug: string) { const rows = await db()<BlogPost[]>`select * from vedoy_blog_posts where slug = ${slug} and status = 'published' limit 1`; return rows[0] || null; }
export async function listAllPosts() { return db()<BlogPost[]>`select * from vedoy_blog_posts order by updated_at desc`; }
export async function createPost(input: Omit<BlogPost, "id" | "created_at" | "updated_at" | "published_at">) { const rows = await db()<BlogPost[]>`insert into vedoy_blog_posts (slug,title,excerpt,content,cover_url,status,author_id,published_at) values (${input.slug},${input.title},${input.excerpt},${input.content},${input.cover_url},${input.status},${input.author_id},${input.status === "published" ? new Date().toISOString() : null}) returning *`; return rows[0]; }
export async function updatePost(id: string, input: Pick<BlogPost,"slug"|"title"|"excerpt"|"content"|"cover_url"|"status">) { const rows = await db()<BlogPost[]>`update vedoy_blog_posts set slug=${input.slug},title=${input.title},excerpt=${input.excerpt},content=${input.content},cover_url=${input.cover_url},status=${input.status},published_at=case when ${input.status}='published' then coalesce(published_at,now()) else null end,updated_at=now() where id=${id} returning *`; return rows[0] || null; }
export async function deletePost(id: string) { await db()`delete from vedoy_blog_posts where id=${id}`; }
