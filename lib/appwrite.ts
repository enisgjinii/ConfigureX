import {
  Client,
  Account,
  Databases,
  Storage,
  ID,
  Query,
  type Models,
} from "appwrite";

// Initialize client
const client = new Client();

if (
  process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT &&
  process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID
) {
  client
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID);
}

// Initialize services
export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

// Database and collection IDs
export const DATABASE_ID =
  process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || "configurator";
export const COLLECTIONS = {
  CLIENTS: "clients",
  MODELS: "models",
  CONFIGURATIONS: "configurations",
} as const;

export const STORAGE_BUCKETS = {
  MODELS: "models",
  TEXTURES: "textures",
  LOGOS: "logos",
} as const;

// Helper functions
export { ID, Query };

// Types
export interface AppwriteClient extends Models.Document {
  name: string;
  email: string;
  logoUrl?: string;
  themeColor: string;
  subscriptionPlan: "basic" | "pro" | "business";
  userId: string;
}

export interface AppwriteModel extends Models.Document {
  clientId: string;
  name: string;
  fileId: string;
  fileUrl: string;
  materials: string; // JSON string of MaterialOption[]
  safeAreas: string; // JSON string of SafeArea[]
  textOptions: string; // JSON string of TextOption[]
}

export interface MaterialOption {
  id: string;
  name: string;
  meshName: string;
  colors: ColorOption[];
  textures: TextureOption[];
}

export interface ColorOption {
  id: string;
  name: string;
  hex: string;
}

export interface TextureOption {
  id: string;
  name: string;
  fileId: string;
  fileUrl: string;
}

export interface SafeArea {
  id: string;
  name: string;
  meshName: string;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface TextOption {
  id: string;
  fontFamily: string;
  maxLength: number;
  defaultText: string;
}

export interface Configuration extends Models.Document {
  modelId: string;
  clientId: string;
  materials: string; // JSON string
  text: string;
}

// Auth functions
export const appwriteAuth = {
  async createAccount(email: string, password: string, name: string) {
    return account.create(ID.unique(), email, password, name);
  },

  async login(email: string, password: string) {
    return account.createEmailPasswordSession(email, password);
  },

  async logout() {
    return account.deleteSession("current");
  },

  async getCurrentUser() {
    try {
      return await account.get();
    } catch {
      return null;
    }
  },

  async getCurrentSession() {
    try {
      return await account.getSession("current");
    } catch {
      return null;
    }
  },
};

// Client CRUD functions
export const clientService = {
  async create(data: Omit<AppwriteClient, keyof Models.Document>) {
    return databases.createDocument(
      DATABASE_ID,
      COLLECTIONS.CLIENTS,
      ID.unique(),
      data,
    );
  },

  async get(clientId: string) {
    return databases.getDocument(
      DATABASE_ID,
      COLLECTIONS.CLIENTS,
      clientId,
    ) as Promise<AppwriteClient>;
  },

  async list(userId?: string) {
    const queries = userId ? [Query.equal("userId", userId)] : [];
    return databases.listDocuments(
      DATABASE_ID,
      COLLECTIONS.CLIENTS,
      queries,
    ) as Promise<Models.DocumentList<AppwriteClient>>;
  },

  async update(
    clientId: string,
    data: Partial<Omit<AppwriteClient, keyof Models.Document>>,
  ) {
    return databases.updateDocument(
      DATABASE_ID,
      COLLECTIONS.CLIENTS,
      clientId,
      data,
    );
  },

  async delete(clientId: string) {
    return databases.deleteDocument(DATABASE_ID, COLLECTIONS.CLIENTS, clientId);
  },
};

// Model CRUD functions
export const modelService = {
  async create(data: Omit<AppwriteModel, keyof Models.Document>) {
    return databases.createDocument(
      DATABASE_ID,
      COLLECTIONS.MODELS,
      ID.unique(),
      data,
    );
  },

  async get(modelId: string) {
    return databases.getDocument(
      DATABASE_ID,
      COLLECTIONS.MODELS,
      modelId,
    ) as Promise<AppwriteModel>;
  },

  async list(clientId?: string) {
    const queries = clientId ? [Query.equal("clientId", clientId)] : [];
    return databases.listDocuments(
      DATABASE_ID,
      COLLECTIONS.MODELS,
      queries,
    ) as Promise<Models.DocumentList<AppwriteModel>>;
  },

  async update(
    modelId: string,
    data: Partial<Omit<AppwriteModel, keyof Models.Document>>,
  ) {
    return databases.updateDocument(
      DATABASE_ID,
      COLLECTIONS.MODELS,
      modelId,
      data,
    );
  },

  async delete(modelId: string) {
    return databases.deleteDocument(DATABASE_ID, COLLECTIONS.MODELS, modelId);
  },

  async listByClientId(clientId: string) {
    return databases.listDocuments(DATABASE_ID, COLLECTIONS.MODELS, [
      Query.equal("clientId", clientId),
    ]) as Promise<Models.DocumentList<AppwriteModel>>;
  },
};

// Configuration CRUD functions
export const configurationService = {
  async create(data: Omit<Configuration, keyof Models.Document>) {
    return databases.createDocument(
      DATABASE_ID,
      COLLECTIONS.CONFIGURATIONS,
      ID.unique(),
      data,
    );
  },

  async get(configId: string) {
    return databases.getDocument(
      DATABASE_ID,
      COLLECTIONS.CONFIGURATIONS,
      configId,
    ) as Promise<Configuration>;
  },

  async list(modelId?: string, clientId?: string) {
    const queries: string[] = [];
    if (modelId) queries.push(Query.equal("modelId", modelId));
    if (clientId) queries.push(Query.equal("clientId", clientId));
    return databases.listDocuments(
      DATABASE_ID,
      COLLECTIONS.CONFIGURATIONS,
      queries,
    ) as Promise<Models.DocumentList<Configuration>>;
  },
};

// Storage functions
export const storageService = {
  async uploadModel(file: File) {
    return storage.createFile(STORAGE_BUCKETS.MODELS, ID.unique(), file);
  },

  async uploadTexture(file: File) {
    return storage.createFile(STORAGE_BUCKETS.TEXTURES, ID.unique(), file);
  },

  async uploadLogo(file: File) {
    return storage.createFile(STORAGE_BUCKETS.LOGOS, ID.unique(), file);
  },

  getFileUrl(bucketId: string, fileId: string) {
    return storage.getFileView(bucketId, fileId).toString();
  },

  getFilePreview(
    bucketId: string,
    fileId: string,
    width?: number,
    height?: number,
  ) {
    return storage.getFilePreview(bucketId, fileId, width, height).toString();
  },

  async deleteFile(bucketId: string, fileId: string) {
    return storage.deleteFile(bucketId, fileId);
  },
};

// Helper to parse model data
export function parseModelData(model: AppwriteModel) {
  return {
    ...model,
    materials: JSON.parse(model.materials || "[]") as MaterialOption[],
    safeAreas: JSON.parse(model.safeAreas || "[]") as SafeArea[],
    textOptions: JSON.parse(model.textOptions || "[]") as TextOption[],
  };
}
