import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, CalendarDays } from "lucide-react";
import { SiteChrome } from "@/components/SiteChrome";
import { databaseConfigured } from "@/lib/db";
import { listPublishedPosts, type BlogPost } from "@/lib/blogRepository";

export const metadata: Metadata = { title:"Blogg | Vedøy Assist", description:"Enkle råd om teknologi, sikkerhet og digital hverdag." };
export const dynamic = "force-dynamic";
export default async function BlogPage(){let posts:BlogPost[]=[];let unavailable=false;if(databaseConfigured()){try{posts=await listPublishedPosts();}catch{unavailable=true;}}else unavailable=true;return <SiteChrome><main id="main" className="blog-page"><section className="container blog-hero"><span className="eyebrow"><BookOpen size={15}/> Vedøy-bloggen</span><h1>Teknologi forklart <em>enkelt.</em></h1><p>Praktiske råd om PC, mobil, sikkerhet og en tryggere digital hverdag.</p></section><section className="container blog-library">{unavailable?<div className="blog-empty"><h2>Bloggen klargjøres</h2><p>Databasen er ikke koblet til bloggtabellen ennå.</p></div>:posts.length===0?<div className="blog-empty"><h2>Første innlegg kommer snart</h2><p>Vi arbeider med nyttige guider og teknologitips.</p></div>:<div className="blog-grid">{posts.map((post,index)=><article className="blog-card" key={post.id}>{post.cover_url?<img src={post.cover_url} alt=""/>:<div className="blog-cover"><span>0{index+1}</span><BookOpen size={34}/></div>}<div><span className="blog-date"><CalendarDays size={14}/>{new Date(post.published_at||post.created_at).toLocaleDateString("nb-NO",{day:"numeric",month:"long",year:"numeric"})}</span><h2>{post.title}</h2><p>{post.excerpt}</p><Link href={`/blog/${post.slug}`}>Les innlegget <ArrowRight size={16}/></Link></div></article>)}</div>}</section></main></SiteChrome>}
