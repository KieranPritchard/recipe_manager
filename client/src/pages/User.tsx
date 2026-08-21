import {type NavigateFunction, useNavigate} from "react-router-dom";
import React, {useEffect} from "react";
import axios, {type AxiosResponse} from "axios";

export default function User():React.JSX.Element {
    // Brings in a navigation method
    const navigate:NavigateFunction = useNavigate();

    // Use effect to check if the user is logged in based on backend
    useEffect(():void => {
        // Defines the check user function
        const checkUser:() => Promise<void> = async ():Promise<void> => {
            try{
                const response:AxiosResponse = await axios.get("api/auth")

                // Checks if the status is 200 for authenticated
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
        checkUser().then(():void => {})
    })

    return (
        <>
        </>
    )
}