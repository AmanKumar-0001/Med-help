import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer = null;

export const startMemoryDb = async () => {
  if (!mongoServer) {
    mongoServer = await MongoMemoryServer.create();
  }
  const uri = mongoServer.getUri();
  return uri;
};

export const stopMemoryDb = async () => {
  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = null;
  }
};
