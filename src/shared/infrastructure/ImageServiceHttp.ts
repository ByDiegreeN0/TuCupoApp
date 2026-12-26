import { File } from 'expo-file-system';

import type { ImageService } from '../domain/ImageService';
import { httpClient } from './httpClient';

export class ImageServiceHttp implements ImageService {
  upload = async (localUri: string) => {
    const form = new FormData();
    // Expo's fetch rejects React Native's { uri, name, type } format: it needs a File.
    form.append('file', new File(localUri));
    const { url } = await httpClient.post<{ url: string }>('/images', form);
    return url;
  };
}
