require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');
const port = process.env.PORT || 5000;

connectDB()
  .then(() => app.listen(port, () => console.log(`To-Do API listening on http://localhost:${port}`)))
  .catch((error) => { console.error(error); process.exit(1); });
