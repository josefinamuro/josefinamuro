// importar los módulos
require("dotenv").config(); // carga el archivo .env (solo se usa en la PC; en el hosting las variables se cargan en su panel)
const mysql = require("mysql2/promise");

// crear la conexión: los datos vienen de variables de entorno para que no queden escritos en el código
const conexion = mysql.createPool({
  host: process.env.DB_HOST,         // dirección del servidor de la base de datos
  user: process.env.DB_USER,         // usuario de la base de datos
  password: process.env.DB_PASSWORD, // contraseña
  database: process.env.DB_NAME,     // nombre de la base de datos
  port: Number(process.env.DB_PORT) || 4000,
  ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2" } : undefined, // conexión segura

  // manejo del pool
  waitForConnections: true,  // si todas las conexiones están ocupadas, la consulta espera su turno
  connectionLimit: 5,        // máximo de conexiones simultáneas

  // evita reutilizar conexiones que el servidor ya cerró
  maxIdle: 2,                // cantidad máxima de conexiones inactivas que se conservan
  idleTimeout: 30000,        // cierra las conexiones inactivas antes de que las corte TiDB
  enableKeepAlive: true,     // mantiene viva la conexión
  keepAliveInitialDelay: 10000
});

// exportar la conexión
module.exports = conexion;
