import Fastify from 'fastify';
import authPlugin from './plugins/auth.js';
import userRoutes from './routes/userRoutes.js';
import communityRoutes from './routes/communityRoutes.js';

const server = Fastify({ logger: true });

const start = async () => {
    try {
        // Registrar plugins SEM await no topo
        await server.register(authPlugin);
        server.register(userRoutes, { prefix: '/users' });
        server.register(communityRoutes, { prefix: '/communities' });

        await server.listen({ port: 3000 });
        console.log('Servidor rodando em http://localhost:3000');
    } catch (err) {
        server.log.error(err);
        process.exit(1);
    }
};

start();
