import React from "react";
import * as L from "lucide-react";

// Icons the designer may name. Anything else falls back to a check mark.
const MAP: Record<string, React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>> = {
  check: L.Check, star: L.Star, heart: L.Heart, zap: L.Zap, rocket: L.Rocket, target: L.Target, trophy: L.Trophy,
  users: L.Users, user: L.User, phone: L.Phone, message: L.MessageCircle, mail: L.Mail, calendar: L.CalendarDays, clock: L.Clock,
  chart: L.BarChart3, trend: L.TrendingUp, money: L.IndianRupee, wallet: L.Wallet, cart: L.ShoppingCart, tag: L.Tag, gift: L.Gift,
  shield: L.ShieldCheck, lock: L.Lock, home: L.Home, store: L.Store, truck: L.Truck, map: L.MapPin, camera: L.Camera, video: L.Video,
  image: L.Image, pen: L.PenLine, search: L.Search, bell: L.Bell, sparkles: L.Sparkles, bulb: L.Lightbulb, settings: L.Settings,
  globe: L.Globe, link: L.Link2, send: L.Send, thumbs: L.ThumbsUp, smile: L.Smile, award: L.Award, book: L.BookOpen, tool: L.Wrench,
  car: L.Car, food: L.UtensilsCrossed, medical: L.Stethoscope, tooth: L.Smile, scissors: L.Scissors, dumbbell: L.Dumbbell,
};
export const ICON_NAMES = Object.keys(MAP);

export const Icon: React.FC<{ name?: string; size?: number; color?: string; stroke?: number }> = ({ name, size = 40, color = "currentColor", stroke = 2.4 }) => {
  const C = MAP[String(name ?? "").toLowerCase()] ?? L.Check;
  return <C size={size} color={color} strokeWidth={stroke} />;
};

/** Channel tiles drawn by hand (simple, recognisable marks; no brand files needed). */
const CH: Record<string, { bg: string; label: string; glyph: React.ReactNode }> = {
  instagram: { bg: "linear-gradient(135deg,#f58529,#dd2a7b 55%,#8134af)", label: "Instagram", glyph: (<g fill="none" stroke="#fff" strokeWidth="5"><rect x="14" y="14" width="44" height="44" rx="13" /><circle cx="36" cy="36" r="10" /><circle cx="49" cy="23" r="2.4" fill="#fff" stroke="none" /></g>) },
  facebook: { bg: "#1877f2", label: "Facebook", glyph: (<path fill="#fff" d="M39 62V40h7.4l1.2-9H39v-5.6c0-2.6.8-4.4 4.5-4.4H48v-8c-.8-.1-3.6-.4-6.8-.4-6.7 0-11.2 4.1-11.2 11.6V31h-7.5v9H30v22z" />) },
  linkedin: { bg: "#0a66c2", label: "LinkedIn", glyph: (<g fill="#fff"><rect x="15" y="29" width="9" height="28" /><circle cx="19.5" cy="19.5" r="5.2" /><path d="M31 29h8.6v3.9c1.4-2.5 4.4-4.6 8.6-4.6 8 0 9.8 5.2 9.8 12V57h-9V42.2c0-3.3-.6-6-4-6s-5 2.3-5 6V57h-9z" /></g>) },
  youtube: { bg: "#ff0000", label: "YouTube", glyph: (<g><rect x="10" y="21" width="52" height="32" rx="10" fill="#fff" /><path d="M31 29l14 8-14 8z" fill="#ff0000" /></g>) },
  whatsapp: { bg: "#25d366", label: "WhatsApp", glyph: (<g fill="none" stroke="#fff" strokeWidth="5"><path d="M36 14a22 22 0 0 0-19 33l-3 11 11-3A22 22 0 1 0 36 14z" /><path d="M28 27c0 8 7 15 15 15l3-4-5-3-3 2c-3-1-6-4-7-7l2-3-3-5z" fill="#fff" stroke="none" /></g>) },
  x: { bg: "#111", label: "X", glyph: (<path fill="#fff" d="M17 15h11l9 13 11-13h6L40 32l16 24H45L36 42 24 56h-6l15-18z" />) },
  tiktok: { bg: "#111", label: "TikTok", glyph: (<path fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" d="M40 14v28a10 10 0 1 1-10-10M40 14c1 7 6 11 13 11" />) },
  pinterest: { bg: "#e60023", label: "Pinterest", glyph: (<path fill="#fff" d="M37 14c-12 0-18 8-18 16 0 4 2 8 6 9 1 0 1-1 1-1l1-3c0-1 0-1-1-2-3-4-1-12 8-12 6 0 9 4 9 9 0 7-3 13-8 13-3 0-5-2-4-5 1-3 2-6 2-8 0-2-1-4-3-4-3 0-5 3-5 6 0 2 1 4 1 4l-3 12c-1 4 0 9 0 9h2l4-7 1-4c1 2 3 3 6 3 8 0 13-7 13-15 0-7-6-14-14-14z" />) },
  google: { bg: "#fff", label: "Google", glyph: (<path fill="none" stroke="#4285f4" strokeWidth="8" d="M54 36H38M52 24a22 22 0 1 0 2 14" />) },
};
export const CHANNEL_NAMES = Object.keys(CH);

export const ChannelTile: React.FC<{ name: string; size?: number }> = ({ name, size = 150 }) => {
  const c = CH[name.toLowerCase()] ?? { bg: "#e2e8f0", label: name, glyph: <text x="36" y="46" textAnchor="middle" fontSize="30" fontWeight="800" fill="#0f172a">{name.slice(0, 1).toUpperCase()}</text> };
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.24, background: c.bg, boxShadow: "0 12px 30px rgba(15,23,42,.18)", display: "flex", alignItems: "center", justifyContent: "center", border: name.toLowerCase() === "google" ? "3px solid #e2e8f0" : "none" }}>
      <svg width={size * 0.64} height={size * 0.64} viewBox="0 0 72 72">{c.glyph}</svg>
    </div>
  );
};
export const channelLabel = (name: string) => CH[name.toLowerCase()]?.label ?? name;
