import React, { useState, useEffect } from 'react';
import { Home, List, User } from 'lucide-react';
import axios from 'axios';

interface NavItem {
    label: string;
    path: string;
    icon: React.ElementType;
}

const getUserId = async (): Promise<string> => {
    const response = await axios.get('/api/auth/');
    return `/users/${response.data.userId}`;
};

// Custom hook to manage dynamic navigation items
export const useNavItems = (): NavItem[] => {
    const [userPath, setUserPath] = useState<string>('/users/profile'); // Fallback path while loading

    useEffect(() => {
        let isMounted = true;

        getUserId()
            .then((path) => {
                if (isMounted) setUserPath(path);
            })
            .catch((err) => {
                console.error('Failed to resolve user path:', err);
            });

        return () => {
            isMounted = false;
        };
    }, []);

    return [
        { label: 'Home', path: '/', icon: Home },
        { label: 'Shopping List', path: '/analytics', icon: List },
        { label: 'Team', path: userPath, icon: User },
    ];
};