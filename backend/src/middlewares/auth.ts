import { FastifyRequest, FastifyReply } from 'fastify';

export const authenticate = async (request: any, reply: any) => {
    try {
        await request.jwtVerify();
    } catch (err: any) {
        reply.code(401).send({ error: 'Token inválido ou expirado' });
    }
};
