import { FastifyPluginAsync } from 'fastify';
import prisma from '../prisma';
import slugify from 'slugify';
import { z, ZodError } from 'zod';
import { authenticate } from '../middlewares/auth.js';

const communityRoutes: FastifyPluginAsync = async (server) => {
    // GET /communities (pública) - lista comunidades
    server.get('/', async () => {
        return prisma.community.findMany({
            include: {
                owner: true,
                members: {
                    include: { user: true }
                }
            },
        });
    });

    // POST /communities (protegida) - criar comunidade
    server.post('/', { preValidation: [authenticate] }, async (request, reply) => {
        const communitySchema = z.object({
            name: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres'),
            description: z.string().optional(),
            photoUrl: z.string().url().optional(),
        });

        try {
            const data = communitySchema.parse(request.body);
            const userId = Number((request.user as any).userId);

            const slug = slugify(data.name, { lower: true, strict: true });

            const community = await prisma.community.create({
                data: {
                    name: data.name,
                    slug,
                    ownerId: userId,
                    ...(data.description && { description: data.description }),
                    ...(data.photoUrl && { photoUrl: data.photoUrl }),
                },
                include: {
                    owner: true
                }
            });

            // Adicionar o criador como OWNER
            await prisma.communityMember.create({
                data: {
                    userId,
                    communityId: community.id,
                    role: 'OWNER'
                }
            });

            return reply.code(201).send(community);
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

    // POST /communities/:id/join (protegida) - entrar na comunidade
    server.post('/:id/join', { preValidation: [authenticate] }, async (request, reply) => {
        const userId = Number((request.user as any).userId);
        const { id } = request.params as { id: string };

        try {
            // Verifica se já é membro
            const existingMember = await prisma.communityMember.findUnique({
                where: {
                    userId_communityId: {
                        userId,
                        communityId: Number(id)
                    }
                }
            });

            if (existingMember) {
                return reply.code(400).send({ error: 'Você já é membro desta comunidade' });
            }

            const membership = await prisma.communityMember.create({
                data: {
                    userId,
                    communityId: Number(id),
                    role: 'MEMBER'
                },
                include: {
                    user: true,
                    community: true
                }
            });

            return reply.code(201).send(membership);
        } catch (error) {
            console.error(error);
            return reply.code(500).send({ error: 'Erro interno do servidor' });
        }
    });
};

export default communityRoutes;
