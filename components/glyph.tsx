'use client';
import {
  HandHeart, Handshake, ShieldCheck, Lightbulb, Star, Medal, Trophy, Rocket, Target, Flame, ShoppingBag, Package, Shirt, Gift, Clapperboard, Flower2, Headphones, CupSoda, Coins, Smartphone, Soup,
  Trees, Megaphone, Sun, BookOpen, Dumbbell, Puzzle, MessageCircle, Palette, Stethoscope, UtensilsCrossed, Fuel, Tag, CreditCard, Zap, Cake, Award, Hand, TreePine, Baby, Gem, GraduationCap, Home, Flower,
  Coffee, Ticket, Sprout, Palmtree, Receipt, Search, ShoppingCart, CheckCircle2, LifeBuoy, Brain, PartyPopper, Activity, HeartPulse, Watch, Bike, Heart, Compass, Sparkles, Frown, Annoyed, Meh, Smile, Laugh, ClipboardList, Footprints,
} from 'lucide-react';
import { cn } from './ui';

const MAP: Record<string, any> = {
  '🙏': HandHeart, '🤝': Handshake, '🦸': ShieldCheck, '💡': Lightbulb, '🌟': Star, '⭐': Star, '🏅': Medal, '🏆': Trophy, '🚀': Rocket, '🎯': Target, '🔥': Flame,
  '🛍️': ShoppingBag, '📦': Package, '👗': Shirt, '🎁': Gift, '🍿': Clapperboard, '💆': Flower2, '🎧': Headphones, '🧥': Shirt, '🥤': CupSoda, '🪙': Coins, '📱': Smartphone, '🍲': Soup,
  '🌳': Trees, '📣': Megaphone, '☀️': Sun, '📚': BookOpen, '🏏': Dumbbell, '🧩': Puzzle, '💬': MessageCircle, '⚽': Trophy, '🎨': Palette, '🧘': Flower2,
  '🩺': Stethoscope, '🏋️': Dumbbell, '🍱': UtensilsCrossed, '⛽': Fuel, '🏷️': Tag, '💳': CreditCard, '⚡': Zap,
  '🎂': Cake, '1️⃣': Award, '🥉': Medal, '👋': Hand, '🎄': TreePine, '🪔': Flame, '👶': Baby, '💍': Gem, '🎓': GraduationCap, '🏠': Home, '💐': Flower, '☕': Coffee, '👕': Shirt, '🎟️': Ticket, '🪴': Sprout,
  '🏖️': Palmtree, '🧾': Receipt, '🔍': Search, '🛒': ShoppingCart, '✅': CheckCircle2, '🛟': LifeBuoy, '🧠': Brain, '🎉': PartyPopper, '📝': ClipboardList, '👟': Footprints,
  '🟢': Activity, '❤️': HeartPulse, '⌚': Watch, '🟠': Bike, '💙': Heart, '🧭': Compass,
};
export function Glyph({ e, className }: { e?: string; className?: string }) {
  const I = (e && MAP[e]) || Sparkles;
  return <I className={cn('h-5 w-5', className)} strokeWidth={1.75} />;
}

const HUE: [RegExp, number][] = [[/amber|yellow/, 40], [/orange/, 24], [/sky|blue|indigo/, 215], [/pink|rose|fuchsia/, 335], [/violet|purple/, 265], [/teal|cyan/, 180], [/lime/, 90], [/emerald|green/, 155], [/slate|gray/, 210]];
export const hueOf = (grad = '') => (HUE.find(([r]) => r.test(grad)) || [null, 155])[1] as number;
/** Theme-aware tile: deep tinted glass in dark mode, soft tint in light mode. */
export function Tile({ grad, emoji, className, iconClass }: { grad?: string; emoji?: string; className?: string; iconClass?: string }) {
  const h = hueOf(grad); const sat = /slate|gray/.test(grad || '') ? 10 : 22;
  return (
    <div className={cn('tile relative flex items-center justify-center overflow-hidden', className)} style={{ ['--h' as any]: h, ['--s' as any]: `${sat}%` }}>
      <span className="tile-ring absolute -right-6 -top-6 h-20 w-20 rounded-full" />
      <Glyph e={emoji} className={cn('relative h-8 w-8 tile-icon', iconClass)} />
    </div>
  );
}

export const MOOD = [Frown, Annoyed, Meh, Smile, Laugh];
export const MOOD_LABEL = ['Stressed', 'A bit low', 'Neutral', 'Happy', 'Very happy'];
export const MOOD_COLOR = ['text-muted', 'text-muted', 'text-muted', 'text-brand-600', 'text-gold'];
export function MoodIcon({ i, className }: { i: number; className?: string }) {
  const I = MOOD[Math.max(0, Math.min(4, i))];
  return <I className={cn('h-8 w-8', MOOD_COLOR[i], className)} strokeWidth={1.6} />;
}

export function IconPick({ items, value, onChange }: { items: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((it) => (
        <button type="button" key={it} onClick={() => onChange(it)} aria-label="Pick icon" className={cn('flex h-10 w-10 items-center justify-center rounded-xl border transition', value === it ? 'border-gold bg-gold-soft text-gold' : 'border-line text-muted hover:text-ink')}>
          <Glyph e={it} className="h-[18px] w-[18px]" />
        </button>
      ))}
    </div>
  );
}
