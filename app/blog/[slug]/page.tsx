import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { SiteChrome } from "@/components/SiteChrome";
import { getPublishedPost } from "@/lib/blogRepository";

export const dynamic="force-dynamic";
export default async function BlogPostPage({params}:{params:Promise<{slug:string}>}){const{slug}=await params;let post=null;try{post=await getPublishedPost(slug);}catch{}if(!post)notFound();return <SiteChrome><main id="main" className="blog-post-page"><article className="container blog-post"><Link className="blog-back" href="/blog"><ArrowLeft size={16}/> Tilbake til bloggen</Link><header><span className="blog-date"><CalendarDays size={14}/>{new Date(post.published_at||post.created_at).toLocaleDateString("nb-NO",{day:"numeric",month:"long",year:"numeric"})}</span><h1>{post.title}</h1><p>{post.excerpt}</p></header>{post.cover_url&&<img className="blog-post-cover" src={post.cover_url} alt=""/>}<div className="blog-content">{post.content.split(/\n{2,}/).map((paragraph,index)=><p key={index}>{paragraph}</p>)}</div></article></main></SiteChrome>}
