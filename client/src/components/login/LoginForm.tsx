import { useForm } from "../../context/FormContext"
import FormField from "../forms/FormField"

export default function LoginForm() {
    // Brings in the validate all function
    const {validateAll} = useForm()

    // Creates a handler function for submitting the form
    const onSubmit = (e:any) => {
        e.preventDefault()

        // Checks the validaty of the data
        const {valid, data} = validateAll()
        if (valid) {
            console.log('Submitting', data);
        }
    }

    return (
        <form onSubmit={onSubmit}>
            <FormField name="email" label="Email" type="text"/>
            <FormField name="password" label="Password" type="password" />
            <button type="submit">Login</button>
        </form>
    )
}