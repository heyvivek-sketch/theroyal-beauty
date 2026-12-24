import type { Metadata } from "next";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
const SITE_URL=process.env.NEXT_PUBLIC_SITE_URL||"https://theroyalbeauty.vercel.app";
export const dynamic="force-dynamic";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params;const p=await db.blogPost.findUnique({where:{slug}});
 if(!p||p.status!=="PUBLISHED"||!p.publishedAt)return {title:"Article not found",robots:{index:false,follow:false}};
 const description=p.seoDescription||p.excerpt||p.content.slice(0,155);
 return {title:p.seoTitle||p.title,description,alternates:{canonical:"/blog/"+p.slug},openGraph:{type:"article",title:p.seoTitle||p.title,description,url:SITE_URL+"/blog/"+p.slug,images:p.coverImage?[{url:p.coverImage,alt:p.title}]:undefined,publishedTime:p.publishedAt.toISOString(),modifiedTime:p.updatedAt.toISOString()}};
}
export default async function BlogPostPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const p=await db.blogPost.findUnique({where:{slug}});
 if(!p||p.status!=="PUBLISHED"||!p.publishedAt||p.publishedAt>new Date())notFound();
 const description=p.seoDescription||p.excerpt||p.content.slice(0,155);
 const structured={"@context":"https://schema.org","@type":"BlogPosting","headline":p.title,"description":description,"datePublished":p.publishedAt.toISOString(),"dateModified":p.updatedAt.toISOString(),"mainEntityOfPage":SITE_URL+"/blog/"+p.slug,"image":p.coverImage||undefined,"author":{"@type":"Organization","name":"THE ROYAL BEAUTY"},"publisher":{"@type":"Organization","name":"THE ROYAL BEAUTY","url":SITE_URL}};
 return <main className="section"><article className="container" style={{maxWidth:850}}><div className="eyebrow">THE ROYAL BEAUTY · GHaziabad</div><h1>{p.title}</h1><p className="muted">{p.publishedAt.toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})}</p>{p.coverImage&&<img src={p.coverImage} alt={p.title} style={{width:"100%",maxHeight:460,objectFit:"cover",borderRadius:18}}/>}<div style={{whiteSpace:"pre-wrap",lineHeight:1.85,marginTop:28}}>{p.content}</div><p style={{marginTop:36}}><Link href="/blog">← All articles</Link></p></article><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,"\\u003c")}}/></main>;
}
