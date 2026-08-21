import {useNavigate} from "react-router-dom";
import {useEffect} from "react";

export default function User() {
    // Brings in a navigation method
    const navigate = useNavigate();

    // Use effect to check if the user is logged in based on backend
    useEffect(() => {
        // Defines the check user function
        const checkUser = async () => {
            try{
                const response = await axios.get("api/auth")

                // Checks if the status is 200 for authenicated
                if (response.status !== 200) {
                    // Redirects the user to the login page
                    navigate("/login")
                }
            } catch (error) {
                // Console logs the error
                console.log(error)

                // Redirects the user to the login page
                navigate("/login")
            }
        }

        // Calls the check user function
        checkUser().then(() => {})
    })

    return (
        <>
        </>
    )
}