import { createContext, useContext } from 'react';
import defaults from './defaults.json';

export const ContentContext = createContext(defaults);
export const useContent = () => useContext(ContentContext);
