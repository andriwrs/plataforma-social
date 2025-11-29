import 'fastify';

declare module 'fastify' {
    interface FastifyInstance {
        authenticate: any;  // Ou declarar o tipo correto da função, se quiser
    }
}