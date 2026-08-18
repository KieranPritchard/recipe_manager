import { createContext, useContext, useState, type ReactNode } from "react";
import * as z from "zod"

// Creates the typing interface
interface FormProviderProps {
    children: ReactNode,
    schema: z.ZodObject,
    initialValues:object
}

// Creates a form context
const FormContext = createContext();

// Exports the form provider
export function FormProvider({children, schema, initialValues = {}}:FormProviderProps) {
    // Stores the values and the errors
    const [values, setValues] = useState(initialValues)
    const [errors, setErrors] = useState({});

    // Handler function to handle the changing inputs
    const handleChange = (name:string, value:any) => {
        setValues(prev => ({...prev, [name]: value}))
    }

    // Handler function to validate field
    const validateField = (name:string, value:any) => {
        const fieldSchema = schema.shape[name];
        if (!fieldSchema) return null;

        const result = fieldSchema.safeParse(value);
        return result.success ? null : result.error.issues[0].message;
    }

    const handleBlur = (name:string) => {
        // Stores the result
        const error = validateField(name, values[name])

        // Sets the errors
        setErrors(prev => ({ ...prev, [name]: error}))
    }

    const validateAll = () => {
        // Gets the result from the schema
        const result = schema.safeParse(values)

        // Checks if the result was successful
        if (result.success) {
            setErrors([])
            return { valid: true, data: result.data };
        }

        // Gets all of the errors in the field
        const fieldErrors:object = {};
        result.error.issues.forEach(issue => {
            fieldErrors[issue.path[0]] = issue.message;
        });

        // Sets the errors
        setErrors(fieldErrors);

        // Returns the validaty is false
        return { valid: false, data: null };
    }

    // Returns the provider
    return (
        <FormContext.Provider value={{ values, errors, handleChange, handleBlur, validateAll, setValues }}>
            {children}
        </FormContext.Provider>
    );
}

// Exports hook to use form
export function useForm() {
    const context = useContext(FormContext);
    if (!context) throw new Error('useForm must be used within FormProvider');
    return context;
}