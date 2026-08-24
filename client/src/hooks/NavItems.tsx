import React, { useState, useEffect } from 'react';
import { Home, List, User } from 'lucide-react';
import axios, { type AxiosResponse} from 'axios';

interface NavItem {
    label: string;
    path: string;
    icon: React.ElementType;
}

const getUserId:() => Promise<string> = async (): Promise<string> => {
    const response:AxiosResponse = await axios.get('/api/auth/');
    return `/users/${response.data.userId}`;
};

// Custom hook to manage dynamic navigation items
export const useNavItems:() => NavItem[] = (): NavItem[] => {
    const [userPath, setUserPath] = useState<string>('/users/profile'); // Fallback path while loading

    useEffect(():() => void => {
        let isMounted:boolean = true;

        getUserId()
            .then((path:string):void => {
                if (isMounted) setUserPath(path);
            })
            .catch((error:Error):void => {
                console.error('Failed to resolve user path:', error);
            });

        return ():void => {
            isMounted = false;
        };
    }, []);

    return [
        { label: 'Home', path: '/recipes', icon: Home },
        { label: 'Shopping List', path: '/list', icon: List },
        { label: 'Users', path: userPath, icon: User },
    ];
};