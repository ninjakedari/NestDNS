import "dotenv/config"
import {PrismaPg} from "@prisma/adapter-pg"
import pkg from "@prisma/client"
const {PrismaClient} = pkg


const adapter = new PrismaPg({connectionString: process.env.DATABASE_URL})
export const prisma = new PrismaClient({adapter})

export async function connectDB() {
    try {
        await prisma.$connect();
        console.log("Database Connected Successfully");
    } catch (error) {
        console.error("Database connection failed: ", error);
        process.exit(1);
    }
}