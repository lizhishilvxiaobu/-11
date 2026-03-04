import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const port = 8080;

http.createServer((req, res) => {
    console.log('Request:', req.url);
    
    // Remove query string
    const urlPath = req.url.split('?')[0];
    let safePath = path.normalize(urlPath).replace(/^(\.\.[\/\\])+/, '');
    let absPath = path.join(__dirname, safePath);

    fs.stat(absPath, (err, stats) => {
        if (err) {
            console.error('Stat error:', absPath, err.code);
            res.writeHead(404);
            res.end('File not found');
            return;
        }

        // If directory, try index.html
        if (stats.isDirectory()) {
            absPath = path.join(absPath, 'index.html');
        }

        // Now read the file
        fs.readFile(absPath, (error, content) => {
            if (error) {
                console.error('Read error:', absPath, error.code);
                res.writeHead(500);
                res.end('Server Error: ' + error.code);
            } else {
                const extname = String(path.extname(absPath)).toLowerCase();
                const mimeTypes = {
                    '.html': 'text/html',
                    '.js': 'text/javascript',
                    '.css': 'text/css',
                    '.json': 'application/json',
                    '.png': 'image/png',
                    '.jpg': 'image/jpg',
                    '.gif': 'image/gif',
                    '.svg': 'image/svg+xml',
                };
                const contentType = mimeTypes[extname] || 'application/octet-stream';
                
                res.writeHead(200, { 'Content-Type': contentType });
                res.end(content, 'utf-8');
            }
        });
    });

}).listen(port);

console.log(`Server running at http://localhost:${port}/`);
console.log(`Root directory: ${__dirname}`);
