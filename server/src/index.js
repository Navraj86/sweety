import { app } from './app.js';
import { config } from './config.js';

app.listen(config.port, (err) => {
  if (err) throw err;
  console.log(`Sweety API listening on http://localhost:${config.port}`);
});
