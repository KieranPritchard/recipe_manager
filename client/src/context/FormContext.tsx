import { createContext, useContext, useState, type ReactNode } from "react";
import * as z from "zod";

type FormErrors = Record<string, string | null>;

interface FormContextType<T extends Record<string, any>> {
    values: T;
    errors: FormErrors;
    handleChange: (name: keyof T & string, value: unknown) => void;
    handleBlur: (name: keyof T & string) => void;
    validateAll: () => { valid: true; data: T } | { valid: false; data: null };
    setValues: React.Dispatch<React.SetStateAction<T>>;
}

// Creates the typing interface
interface FormProviderProps<TSchema extends z.ZodType<any, any, any>> {
    children: ReactNode;
    schema: TSchema;
    initialValues?: Partial<z.infer<TSchema>>;
}

// Creates a form context
const FormContext = createContext<FormContextType<any> | null>(null);

// Exports the form provider
export function FormProvider<TSchema extends z.ZodType<any, any, any>>({
    children,
    schema,
    initialValues = {}
}: FormProviderProps<TSchema>) {
    type TData = z.infer<TSchema>;

    // Stores the values and the errors
    const [values, setValues] = useState<TData>(initialValues as TData);
    const [errors, setErrors] = useState<FormErrors>({});

    // Handler function to handle the changing inputs
    const handleChange = (name: keyof TData & string, value: unknown) => {
        setValues(prev => ({ ...prev, [name]: value }));
    };

    // Handler function to validate field
    const validateField = (name: keyof TData & string, value: unknown) => {
        const shape = (schema as any).shape;
        const fieldSchema = shape?.[name];
        if (!fieldSchema) return null;

        const result = fieldSchema.safeParse(value);
        return result.success ? null : result.error.issues[0]?.message ?? "Invalid field";
    };

    const handleBlur = (name: keyof TData & string) => {
        // Stores the result
        const error = validateField(name, values[name]);

        // Sets the errors
        setErrors(prev => ({ ...prev, [name]: error }));
    };

    const validateAll = () => {
        // Gets the result from the schema
        const result = schema.safeParse(values);

        // Checks if the result was successful
        if (result.success) {
            setErrors({});
            return { valid: true as const, data: result.data };
        }

        const fieldErrors: FormErrors = {};
        result.error.issues.forEach(issue => {
            const key = issue.path[0];
            if (key !== undefined) {
                fieldErrors[key.toString()] = issue.message;
            }
        });

        // Sets the errors
        setErrors(fieldErrors);

        // Returns the validaty is false
        return { valid: false as const, data: null };
    };

    return (
        <FormContext.Provider value={{ values, errors, handleChange, handleBlur, validateAll, setValues }}>
            {children}
        </FormContext.Provider>
    );
}

export function useForm<T extends Record<string, any>>() {
    const context = useContext(FormContext) as FormContextType<T> | null;
    if (!context) throw new Error('useForm must be used within FormProvider');
    return context;
}