'use client';

import {createContext,useContext,useEffect,useMemo,useState} from 'react';

export type CartItem={
  id:number;
  name:string;
  price:number;
  duration:number|null;
  image?:string;
  quantity:number;
};

type CartContextValue={
  items:CartItem[];
  count:number;
  total:number;
  add:(item:Omit<CartItem,'quantity'>)=>void;
  remove:(id:number)=>void;
  setQuantity:(id:number,quantity:number)=>void;
  clear:()=>void;
};

const CartContext=createContext<CartContextValue|null>(null);
const STORAGE_KEY='trb_cart';

export function CartProvider({children}:{children:React.ReactNode}){
  const [items,setItems]=useState<CartItem[]>([]);
  const [ready,setReady]=useState(false);

  useEffect(()=>{
    let saved: CartItem[] = [];
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');
      if(Array.isArray(parsed)) saved = parsed;
    } catch {}
    setItems(saved);
    setReady(true);

    // Saved cart prices are refreshed from the database-backed service catalog.
    fetch('/api/services')
      .then(response => response.ok ? response.json() : Promise.reject(new Error('Catalog unavailable')))
      .then((catalog: Array<{id:number;name:string;price:number;duration:number|null;image?:string|null}>) => {
        const byId = new Map(catalog.map(service => [service.id, service]));
        setItems(current => current.flatMap(item => {
          const service = byId.get(item.id);
          return service ? [{...item,name:service.name,price:service.price,duration:service.duration,image:service.image||undefined}] : [];
        }));
      })
      .catch(() => {
        // Retain the locally saved cart when the catalog is temporarily unavailable.
      });
  }, []);

  useEffect(()=>{
    if(ready) localStorage.setItem(STORAGE_KEY,JSON.stringify(items));
  },[items,ready]);

  const value=useMemo<CartContextValue>(()=>({
    items,
    count:items.reduce((n,i)=>n+i.quantity,0),
    total:items.reduce((n,i)=>n+i.price*i.quantity,0),
    add:(item)=>{
      setItems(prev=>{
        const found=prev.find(i=>i.id===item.id);
        return found
          ? prev.map(i=>i.id===item.id?{...i,quantity:i.quantity+1}:i)
          : [...prev,{...item,quantity:1}];
      });
    },
    remove:(id)=>setItems(prev=>prev.filter(i=>i.id!==id)),
    setQuantity:(id,quantity)=>setItems(prev=>quantity<1?prev.filter(i=>i.id!==id):prev.map(i=>i.id===id?{...i,quantity}:i)),
    clear:()=>setItems([])
  }),[items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(){
  const value=useContext(CartContext);
  if(!value) throw new Error('useCart must be used inside CartProvider');
  return value;
}
