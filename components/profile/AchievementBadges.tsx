'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { ShoppingBag, Smartphone, MessageSquare, Users, Rocket, Gem, Lock, Star, ShieldCheck, Crown, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';

const IconMap: Record<string, React.ElementType> = {
    Star, ShieldCheck, Crown, Gem, Trophy, ShoppingBag, Smartphone, MessageSquare, Users, Rocket
};

const LEGACY_BADGE_COPY: Record<string, { label: string; desc: string }> = {
    'first-pour': { label: 'First Order', desc: 'Completed your first electronics order.' },
    'bar-regular': { label: 'Regular Shopper', desc: 'Completed five or more orders this month.' },
    connoisseur: { label: 'Product Reviewer', desc: 'Shared verified reviews for five products.' },
    'social-patron': { label: 'Community Member', desc: 'Successfully referred a friend.' },
    'vvip-shopper': { label: 'Premium Shopper', desc: 'Spent over KSh 50,000.' },
    'mixology-master': { label: 'Top Member', desc: 'Reached Diamond rank.' },
};

interface Badge {
    key: string;
    label: string;
    icon: string;
    desc: string;
}

export default function AchievementBadges({ userId }: { userId: string }) {
    const [unlocked, setUnlocked] = useState<Set<string>>(new Set());
    const [badges, setBadges] = useState<Badge[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            if (!supabase || !userId) return;

            try {
                const [achRes, settingsRes] = await Promise.all([
                    supabase.from('user_achievements').select('achievement_key').eq('user_id', userId),
                    supabase.from('settings').select('*').eq('key', 'gamification').maybeSingle()
                ]);

                if (achRes.data) setUnlocked(new Set(achRes.data.map(a => a.achievement_key)));

                if (Array.isArray(settingsRes.data?.value?.badges)) {
                    setBadges(settingsRes.data.value.badges.map((badge: Badge) => ({
                        ...badge,
                        ...LEGACY_BADGE_COPY[badge.key]
                    })));
                } else {
                    // Fallback to internal defaults if settings missing
                    setBadges([
                        { key: 'first-order', label: 'First Order', icon: 'ShoppingBag', desc: 'Completed your first electronics order.' },
                        { key: 'regular-shopper', label: 'Regular Shopper', icon: 'Smartphone', desc: 'Completed five or more orders this month.' },
                        { key: 'product-reviewer', label: 'Product Reviewer', icon: 'MessageSquare', desc: 'Shared verified reviews for five products.' },
                        { key: 'community-member', label: 'Community Member', icon: 'Users', desc: 'Successfully referred a friend.' },
                        { key: 'premium-shopper', label: 'Premium Shopper', icon: 'Rocket', desc: 'Spent over KSh 50,000.' },
                        { key: 'top-member', label: 'Top Member', icon: 'Gem', desc: 'Reached Diamond rank.' },
                    ]);
                }
            } catch (err: unknown) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [userId]);

    if (loading) return (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 animate-pulse">
            {[...Array(6)].map((_, i) => <div key={i} className="h-40 bg-slate-50 rounded-3xl border border-slate-100" />)}
        </div>
    );

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {badges.map((badge) => {
                const isUnlocked = unlocked.has(badge.key);
                const Icon = IconMap[badge.icon] || Star;
                return (
                    <div
                        key={badge.key}
                        className={cn(
                            "p-6 rounded-[2.5rem] border transition-all text-center flex flex-col items-center justify-center gap-4 relative overflow-hidden group",
                            isUnlocked ? "bg-white border-primary/20 shadow-xl" : "bg-slate-50 border-slate-100 opacity-60 grayscale"
                        )}
                    >
                        <div className={cn(
                            "h-16 w-16 rounded-[1.8rem] flex items-center justify-center transition-all duration-700",
                            isUnlocked ? "bg-primary/10 text-primary shadow-lg shadow-primary/10 scale-110 rotate-3" : "bg-white text-slate-200"
                        )}>
                            {React.createElement(Icon, { className: "h-8 w-8" })}
                        </div>

                        <div className="space-y-1">
                            <p className={cn("text-[10px] font-black uppercase tracking-widest", isUnlocked ? "text-foreground" : "text-slate-400")}>{badge.label}</p>
                            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter max-w-[100px] leading-tight">{badge.desc}</p>
                        </div>

                        {!isUnlocked && (
                            <div className="absolute top-4 right-4">
                                <Lock className="h-3 w-3 text-slate-300" />
                            </div>
                        )}

                        {isUnlocked && (
                            <div className="absolute -bottom-6 -right-6 h-20 w-20 bg-primary/5 rounded-full blur-xl animate-pulse" />
                        )}
                    </div>
                );
            })}
        </div>
    );
}
