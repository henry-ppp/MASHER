import express from 'express';

const app = express();
const PORT = process.env.PORT || 3001;

app.get('/', (req, res) => {
  res.send('Hello from Dockerized backend!');
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});