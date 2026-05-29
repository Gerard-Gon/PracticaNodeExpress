const express = require('express');
const dotenv  = require('dotenv');

dotenv.config(); // Carga las variables del .env

const app = express();
app.use(express.json()); // Permite leer JSON en el body

// Rutas (las agregaremos en los siguientes pasos)
app.use('/auth',  require('./routes/auth'));
app.use('/users', require('./routes/users'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});
