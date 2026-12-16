CREATE TABLE "BeautyPackage" (
  "id" SERIAL NOT NULL,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "packageType" TEXT NOT NULL,
  "tagline" TEXT NOT NULL DEFAULT '',
  "description" TEXT NOT NULL DEFAULT '',
  "includes" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "freebie" TEXT,
  "actualValue" INTEGER NOT NULL,
  "price" INTEGER NOT NULL,
  "image" TEXT,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "BeautyPackage_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "BeautyPackage_slug_key" ON "BeautyPackage"("slug");

INSERT INTO "BeautyPackage" ("name","slug","packageType","tagline","description","includes","freebie","actualValue","price","image","sortOrder","updatedAt") VALUES
('Royal Bridal Glow Package','royal-bridal-glow','Bridal','Bridal Luxury • Head to Toe Care • Royal Transformation','Premium bridal head-to-toe care at home.',ARRAY['Full Body Polishing','Aroma Magic Bridal Facial','L’Oréal Professionnel Hair Spa (minimum hair length)','Honey Wax – Full Arms','Honey Wax – Full Legs','Honey Wax – Underarms','Aroma Magic Manicure','Aroma Magic Pedicure','Threading – Eyebrows, Upper Lips & Forehead'],'Free Skin & Hair Consultation',3999,3499,'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',1,CURRENT_TIMESTAMP),
('Royal Premium Package','royal-premium','Premium','Luxury Care • Premium Glow • Royal Experience','A premium combination of facial care, detan treatment and waxing.',ARRAY['VLCC Anti-Tan / Fruit Clean-Up','Raga D-Tan Treatment','Rica White Chocolate Wax','Full Body Wax + Bikini Wax'],'Free Threading – Eyebrows & Upper Lips',2999,2749,'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=85',2,CURRENT_TIMESTAMP),
('Luxury Glow & Care Package','luxury-glow-care','Glow & Care','Age Defying Care • Luxury Glow • Royal Touch','A complete glow and care combination.',ARRAY['O3+ Anti-Ageing Facial','Raga D-Tan – Face & Neck','Honey Wax – Full Arms','Honey Wax – Full Legs','Honey Wax – Underarms','Classic Manicure','Threading – Eyebrows, Upper Lips & Forehead'],NULL,2623,2249,'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=1200&q=85',3,CURRENT_TIMESTAMP),
('Royal Whitening Glow Package','royal-whitening-glow','Whitening Glow','Luxury Glow • Smooth Care • Royal Experience','A glow-focused facial and body-care package.',ARRAY['Lotus Whitening Glow Facial','Honey Wax – Full Arms','Honey Wax – Full Legs','Honey Wax – Underarms','Classic Manicure','Classic Pedicure','Threading – Eyebrows, Upper Lips & Forehead'],'Free Bikini Wax',2199,1899,'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=85',4,CURRENT_TIMESTAMP),
('Royal Insta Glow Package','royal-insta-glow','Insta Glow','Glow with Confidence • Shine with Royal Care','An instant glow and smooth-care package.',ARRAY['VLCC Insta Glow Facial','Raga D-Tan / Bleach – Face & Neck','Rica White Chocolate Wax – Full Arms','Rica White Chocolate Wax – Full Legs','Rica White Chocolate Wax – Underarms','Classic Pedicure','Threading – Eyebrows, Upper Lips & Forehead'],NULL,2232,1870,'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=1200&q=85',5,CURRENT_TIMESTAMP);