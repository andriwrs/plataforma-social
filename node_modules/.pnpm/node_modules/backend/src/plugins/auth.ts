import { FastifyInstance } from 'fastify';
import jwt from '@fastify/jwt';

export default async function authPlugin(fastify: FastifyInstance) {
    await fastify.register(jwt, {
        secret: 'segredoJWT'
    });
}
