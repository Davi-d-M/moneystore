import { supabase } from "@/lib/supabaseClient";
import { NextResponse } from "next/server";
import { isElectronicsProduct, isStorefrontProductVisible } from "@/lib/productVisibility";

const GEMINI_API_KEY = process.env.GOOGLE_GEMINI_API_KEY;

export async function POST(request: Request) {
    try {
        const body = await request.json() as { message?: unknown };
        const message = typeof body.message === 'string' ? body.message.trim() : '';

        if (!message || message.length > 500) {
            return NextResponse.json({ error: "Enter a message between 1 and 500 characters." }, { status: 400 });
        }

        if (!GEMINI_API_KEY) {
            return NextResponse.json({
                response: "The Apex Markets product assistant is temporarily unavailable. Browse phones, computers, TVs, audio and accessories in the electronics catalog, or contact our support team."
            });
        }

        let productsContext = "No verified in-stock electronics are available to recommend right now.\n";
        if (supabase) {
            const { data: products, error } = await supabase
                .from('products')
                .select('id,name,price,category,sub_category,brand,description,stock,status,hide_product,is_available_now')
                .gt('stock', 0)
                .eq('is_available_now', true)
                .order('price', { ascending: true })
                .limit(100);
            if (error) throw error;

            const availableProducts = (products || [])
                .filter(isStorefrontProductVisible)
                .filter(isElectronicsProduct)
                .filter(product => Number(product.stock || 0) > 0);
            if (availableProducts.length) {
                productsContext = availableProducts.map(product =>
                    `- [${product.id}] ${product.name} (${product.category || product.sub_category || 'Electronics'}): KES ${product.price}. ${product.description?.substring(0, 120) || 'No description available.'}`
                ).join('\n');
            }
        }

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [
                    {
                        parts: [{
                            text: `You are the Apex Markets electronics shopping assistant for customers in Kenya.
                            Help customers compare and choose phones, computers, TVs, audio equipment and accessories. Be professional, clear and concise.

                            Context:
                            ${productsContext}

                            Instructions:
                            - Recommend only products listed in the verified in-stock catalog above.
                            - Do not invent prices, stock status, specifications, warranties or delivery promises.
                            - Use KES for prices and link a recommended product with its ID in square brackets, for example [123].
                            - If the catalog has no suitable item, say so and direct the customer to the electronics catalog or support.

                            Customer question:
                            ${message}`
                        }]
                    }
                ]
            })
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(typeof data.error?.message === 'string'
                ? data.error.message
                : 'The product assistant could not respond right now.');
        }
        const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (aiResponse) {
            return NextResponse.json({ response: aiResponse.trim() });
        } else {
            throw new Error("The product assistant did not return a response.");
        }

    } catch (error: unknown) {
        console.error("AI Concierge Error:", error);
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
    }
}
