import path from 'node:path';
import express from 'express';

const app = express();
const rootDir = process.cwd();

app.use(
  express.static(rootDir, {
    index: 'index.html',
    extensions: ['html'],
  })
);

app.get('*', (_req, res) => {
  res.sendFile(path.join(rootDir, 'index.html'));
});

const port = Number(process.env.PORT || 3000);
app.listen(port, '0.0.0.0', () => {
  console.log(`FBM Denim Atelier static site running on port ${port}`);
});
