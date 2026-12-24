import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
export const metadata: Metadata = { title: "Beauty & Skincare Blog in Ghaziabad", description: "Beauty tips, skincare advice and at-home salon service guides from THE ROYAL BEAUTY in Ghaziabad.", alternates: { canonical: "/blog" } };
export const dynamic = "force-dynamic";
export default async function BlogIndex(){
 const posts=await db.blogPost.findMany({where:{status:"PUBLISHED",publishedAt:{not:null,lte:new Date()}},orderBy:{publishedAt:"desc"}});
 return <main className="section"><div className="container"><div className="eyebrow">THE ROYAL BEAUTY · JOURNAL</div><h1>Beauty & skincare journal</h1><p className="muted">Practical beauty tips and at-home care guides for Ghaziabad.</p>{posts.length===0?<p className="muted">New articles coming soon.</p>:<div className="grid2">{posts.map(p=><article className="card" key={p.id}>{p.coverImage&&<img src={p.coverImage} alt={p.title} loading="lazy" style={{width:"100%",aspectRatio:"16/9",objectFit:"cover"}}/>}<div className="meta">{p.publishedAt?new Date(p.publishedAt).toLocaleDateString("en-IN"):""}</div><h2><Link href={"/blog/"+p.slug}>{p.title}</Link></h2><p className="muted">{p.excerpt}</p><Link className="btn secondary" href={"/blog/"+p.slug}>Read article →</Link></article>)}</div>}</div></main>;
}
