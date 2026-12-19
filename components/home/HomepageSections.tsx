'use client';

import NeuralHero from '@/components/home/hero/NeuralHero';
import DeliveryEstimateBanner from '@/components/home/DeliveryEstimateBanner';
import ProductList from '@/components/home/ProductList';
import { useSettings } from '@/lib/useSettings';
import type { Product } from '@/types/product';
import type { HomepageCatalogState } from '@/components/home/catalogState';

const electronicsCategories = [
    { id: 'phones', label: 'Phones' },
    { id: 'laptops', label: 'Laptops & Computers' },
    { id: 'tablets', label: 'Tablets' },
    { id: 'tv-audio', label: 'TV & Audio' },
    { id: 'gaming', label: 'Gaming' },
    { id: 'cameras', label: 'Cameras' },
    { id: 'accessories', label: 'Accessories' },
    { id: 'smart-home', label: 'Smart Home' },
    { id: 'computer-components', label: 'Computer Components' },
    { id: 'networking', label: 'Networking' },
];

export default function HomepageSections({
    initialProducts,
    catalogState
}: {
    initialProducts: Product[];
    catalogState: HomepageCatalogState;
}) {
    const { settings } = useSettings();
    const homepage = settings.homepage;

    return (
        <div className="min-h-screen bg-[#f3f7fa] pb-20 text-left">
            {homepage.show_hero !== false && <NeuralHero />}
            <DeliveryEstimateBanner />
            {homepage.show_catalog !== false && (
                <section id="catalog-section" className="mx-auto w-full px-3 sm:px-6 lg:px-8">
                    <ProductList
                        initialProducts={initialProducts}
                        initialCatalogState={catalogState}
                        kicker="Apex Markets catalog"
                        title="Shop tech for every day"
                        subtitle="Compare electronics, check availability, and find the right device at the right price."
                        categoryFilters={electronicsCategories}
                    />
                </section>
            )}
        </div>
    );
}
