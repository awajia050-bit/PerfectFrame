// ---- Seed Catalog (first-run) ----
const Seed = {
  products: [
    {
      id: "pf-rose-oud", 
      name: "Rose Oud Eau de Parfum", 
      brand: "Perfect Frame", 
      price: 399, 
      compareAtPrice: 499, 
      category: "fragrance", 
      tags: ["exclusive", "bestseller"], 
      rating: 4.7, 
      reviews: 3, 
      image: "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?q=80&w=800&auto=format&fit=crop",
       description: "A luxurious blend of Taif rose and smoky oud with hints of saffron and vanilla."
    },
    {
      id: "pf-matte-lip", 
      name: "Ultra Matte Lipstick", 
      brand: "Perfect Frame", 
      price: 89, 
      compareAtPrice: 119, 
      category: "makeup", 
      tags: ["new"], 
      rating: 4.4, 
      reviews: 12, 
      image: "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?q=80&w=800&auto=format&fit=crop",
     description: "Velvety long-wear formula with intense color payoff and comfortable feel."
    },
    {
      id: "pf-vitc-serum", 
      name: "Vitamin C 15% Brightening Serum", 
      brand: "Perfect Frame", 
      price: 149, 
      compareAtPrice: 0, 
      category: "skincare", 
      tags: ["clean", "bestseller"], 
      rating: 4.6, 
      reviews: 28, 
      image: "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?q=80&w=800&auto=format&fit=crop",
      description: "Stabilized L-ascorbic acid to boost radiance and even skin tone."
    },
    {
      id: "pf-hair-mask", 
      name: "Argan Repair Hair Mask", 
      brand: "Perfect Frame", 
      price: 99, 
      compareAtPrice: 129, 
      category: "haircare", 
      tags: ["exclusive"], 
      rating: 4.3, 
      reviews: 7, 
      image: "assets/placeholder-hair.jpg",
      description: "Deeply nourishing mask to restore shine and reduce frizz."
    },
    {
      id: "pf-foundation", 
      name: "Soft Focus Foundation", 
      brand: "Perfect Frame", 
      price: 169, 
      compareAtPrice: 209, 
      category: "makeup", 
      tags: ["shade-range", "new"], 
      rating: 4.2, 
      reviews: 18, 
      image: "https://images.unsplash.com/photo-1605379399642-870262d3d051?q=80&w=800&auto=format&fit=crop",
      description: "Buildable, natural-matte coverage with skin-loving ingredients."
    },
    {
      id: "pf-brush-set", 
      name: "Pro Brush Set (7pcs)", 
      brand: "Perfect Frame", 
      price: 129, 
      compareAtPrice: 0, 
      category: "tools", 
      tags: ["set", "exclusive"], 
      rating: 4.8, 
      reviews: 5, 
      image: "assets/placeholder-brushes.jpg",
      description: "Vegan, ultra-soft bristles for seamless application."
    },
    {
      id: "pf-roller", 
      name: "Rose Quartz Facial Roller", 
      brand: "Perfect Frame", 
      price: 79, 
      compareAtPrice: 99, 
      category: "tools", 
      tags: ["selfcare"], 
      rating: 4.1, 
      reviews: 10, 
      image: "assets/placeholder-roller.jpg",
      description: "Soothe and de-puff for glowing skin."
    },
    {
      id: "pf-body-mist", 
      name: "Desert Bloom Body Mist", 
      brand: "Perfect Frame", 
      price: 69, 
      compareAtPrice: 0, 
      category: "fragrance", 
      tags: ["light"], 
      rating: 4.0, 
      reviews: 3, 
      image: "assets/placeholder-mist.jpg",
      description: "Fresh pear, jasmine, and musk — perfect for everyday wear."
    }
  ],
  users: [
    {id: "u-demo", name: "Demo User", email: "demo@perfectframe.shop", password: "123456", wishlist: ["pf-rose-oud"], orders: []}
  ]
};