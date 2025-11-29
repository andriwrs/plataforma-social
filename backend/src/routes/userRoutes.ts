import { FastifyPluginAsync } from 'fastify';
import prisma from '../prisma';
import bcrypt from 'bcryptjs';
import { z, ZodError } from 'zod';
import { authenticate } from '../middlewares/auth.js';

const userRoutes: FastifyPluginAsync = async (server) => {
    // GET /users (protegida) - lista todos os usuários
    server.get('/', { preValidation: [authenticate] }, async () => {
        return prisma.user.findMany();
    });

    // POST /users/register (registro)
    server.post('/register', async (request, reply) => {
        const userSchema = z.object({
            username: z.string().min(3, 'Username deve ter pelo menos 3 caracteres'),
            email: z.string().email('Formato de email inválido'),
            password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
        });

        try {
            const data = userSchema.parse(request.body);
            const hashedPassword = await bcrypt.hash(data.password, 10);

            const user = await prisma.user.create({
                data: {
                    username: data.username,
                    email: data.email,
                    password: hashedPassword,
                },
            });

            return reply.code(201).send(user);
        } catch (error) {
            if (error instanceof ZodError) {
                const formattedIssues = error.issues.map(i => ({
                    path: i.path.join('.'),
                    message: i.message,
                }));
                return reply.code(400).send({ errors: formattedIssues });
            }
            console.error(error);
            return reply.code(500).send({ error: 'Erro interno do servidor' });
        }
    });

    // POST /users/login
    server.post('/login', async (request, reply) => {
        const loginSchema = z.object({
            email: z.string().email(),
            password: z.string(),
        });

        try {
            const data = loginSchema.parse(request.body);
            const user = await prisma.user.findUnique({ where: { email: data.email } });

            if (!user) {
                return reply.code(401).send({ error: 'Email ou senha incorretos' });
            }

            const isValid = await bcrypt.compare(data.password, user.password);
            if (!isValid) {
                return reply.code(401).send({ error: 'Email ou senha incorretos' });
            }

            const token = server.jwt.sign({ userId: user.id });
            return reply.send({ token });
        } catch (error) {
            if (error instanceof ZodError) {
                const formattedIssues = error.issues.map(i => ({
                    path: i.path.join('.'),
                    message: i.message,
                }));
                return reply.code(400).send({ errors: formattedIssues });
            }
            console.error(error);
            return reply.code(500).send({ error: 'Erro interno do servidor' });
        }
    });
};

export default userRoutes;
