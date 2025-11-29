import { PrismaConfig, PrismaAdapter } from '@prisma/adapter-postgresql' // ou outro adaptador conforme banco

const config: PrismaConfig = {
    adapter: new PrismaAdapter({
        url: process.env.DATABASE_URL || '',
    }),
}

export default config
