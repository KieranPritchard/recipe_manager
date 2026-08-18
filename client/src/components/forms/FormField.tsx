import { useForm } from "../../context/FormContext";

// Stores the type for the props
interface FormFieldProps {
    name: string
    label: string
    type: string
}

export default function FormField({ name, label, type = 'text' }: FormFieldProps) {
    // Stores the data we need from the context
    const { values, errors, handleChange, handleBlur } = useForm();

    // Returns the form field
    return (
        <div>
            <label>{label}</label>
            <input
                type={type}
                value={values[name] ?? ''}
                onChange={(e) => handleChange(name, e.target.value)}
                onBlur={() => handleBlur(name)}
            />
            {errors[name] && <span className="error">{errors[name]}</span>}
        </div>
    );
}