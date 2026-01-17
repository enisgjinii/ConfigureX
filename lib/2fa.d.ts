declare module 'speakeasy' {
  interface SecretOptions {
    name: string;
    issuer: string;
    length?: number;
  }

  interface Secret {
    base32: string;
    otpauth_url?: string;
  }

  interface VerifyOptions {
    secret: string;
    encoding: string;
    token: string;
    window?: number;
  }

  const generateSecret: (options: SecretOptions) => Secret;
  
  const totp: {
    verify: (options: VerifyOptions) => boolean;
  };

  export { generateSecret, totp };
}

declare module 'qrcode' {
  const toDataURL: (text: string) => Promise<string>;
  export { toDataURL };
}
