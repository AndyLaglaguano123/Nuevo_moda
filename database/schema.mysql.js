const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
require('dotenv').config();

async function initMySQLDatabase() {
  let connection;

  try {
    // Conectar sin base de datos específica primero
    connection = await mysql.createConnection({
      host: process.env.MYSQL_HOST || 'localhost',
      port: process.env.MYSQL_PORT || 3306,
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || '',
    });

    console.log('✅ Conectado a MySQL server');

    // Crear base de datos si no existe
    const dbName = process.env.MYSQL_DATABASE || 'moda_engell';
    await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    console.log(`✅ Base de datos '${dbName}' creada/verificada`);

    // Usar la base de datos
    await connection.execute(`USE \`${dbName}\``);

    // Crear tablas
    console.log('📝 Creando tablas...');

    // Tabla users
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(120) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'customer',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Tabla products
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        description TEXT,
        price DECIMAL(10, 2) NOT NULL,
        stock INT DEFAULT 0,
        image_url TEXT,
        active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        views_count INT DEFAULT 0,
        category VARCHAR(80) DEFAULT 'Moda mujer',
        material VARCHAR(120),
        colors VARCHAR(200),
        sizes VARCHAR(200),
        sku VARCHAR(50)
      )
    `);

    // Tabla orders
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        total_amount DECIMAL(10, 2) NOT NULL,
        shipping_address TEXT NOT NULL,
        city VARCHAR(50) NOT NULL,
        status VARCHAR(20) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        payment_method VARCHAR(30) DEFAULT 'transfer',
        payment_status VARCHAR(30) DEFAULT 'pending',
        customer_notes VARCHAR(500),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Tabla order_items
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT NOT NULL,
        product_id INT NOT NULL,
        quantity INT NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id)
      )
    `);

    // Tabla site_visits
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS site_visits (
        id INT AUTO_INCREMENT PRIMARY KEY,
        session_id VARCHAR(120) NOT NULL,
        page VARCHAR(120) NOT NULL,
        user_id INT,
        visitor_name VARCHAR(120),
        visitor_email VARCHAR(160),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    console.log('✅ Tablas creadas exitosamente');

    // Insertar usuarios demo
    console.log('👤 Insertando usuarios demo...');

    const hashedAdminPassword = await bcrypt.hash('admin123', 10);
    const hashedUserPassword = await bcrypt.hash('user123', 10);

    await connection.execute(`
      INSERT IGNORE INTO users (name, email, password, role) VALUES
      ('Admin Moda Engell', 'admin@modaengell.com', ?, 'admin'),
      ('Usuario Demo', 'usuario@modaengell.com', ?, 'customer')
    `, [hashedAdminPassword, hashedUserPassword]);

    console.log('✅ Usuarios demo insertados');

    // Insertar productos demo
    console.log('🛍️ Insertando productos demo...');

    await connection.execute(`
      INSERT IGNORE INTO products (name, description, price, stock, category, material, colors, sizes) VALUES
      ('Vestido Elegante', 'Vestido de noche perfecto para ocasiones especiales', 89.99, 15, 'Vestidos', 'Seda', 'Rojo,Negro,Azul', 'S,M,L,XL'),
      ('Blusa Moderna', 'Blusa casual con diseño contemporáneo', 45.50, 25, 'Blusas', 'Algodón', 'Blanco,Gris,Beige', 'S,M,L'),
      ('Pantalón Clásico', 'Pantalón de vestir para el trabajo', 65.00, 20, 'Pantalones', 'Lana', 'Negro,Gris,Azul marino', '28,30,32,34,36'),
      ('Chaqueta de Cuero', 'Chaqueta de cuero genuino con estilo rocker', 120.00, 8, 'Chaquetas', 'Cuero', 'Negro,Marrón', 'S,M,L,XL'),
      ('Falda Plisada', 'Falda plisada elegante para el día a día', 55.99, 18, 'Faldas', 'Poliéster', 'Negro,Beige,Rojo', 'S,M,L'),
      ('Camisa Formal', 'Camisa de vestir blanca clásica', 35.00, 30, 'Camisas', 'Algodón', 'Blanco,Azul claro', 'S,M,L,XL,XXL')
    `);

    console.log('✅ Productos demo insertados');
    console.log('🎉 Base de datos MySQL inicializada correctamente');

  } catch (error) {
    console.error('❌ Error inicializando base de datos MySQL:', error.message);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  initMySQLDatabase()
    .then(() => {
      console.log('✅ Setup completado. Inicia con: npm run dev');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error en setup:', error);
      process.exit(1);
    });
}

module.exports = initMySQLDatabase;