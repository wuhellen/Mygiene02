import { User, DeliveryLog, View } from '../types';
import { createDemoUser } from './demoData';

export const handleLogin = (
  userData: Omit<User, 'language' | 'trainingProgress'>, 
  language: any,
  setUser: (user: User) => void,
  setCurrentView: (view: View) => void
) => {
  const user = createDemoUser(userData, language);
  setUser(user);
  localStorage.setItem('haccp_user', JSON.stringify(user));
  setCurrentView('main-dashboard');
};

export const handleLogout = (
  setUser: (user: User | null) => void,
  setCurrentView: (view: View) => void
) => {
  setUser(null);
  localStorage.removeItem('haccp_user');
  setCurrentView('home');
};

export const handleLogDelivery = (
  delivery: Omit<DeliveryLog, 'id' | 'userId' | 'userName' | 'businessId'>,
  user: User | null,
  deliveries: DeliveryLog[],
  setDeliveries: (deliveries: DeliveryLog[]) => void
) => {
  if (!user) return;

  const newDelivery: DeliveryLog = {
    ...delivery,
    id: Date.now().toString(),
    userId: user.id,
    userName: user.name,
    businessId: user.businessId || 'demo-business'
  };

  setDeliveries([...deliveries, newDelivery]);
};

export const initializeUserFromStorage = (
  setUser: (user: User) => void,
  setCurrentView: (view: View) => void
) => {
  const storedUser = localStorage.getItem('haccp_user');
  if (storedUser) {
    try {
      const parsedUser = JSON.parse(storedUser);
      setUser({
        ...parsedUser,
        trainingProgress: parsedUser.trainingProgress || {
          level1: { completed: 1, total: 6, percentage: 17 },
          level2: { completed: 0, total: 8, percentage: 0 },
          level3: { completed: 0, total: 12, percentage: 0 }
        }
      });
      setCurrentView('main-dashboard');
    } catch (error) {
      console.error('Error parsing stored user:', error);
      localStorage.removeItem('haccp_user');
    }
  }
};