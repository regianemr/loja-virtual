import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

if(!process.env.MONGODB_URI) {
  throw new Error('Esta string de conexão não foi encontrada no arquivo .env')
}

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('Conectado ao banco de dados com sucesso!')
  } catch (error) {
    console.log('Erro ao conectar no banco de dados', error)
    process.exit(1)    
  }
}

export default connectDB;