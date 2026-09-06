import { createContext, useContext, useState, useRef, type ReactNode } from "react";
import * as z from "zod";

type FieldErrors = Record<string, string | null>;
type ItemErrors = Record<number, FieldErrors>; // itemId -> fieldName -> error

interface DynamicFormContextType<TItem extends Record<string, unknown>> {
    items: Array<{ id: number } & TItem>;
    errors: ItemErrors;
    addItem: (initial?: Partial<TItem>) => number; // returns new item's id
    removeItem: (id: number) => void;
    handleChange: (id: number, name: keyof TItem & string, value: unknown) => void;
    handleBlur: (id: number, name: keyof TItem & string) => void;
    validateAll: () => { valid: true; data: TItem[] } | { valid: false; data: null };
}

// Factory that builds a Provider + hook pair locked to one item schema,
// same reasoning as the static form: keeps the generic and the schema
// from ever drifting apart
export function createDynamicFormContext<TItemSchema extends z.ZodObject<z.ZodRawShape>>(
    itemSchema: TItemSchema
) {
    type TItem = z.infer<TItemSchema>;
    type ItemWithId = { id: number } & TItem;

    // Creates the dynamic form context
    const Ctx = createContext<DynamicFormContextType<TItem> | null>(null);

    // Exports the dynamic form provider
    function DynamicFormProvider({
        children,
        initialItems = []
    }: {
        children: ReactNode;
        initialItems?: Partial<TItem>[];
    }) {
        // Ref-based counter for ids, since it needs to persist across
        // renders without itself triggering a re-render (unlike state)
        const nextId = useRef(0);

        // Seeds initial items with sequential ids starting at 0, and
        // advances the counter so new items don't collide with them
        const [items, setItems] = useState<ItemWithId[]>(() =>
            initialItems.map(item => ({ id: nextId.current++, ...item } as ItemWithId))
        );
        const [errors, setErrors] = useState<ItemErrors>({});

        // Adds a new item with the next sequential id, returns that id
        // so callers can e.g. auto-focus the new row
        const addItem = (initial: Partial<TItem> = {}) => {
            const id = nextId.current++;
            setItems(prev => [...prev, { id, ...initial } as ItemWithId]);
            return id;
        };

        // Removes an item and clears any errors tied to it, so a stale
        // error entry doesn't linger for a deleted row
        const removeItem = (id: number) => {
            setItems(prev => prev.filter(item => item.id !== id));
            setErrors(prev => {
                const next = { ...prev };
                delete next[id];
                return next;
            });
        };

        // Validates a single field against the item schema's shape
        const validateField = (name: keyof TItem & string, value: unknown) => {
            const fieldSchema = itemSchema.shape?.[name] as z.ZodTypeAny | undefined;
            if (!fieldSchema) return null;

            const result = fieldSchema.safeParse(value);
            return result.success ? null : result.error.issues[0]?.message ?? "Invalid field";
        };

        // Handler function to handle the changing inputs for a specific item
        const handleChange = (id: number, name: keyof TItem & string, value: unknown) => {
            setItems(prev => prev.map(item => (item.id === id ? { ...item, [name]: value } : item)));

            // Re-validate live only if this field already has an error,
            // same behaviour as the static form
            if (errors[id]?.[name]) {
                const error = validateField(name, value);
                setErrors(prev => ({
                    ...prev,
                    [id]: { ...prev[id], [name]: error }
                }));
            }
        };

        // Handler function to validate a field on blur for a specific item
        const handleBlur = (id: number, name: keyof TItem & string) => {
            const item = items.find(i => i.id === id);
            if (!item) return;

            const error = validateField(name, item[name]);
            setErrors(prev => ({
                ...prev,
                [id]: { ...prev[id], [name]: error }
            }));
        };

        // Validates every item against the schema, stripping the id
        // first so it never pollutes the parsed data
        const validateAll = () => {
            const fieldErrors: ItemErrors = {};
            const parsedData: TItem[] = [];
            let allValid = true;

            items.forEach(({ id, ...rest }) => {
                const result = itemSchema.safeParse(rest);
                if (result.success) {
                    parsedData.push(result.data);
                } else {
                    allValid = false;
                    const itemFieldErrors: FieldErrors = {};
                    result.error.issues.forEach(issue => {
                        const key = issue.path[0];
                        if (key !== undefined) itemFieldErrors[key.toString()] = issue.message;
                    });
                    fieldErrors[id] = itemFieldErrors;
                }
            });

            // Sets the errors
            setErrors(fieldErrors);

            // Returns the validity
            if (!allValid) return { valid: false as const, data: null };
            return { valid: true as const, data: parsedData };
        };

        return (
            <Ctx.Provider value={{ items, errors, addItem, removeItem, handleChange, handleBlur, validateAll }}>
                {children}
            </Ctx.Provider>
        );
    }

    // Hook to consume the dynamic form context, throws if used outside its Provider
    function useDynamicForm() {
        const context = useContext(Ctx);
        if (!context) throw new Error("useDynamicForm must be used within its Provider");
        return context;
    }

    return { DynamicFormProvider, useDynamicForm };
}