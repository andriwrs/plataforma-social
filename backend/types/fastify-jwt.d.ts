import 'fastify';

declare module 'fastify' {
    interface FastifyInstance {
        jwt: any;
        authenticate: any;
    }

    interface FastifyRequest {
        user: any;
        jwtVerify: any;
    }
}
