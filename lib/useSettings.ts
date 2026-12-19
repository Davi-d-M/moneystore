'use client';

import { useState, useEffect } from 'react';
import { DEFAULT_THEME_COLORS } from '@/lib/themeColors';
const CONCIERGE_CATEGORIES = new Set(['phones', 'laptops', 'tablets', 'tv-audio', 'gaming', 'cameras', 'accessories', 'smart-home', 'computer-components', 'networking']);

function normalizeConciergeCategories(value: unknown, fallback: string[]) {
    if (!Array.isArray(value)) return fallback;
    const categories = [...new Set(value.filter((category: unknown): category is string =>
        typeof category === 'string' && CONCIERGE_CATEGORIES.has(category)
    ))];
    return categories.length ? categories : fallback;
}

export interface CatalogNavigationItem {
    id: string;
    label: string;
    href: string;
    enabled: boolean;
}

export const DEFAULT_CATALOG_NAVIGATION: CatalogNavigationItem[] = [
    { id: 'phones', label: 'Phones', href: '/shop/category/phones', enabled: true },
    { id: 'laptops', label: 'Laptops & Computers', href: '/shop/category/laptops', enabled: true },
    { id: 'tablets', label: 'Tablets', href: '/shop/category/tablets', enabled: true },
    { id: 'tv-audio', label: 'TV & Audio', href: '/shop/category/tv-audio', enabled: true },
    { id: 'gaming', label: 'Gaming', href: '/shop/category/gaming', enabled: true },
    { id: 'cameras', label: 'Cameras', href: '/shop/category/cameras', enabled: true },
    { id: 'accessories', label: 'Accessories', href: '/shop/category/accessories', enabled: true },
    { id: 'smart-home', label: 'Smart Home', href: '/shop/category/smart-home', enabled: true },
    { id: 'computer-components', label: 'Components', href: '/shop/category/computer-components', enabled: true },
    { id: 'networking', label: 'Networking', href: '/shop/category/networking', enabled: true }
];

export function normalizeCatalogNavigation(value: unknown): CatalogNavigationItem[] {
    const defaults = DEFAULT_CATALOG_NAVIGATION;
    if (!Array.isArray(value)) return defaults.map(item => ({ ...item }));

    const defaultById = new Map(defaults.map(item => [item.id, item]));
    const seen = new Set<string>();
    const normalized = value.flatMap((entry): CatalogNavigationItem[] => {
        if (typeof entry !== 'object' || entry === null) return [];
        const saved = entry as Record<string, unknown>;
        if (typeof saved.id !== 'string' || seen.has(saved.id)) return [];
        const fallback = defaultById.get(saved.id);
        if (!fallback) return [];
        seen.add(saved.id);
        const label = typeof saved.label === 'string' ? saved.label.trim().slice(0, 40) : '';
        return [{
            ...fallback,
            label: label || fallback.label,
            enabled: typeof saved.enabled === 'boolean' ? saved.enabled : fallback.enabled
        }];
    });

    for (const item of defaults) {
        if (!seen.has(item.id)) normalized.push({ ...item });
    }
    return normalized;
}

export interface StoreSettings {
    payment_config: {
        online_provider: 'paystack' | 'payhero' | 'daraja';
    };
    contact: {
        whatsapp: string;
        email: string;
        address: string;
    };
    branding: {
        owner_name: string;
        portfolio_url: string;
        hero_title: string;
        hero_subtitle: string;
        logo_url?: string;
        favicon_url?: string;
    };
    homepage: {
        show_hero: boolean;
        show_catalog: boolean;
        show_widgets: boolean;
        hero_image_url: string;
        hero_starting_price: number;
        hero_badge_text: string;
        hero_visual_label?: string;
        hero_title_line1?: string;
        hero_title_line2?: string;
        hero_subtitle?: string;
        featured_product_id?: number | null;
        primary_cta_label?: string;
        primary_cta_href?: string;
        secondary_cta_label?: string;
        secondary_cta_href?: string;
        browse_link_label?: string;
        catalog_kicker?: string;
        catalog_title?: string;
        catalog_subtitle?: string;
        categories?: { label: string; href: string }[];
    };
    catalog: {
        categories: { id: string; label: string }[];
        navigation: CatalogNavigationItem[];
    };
    shipping: {
        nairobi_cbd_label: string;
        nairobi_cbd: number;
        nairobi_outskirts_label: string;
        nairobi_outskirts: number;
        upcountry_label: string;
        upcountry: number;
    };
    logistics: {
        dispatch_zones: string[];
    };
    theme_config: {
        primary: string;
        secondary: string;
        accent: string;
        custom_css: string;
    };
    seo_config: {
        title: string;
        description: string;
        keywords: string;
        og_image: string;
    };
    social_links: {
        instagram: string;
        tiktok: string;
        facebook: string;
        x: string;
        youtube: string;
        snapchat: string;
    };
    store_info: {
        name: string;
        hours: string;
        google_maps: string;
        footer_copy: string;
    };
    features: {
        ai_concierge_enabled: boolean;
        dynamic_pricing_enabled: boolean;
        gamification_enabled: boolean;
        fraud_shield_enabled: boolean;
        analytics_provider: 'app' | 'vercel' | 'both';
    };
    ai_config?: {
        assistant_name: string;
        response_style: string;
        concierge_mode: 'classic' | 'managed';
        party_categories: string[];
        date_night_categories: string[];
        recommendation_limit: number;
    };
    promotions?: {
        flash_sale_text: string;
        discount_percent: number;
        is_active: boolean;
        flash_sale_end: string;
    };
}

export function normalizeShippingSettings(value: unknown): StoreSettings['shipping'] {
    const saved = typeof value === 'object' && value !== null
        ? value as Record<string, unknown>
        : {};
    const defaults = DEFAULT_SETTINGS.shipping;
    const readLabel = (key: keyof StoreSettings['shipping'], fallback: string) => {
        const label = saved[key];
        return typeof label === 'string' && label.trim() ? label.trim() : fallback;
    };
    const readFee = (key: keyof StoreSettings['shipping'], fallback: number) => {
        const rawFee = saved[key];
        if (rawFee === null || rawFee === undefined || rawFee === '') return fallback;
        const fee = Number(rawFee);
        return Number.isFinite(fee) && fee >= 0 ? Math.round(fee) : fallback;
    };

    return {
        nairobi_cbd_label: readLabel('nairobi_cbd_label', defaults.nairobi_cbd_label),
        nairobi_cbd: readFee('nairobi_cbd', defaults.nairobi_cbd),
        nairobi_outskirts_label: readLabel('nairobi_outskirts_label', defaults.nairobi_outskirts_label),
        nairobi_outskirts: readFee('nairobi_outskirts', defaults.nairobi_outskirts),
        upcountry_label: readLabel('upcountry_label', defaults.upcountry_label),
        upcountry: readFee('upcountry', defaults.upcountry)
    };
}

export const DEFAULT_SETTINGS: StoreSettings = {
    payment_config: {
        online_provider: 'paystack'
    },
    contact: {
        whatsapp: "254769345599",
        email: "support@apexmarkets.co.ke",
        address: "Kenya"
    },
    branding: {
        owner_name: "Apex Markets Team",
        portfolio_url: "#",
        hero_title: "Upgrade your everyday tech.",
        hero_subtitle: "Shop genuine electronics and gadgets across Kenya."
    },
    homepage: {
        show_hero: true,
        show_catalog: true,
        show_widgets: true,
        hero_image_url: "",
        hero_starting_price: 1500,
        hero_badge_text: "Genuine electronics · Kenya-wide",
        hero_visual_label: "Apex Markets Selection",
        hero_title_line1: "Upgrade your",
        hero_title_line2: "everyday tech.",
        hero_subtitle: "Shop verified phones, laptops, TVs and accessories with secure checkout and delivery across Kenya.",
        featured_product_id: null,
        primary_cta_label: "Shop electronics",
        primary_cta_href: "/shop",
        secondary_cta_label: "Shop deals",
        secondary_cta_href: "/shop/category/sale",
        browse_link_label: "Shop by category",
        catalog_kicker: "Apex Markets catalog",
        catalog_title: "Shop tech for every day",
        catalog_subtitle: "Compare genuine electronics, check availability, and find the right device at the right price.",
        categories: [
            { label: "Phones", href: "/shop/category/phones" },
            { label: "Laptops", href: "/shop/category/laptops" },
            { label: "TV & Audio", href: "/shop/category/tv-audio" },
            { label: "Accessories", href: "/shop/category/accessories" }
        ]
    },
    catalog: {
        categories: [
            { id: 'phones', label: 'Phones' },
            { id: 'laptops', label: 'Laptops & Computers' },
            { id: 'tablets', label: 'Tablets' },
            { id: 'tv-audio', label: 'TV & Audio' },
            { id: 'gaming', label: 'Gaming' },
            { id: 'cameras', label: 'Cameras' },
            { id: 'accessories', label: 'Accessories' },
            { id: 'smart-home', label: 'Smart Home' },
            { id: 'computer-components', label: 'Computer Components' },
            { id: 'networking', label: 'Networking' }
        ],
        navigation: DEFAULT_CATALOG_NAVIGATION.map(item => ({ ...item }))
    },
    shipping: {
        nairobi_cbd_label: "Local delivery",
        nairobi_cbd: 0,
        nairobi_outskirts_label: "Extended delivery",
        nairobi_outskirts: 300,
        upcountry_label: "Outside local zones",
        upcountry: 500
    },
    logistics: {
        dispatch_zones: ["CBD", "Westlands", "Kilimani", "Lavington", "Kileleshwa", "Karen", "Langata", "South C", "South B", "Embakasi", "Roysambu", "Kasarani", "Kahawa", "Githurai", "Zimmerman", "Utawala", "Syokimau", "Kitengela", "Rongai", "Ngong", "Kikuyu", "Thika Road", "Mombasa Road"]
    },
    theme_config: {
        ...DEFAULT_THEME_COLORS,
        custom_css: ""
    },
    seo_config: {
        title: "Apex Markets | Electronics in Kenya",
        description: "Shop phones, laptops, TVs and genuine electronics across Kenya.",
        keywords: "Electronics Kenya, phones, laptops, TVs, gadgets",
        og_image: ""
    },
    social_links: {
        instagram: "",
        tiktok: "",
        facebook: "",
        x: "",
        youtube: "",
        snapchat: ""
    },
    store_info: {
        name: "APEX MARKETS",
        hours: "Open 24/7",
        google_maps: "",
        footer_copy: "© 2026 Apex Markets"
    },
    features: {
        ai_concierge_enabled: true,
        dynamic_pricing_enabled: true,
        gamification_enabled: true,
        fraud_shield_enabled: true,
        analytics_provider: 'app'
    },
    ai_config: {
        assistant_name: 'Apex Markets Assistant',
        response_style: 'Premium',
        concierge_mode: 'classic',
        party_categories: ['phones', 'laptops', 'accessories'],
        date_night_categories: ['phones', 'accessories', 'tv-audio'],
        recommendation_limit: 4
    }
};

type PublishedSettingsResponse = {
    settings?: Array<{ key: string; value: Record<string, unknown> }>;
};

let publishedSettingsCache: { expiresAt: number; result: PublishedSettingsResponse } | null = null;
let publishedSettingsRequest: Promise<PublishedSettingsResponse | null> | null = null;

function getPublishedSettings() {
    if (publishedSettingsCache && publishedSettingsCache.expiresAt > Date.now()) {
        return Promise.resolve(publishedSettingsCache.result);
    }

    if (!publishedSettingsRequest) {
        publishedSettingsRequest = (async () => {
            const response = await fetch('/api/settings', {
                cache: 'no-store',
                signal: AbortSignal.timeout(10_000)
            });
            if (!response.ok) {
                if (response.status >= 500) {
                    console.warn(`[Settings] Published settings are unavailable (${response.status}); built-in defaults remain active.`);
                    return null;
                }
                throw new Error(`Published store settings could not be loaded (${response.status}).`);
            }

            const result = await response.json() as PublishedSettingsResponse;
            publishedSettingsCache = { result, expiresAt: Date.now() + 60_000 };
            return result;
        })()
            .catch(error => {
                if (error instanceof TypeError || (error instanceof DOMException && error.name === 'TimeoutError')) {
                    console.warn('[Settings] Could not reach the published settings endpoint; built-in defaults remain active.', error);
                } else {
                    console.error('[Settings] Could not load published store settings:', error);
                }
                return null;
            })
            .finally(() => {
                publishedSettingsRequest = null;
            });
    }

    return publishedSettingsRequest;
}

/**
 * Hook to manage global store settings from Supabase
 */
export function useSettings() {
    const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;

        async function loadSettings() {
            try {
                const result = await getPublishedSettings();
                if (!result || !mounted) return;
                const data = result.settings || [];

                if (data && data.length > 0) {
                    const newSettings = { ...DEFAULT_SETTINGS };
                    data.forEach(item => {
                        if (item.key === 'payment_config') {
                            newSettings.payment_config = {
                                online_provider: item.value.online_provider === 'payhero' || item.value.online_provider === 'daraja'
                                    ? item.value.online_provider
                                    : 'paystack'
                            };
                        }
                        if (item.key === 'contact') {
                            newSettings.contact = {
                                ...newSettings.contact,
                                ...item.value,
                                email: item.value.email === 'support@onlinebar.co.ke'
                                    ? DEFAULT_SETTINGS.contact.email
                                    : String(item.value.email || DEFAULT_SETTINGS.contact.email)
                            };
                        }
                        if (item.key === 'branding') newSettings.branding = {
                            ...newSettings.branding,
                            ...item.value,
                            owner_name: DEFAULT_SETTINGS.branding.owner_name,
                            hero_title: DEFAULT_SETTINGS.branding.hero_title,
                            hero_subtitle: DEFAULT_SETTINGS.branding.hero_subtitle,
                            logo_url: '',
                            favicon_url: ''
                        };
                        if (item.key === 'homepage') newSettings.homepage = {
                            ...newSettings.homepage,
                            ...item.value,
                            hero_image_url: DEFAULT_SETTINGS.homepage.hero_image_url,
                            hero_starting_price: DEFAULT_SETTINGS.homepage.hero_starting_price,
                            hero_badge_text: DEFAULT_SETTINGS.homepage.hero_badge_text,
                            hero_visual_label: DEFAULT_SETTINGS.homepage.hero_visual_label,
                            hero_title_line1: DEFAULT_SETTINGS.homepage.hero_title_line1,
                            hero_title_line2: DEFAULT_SETTINGS.homepage.hero_title_line2,
                            hero_subtitle: DEFAULT_SETTINGS.homepage.hero_subtitle,
                            featured_product_id: null,
                            primary_cta_label: DEFAULT_SETTINGS.homepage.primary_cta_label,
                            primary_cta_href: DEFAULT_SETTINGS.homepage.primary_cta_href,
                            secondary_cta_label: DEFAULT_SETTINGS.homepage.secondary_cta_label,
                            secondary_cta_href: DEFAULT_SETTINGS.homepage.secondary_cta_href,
                            browse_link_label: DEFAULT_SETTINGS.homepage.browse_link_label,
                            catalog_kicker: DEFAULT_SETTINGS.homepage.catalog_kicker,
                            catalog_title: DEFAULT_SETTINGS.homepage.catalog_title,
                            catalog_subtitle: DEFAULT_SETTINGS.homepage.catalog_subtitle,
                            categories: DEFAULT_SETTINGS.homepage.categories
                        };
                        if (item.key === 'catalog') newSettings.catalog = {
                            ...newSettings.catalog,
                            ...item.value,
                            categories: DEFAULT_SETTINGS.catalog.categories,
                            navigation: normalizeCatalogNavigation(item.value.navigation)
                        };
                        if (item.key === 'shipping') newSettings.shipping = normalizeShippingSettings(item.value);
                        if (item.key === 'logistics') newSettings.logistics = { ...newSettings.logistics, ...item.value };
                        if (item.key === 'theme_config') newSettings.theme_config = { ...newSettings.theme_config, ...item.value };
                        if (item.key === 'seo_config') newSettings.seo_config = {
                            ...newSettings.seo_config,
                            ...item.value,
                            title: DEFAULT_SETTINGS.seo_config.title,
                            description: DEFAULT_SETTINGS.seo_config.description,
                            keywords: DEFAULT_SETTINGS.seo_config.keywords,
                            og_image: ''
                        };
                        if (item.key === 'social_links') newSettings.social_links = { ...newSettings.social_links, ...item.value };
                        if (item.key === 'store_info') newSettings.store_info = {
                            ...newSettings.store_info,
                            ...item.value,
                            name: DEFAULT_SETTINGS.store_info.name,
                            footer_copy: DEFAULT_SETTINGS.store_info.footer_copy
                        };
                        if (item.key === 'features') newSettings.features = {
                            ...newSettings.features,
                            ...item.value,
                            analytics_provider: item.value.analytics_provider === 'vercel' || item.value.analytics_provider === 'both'
                                ? item.value.analytics_provider
                                : 'app'
                        };
                        if (item.key === 'ai_config') {
                            newSettings.ai_config = {
                                ...DEFAULT_SETTINGS.ai_config!,
                                ...item.value,
                                concierge_mode: item.value.concierge_mode === 'managed' ? 'managed' : 'classic',
                                party_categories: normalizeConciergeCategories(
                                    item.value.party_categories,
                                    DEFAULT_SETTINGS.ai_config!.party_categories
                                ),
                                date_night_categories: normalizeConciergeCategories(
                                    item.value.date_night_categories,
                                    DEFAULT_SETTINGS.ai_config!.date_night_categories
                                ),
                                recommendation_limit: Number.isInteger(item.value.recommendation_limit)
                                    ? Math.min(6, Math.max(1, Number(item.value.recommendation_limit)))
                                    : DEFAULT_SETTINGS.ai_config!.recommendation_limit
                            };
                        }
                        if (item.key === 'promotions') {
                            newSettings.promotions = {
                                ...DEFAULT_SETTINGS.promotions!,
                                ...item.value,
                                flash_sale_text: DEFAULT_SETTINGS.promotions!.flash_sale_text,
                                is_active: false
                            } as NonNullable<StoreSettings['promotions']>;
                        }
                    });
                    if (mounted) setSettings(newSettings);
                }
            } catch (err) {
                console.error('[Settings] Could not apply published store settings:', err);
            } finally {
                if (mounted) setLoading(false);
            }
        }

        loadSettings();
        return () => { mounted = false; };
    }, []);

    return { settings, loading };
}
