require('dotenv').config();

const app = require('./app');
const { connectDB, pool} = require('./config/db');

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start the server:', error.message);
    await pool.end(); 
    process.exit(1);
  }
};

startServer();