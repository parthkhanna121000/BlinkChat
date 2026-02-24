declare module 'multer-storage-cloudinary' {
  import { StorageEngine } from 'multer';

  export interface CloudinaryStorageOptions {
    cloudinary: any;
    params?: {
      folder?: string;
      format?: string;
      public_id?: (req: any, file: any) => string;
      allowed_formats?: string[];
      transformation?: any[];
      [key: string]: any;
    };
  }

  export class CloudinaryStorage implements StorageEngine {
    constructor(options: CloudinaryStorageOptions);
    _handleFile(req: any, file: any, callback: (error?: any, info?: any) => void): void;
    _removeFile(req: any, file: any, callback: (error?: any) => void): void;
  }

  const content: any;
  export default content;
}