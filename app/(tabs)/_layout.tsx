import { Tabs } from 'expo-router';
import { LayoutDashboard, Milk, Utensils, Beef } from 'lucide-react-native';

export default function TabLayout() {
    return (
        <Tabs screenOptions={{ tabBarActiveTintColor: '#15803d' }}>
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Dashboard',
                    tabBarIcon: ({ color }) => <LayoutDashboard size={24} color={color} />,
                }}
            />
            <Tabs.Screen
                name="cows"
                options={{
                    title: 'Cows',
                    tabBarIcon: ({ color }) => <Beef size={24} color={color} />,
                }}
            />
            <Tabs.Screen
                name="milking"
                options={{
                    title: 'Milking',
                    tabBarIcon: ({ color }) => <Milk size={24} color={color} />,
                }}
            />
            <Tabs.Screen
                name="nutrition"
                options={{
                    title: 'Nutrition',
                    tabBarIcon: ({ color }) => <Utensils size={24} color={color} />,
                }}
            />
        </Tabs>
    );
}
