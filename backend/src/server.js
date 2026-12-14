const config = require('./config');
const crearApp = require('./app');
const { conectar, desconectar } = require('./config/db');

async function iniciar() {
  try {
    await conectar(config.mongodbUri);
    console.log('MongoDB conectado.');
  } catch (err) {
    console.error('No se pudo conectar a MongoDB:', err.message);
    process.exit(1);
  }

  const app = crearApp();
  const servidor = app.listen(config.puerto, () => {
    console.log(`API de CanchaYa escuchando en el puerto ${config.puerto} (${config.entorno}).`);
    console.log(`Documentación: http://localhost:${config.puerto}/api/docs`);
  });

  // Cloud Run envía SIGTERM antes de apagar la instancia.
  const apagar = async (senal) => {
    console.log(`${senal} recibido, cerrando el servidor...`);
    servidor.close(async () => {
      await desconectar();
      process.exit(0);
    });
  };
  process.on('SIGTERM', () => apagar('SIGTERM'));
  process.on('SIGINT', () => apagar('SIGINT'));
}

iniciar();
