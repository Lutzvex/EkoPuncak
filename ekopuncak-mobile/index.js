import './src/config/expo-runtime-shim';
import { registerRootComponent } from 'expo';
import App from './App';
import { registerEkoPuncakWidgetTaskSafely } from './src/widgets/widgetTaskHandler';

registerRootComponent(App);
registerEkoPuncakWidgetTaskSafely();
