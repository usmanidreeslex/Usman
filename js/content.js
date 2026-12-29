/* =====================================================================
   APNI MAALOOMAT SIRF IS FILE MEIN BADLEIN
   ===================================================================== */
window.SITE = {
  name: "Usman",

  /* Apna cartoon: bas file ko "images" folder mein "character.png" naam se rakh dein.
     Website khud utha legi. Transparent background wali PNG sab se achhi lagti hai.
     Kisi aur naam ki file ho to yahan path likhein. */
  character: "",

  email: "Usmanidrees47@gmail.com",
  whatsapp: "923211492087",
  location: "Pakistan",

  // Khali link: icon halka nazar aata hai jab tak koi ek link add na ho
  social: {
    Facebook: "https://www.facebook.com/m.usman.idrees.2025/",
    Instagram: "https://www.instagram.com/usmanidrees47/",
    YouTube: "",
    Behance: "",
    LinkedIn: ""
  },

  // Heading ke neeche ek ek karke badalne wale alfaaz: "I create ..."
  does: ["scroll-stopping reels", "bold posters", "clean logos", "clickable thumbnails"],

  /* LottieFiles se apni pasand ki animation lagani ho to us ka .json link yahan daalein.
     Khali chhorein to website wali apni animation chalti hai. */
  lottie: { design: "", video: "", plane: "" },

  // Skills isi tarteeb mein nazar aati hain
  tools: ["DaVinci Resolve", "Photoshop", "Illustrator", "CapCut", "Canva", "Premiere Pro", "After Effects"],
  // video: file ("videos/showreel.mp4") ya YouTube link
  showreel: { poster: "https://i.ytimg.com/vi/PUMrfUWCZN4/maxresdefault.jpg", video: "https://youtu.be/PUMrfUWCZN4" },

  /* Projects (pehle 4 front par, baqi "View all" par)
     type:  "design" ya "video"
     video: sirf video projects ke liye, file ka path ya YouTube link
     sample: asli kaam daalein to is line ko hata dein */
  projects: [
    { type: "video",  title: "Action!",      tag: "Reel edit",         image: "images/art/reel.svg",   video: "", sample: true },
    { type: "design", title: "Brew House",   tag: "Brand identity",    image: "images/art/brand.svg",  sample: true },
    { type: "design", title: "Lost Signal",  tag: "Poster design",     image: "images/art/poster.svg", sample: true },
    { type: "video",  title: "Good Vibes",   tag: "Music video",       image: "images/art/music.svg",  video: "", sample: true },
    { type: "design", title: "7 Days",       tag: "YouTube thumbnail", image: "images/art/thumb.svg",  sample: true },
    { type: "design", title: "New Drop",     tag: "Social post",       image: "images/art/social.svg", sample: true }
  ]
};
