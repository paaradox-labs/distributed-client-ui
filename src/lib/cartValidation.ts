import type { CartItem } from "./store/features/cart/cartSlice";
import type { Product, Topping } from "./types";
import { hashTheItem } from "./utils";

const MAX_CART_ITEMS = 100;
const MAX_QTY = 100;
const FORBIDDEN_KEYS = new Set(["__proto__", "prototype", "constructor"]);

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value);

const isFiniteNonNegative = (value: unknown): value is number =>
    typeof value === "number" && Number.isFinite(value) && value >= 0;

const sanitizePriceConfiguration = (value: unknown): Product["priceConfiguration"] | null => {
    if (!isRecord(value)) return null;
    const entries = Object.entries(value);
    if (entries.length === 0 || entries.length > 50) return null;
    const result: Product["priceConfiguration"] = {};
    for (const [key, rawConfig] of entries) {
        if (FORBIDDEN_KEYS.has(key) || key.length > 100 || !isRecord(rawConfig)) return null;
        const priceType =
            rawConfig.priceType === "base"
                ? "base"
                : rawConfig.priceType === "aditional" ||
                    rawConfig.priceType === "additional"
                  ? "aditional"
                  : null;
        if (!priceType || !isRecord(rawConfig.availableOptions)) return null;
        const optionEntries = Object.entries(rawConfig.availableOptions);
        if (optionEntries.length === 0 || optionEntries.length > 100) return null;
        const availableOptions: Record<string, number> = {};
        for (const [optionKey, optionPrice] of optionEntries) {
            if (
                FORBIDDEN_KEYS.has(optionKey) ||
                optionKey.length > 100 ||
                !isFiniteNonNegative(optionPrice)
            ) {
                return null;
            }
            availableOptions[optionKey] = optionPrice;
        }
        result[key] = { priceType, availableOptions };
    }
    return result;
};

const sanitizeChosenConfiguration = (value: unknown): CartItem["chosenConfiguration"] | null => {
    if (!isRecord(value)) return null;
    if (!isRecord(value.priceConfiguration)) return null;
    const priceConfiguration: Record<string, string> = {};
    for (const [key, option] of Object.entries(value.priceConfiguration)) {
        if (FORBIDDEN_KEYS.has(key) || typeof option !== "string" || !option.trim()) return null;
        priceConfiguration[key] = option;
    }
    if (Object.keys(priceConfiguration).length === 0) return null;

    const rawToppings = value.selectedToppings;
    if (!Array.isArray(rawToppings) || rawToppings.length > 50) return null;
    const selectedToppings: Topping[] = [];
    for (const rawTopping of rawToppings) {
        if (!isRecord(rawTopping)) return null;
        const { id, name, price, image } = rawTopping as Record<string, unknown>;
        if (
            typeof id !== "string" ||
            !/^[a-f\d]{24}$/i.test(id) ||
            typeof name !== "string" ||
            name.length > 120 ||
            typeof image !== "string" ||
            image.length > 500 ||
            !isFiniteNonNegative(price)
        ) {
            return null;
        }
        selectedToppings.push({
            id,
            name,
            image,
            price,
            isAvailable: true,
        });
    }

    return { priceConfiguration, selectedToppings };
};

export function sanitizeCartItems(input: unknown): CartItem[] {
    if (!Array.isArray(input)) return [];
    const items: CartItem[] = [];
    for (const rawItem of input.slice(0, MAX_CART_ITEMS)) {
        if (!isRecord(rawItem)) continue;
        const { _id, name, image, priceConfiguration, chosenConfiguration, qty, hash } = rawItem;
        if (
            typeof _id !== "string" ||
            !/^[a-f\d]{24}$/i.test(_id) ||
            typeof name !== "string" ||
            name.length > 200 ||
            typeof image !== "string" ||
            image.length > 500 ||
            typeof qty !== "number" ||
            !Number.isInteger(qty) ||
            qty < 1 ||
            qty > MAX_QTY
        ) {
            continue;
        }
        const safePriceConfig = sanitizePriceConfiguration(priceConfiguration);
        const safeChosenConfig = sanitizeChosenConfiguration(chosenConfiguration);
        if (!safePriceConfig || !safeChosenConfig) continue;

        const item: CartItem = {
            _id,
            name,
            image,
            priceConfiguration: safePriceConfig,
            chosenConfiguration: safeChosenConfig,
            qty,
        };
        item.hash = typeof hash === "string" && /^[a-f\d]{64}$/i.test(hash) ? hash : hashTheItem(item);
        items.push(item);
    }
    return items;
}
