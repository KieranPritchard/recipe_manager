import React from 'react';
import { Home, List} from 'lucide-react';

interface NavItem {
    label: string;
    path: string;
    icon: React.ElementType;
}

// Custom hook to manage dynamic navigation items
export const useNavItems:() => NavItem[] = (): NavItem[] => {
    return [
        { label: 'Home', path: '/recipes', icon: Home },
        { label: 'Shopping List', path: '/list', icon: List },
    ];
};