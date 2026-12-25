import { Button } from 'heroui-native';
import { Text, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

export default function Prueba() {
  return (
    <View className="bg-background flex-1 justify-center p-6 gap-4">
      <Text className="text-foreground text-2xl">Base funcionando {typeof KeyboardAwareScrollView}</Text>
      <Button>Botón de prueba</Button>
    </View>
  );
}
